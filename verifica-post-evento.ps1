param([string]$WorkbookPath = (Join-Path $PSScriptRoot 'riconciliazione-evento.xlsx'))

$ErrorActionPreference = 'Stop'
$folder = $PSScriptRoot
$source = (Resolve-Path -LiteralPath $WorkbookPath).Path
$app = New-Object -ComObject Excel.Application
$book = $null
$checks = 0
try {
    $app.Visible = $false
    $app.DisplayAlerts = $false
    $app.AutomationSecurity = 3
    $book = $app.Workbooks.Open($source, 0, $true)
    $app.CalculateFullRebuild()
    $summary = $book.Worksheets.Item('Follow-up')
    $reg = $book.Worksheets.Item('Iscrizioni')
    $att = $book.Worksheets.Item('Presenze')
    $crm = $book.Worksheets.Item('CRM')
    $rules = $book.Worksheets.Item('Regole')
    $done = $book.Worksheets.Item('Avanzamento')
    $report = $book.Worksheets.Item('Riepilogo')
    function Check([string]$label, $actual, $wanted) {
        if ([string]$actual -cne [string]$wanted) { throw "$label : expected [$wanted], actual [$actual]" }
        $script:checks++
    }
    function Row([int]$r) { $app.Calculate(); return @(1..11 | ForEach-Object { $summary.Cells.Item($r, $_).Text }) }
    Check 'Sheets' $book.Worksheets.Count 8
    Check 'Filter' $summary.ListObjects.Item(1).ShowAutoFilter $true
    foreach ($sheet in $book.Worksheets) {
        $sheet.Activate(); $window = $app.ActiveWindow
        Check "$($sheet.Name) opens on its first row" $window.Panes.Item($window.Panes.Count).ScrollRow ($window.SplitRow + 1)
    }

    # Le liste pubblicate in liste/ coincidono con il foglio
    $expected = @{}
    foreach ($file in 'follow-up.csv','revisione.csv','esclusi.csv') {
        foreach ($row in (Import-Csv -Encoding UTF8 -LiteralPath (Join-Path $folder "liste/$file"))) {
            if ($expected.ContainsKey($row.Ticket)) { throw "Duplicate ticket in output lists: $($row.Ticket)" }
            $expected[$row.Ticket] = $row
        }
    }
    $fields = 'Email di riferimento','Esito','A chi passa','Motivo','ID CRM','Azienda','Paese','Entro il','Prossima azione'
    $column = @{}; 1..11 | ForEach-Object { $column[$summary.Cells.Item(8, $_).Text] = $_ }
    $teamLists = @{'richieste-per-sales.csv'='Sales'; 'materiali-da-inviare.csv'='Marketing'}
    foreach ($file in $teamLists.Keys) {
        $team = $teamLists[$file]
        $remaining = @{}
        foreach ($row in $expected.Values) { if ($row.Esito -ceq $team) { $remaining[$row.Ticket] = $row } }
        foreach ($row in (Import-Csv -Encoding UTF8 -LiteralPath (Join-Path $folder "liste/$file"))) {
            $other = $remaining[$row.Ticket]
            if ($null -eq $other) { throw "$file contains an unexpected ticket: $($row.Ticket)" }
            foreach ($field in $fields) { Check "$file $($row.Ticket) / $field" $row.$field $other.$field }
            $remaining.Remove($row.Ticket)
        }
        Check "$file missing tickets" $remaining.Count 0
    }
    for ($i = 9; $i -le 34; $i++) {
        $key = $summary.Cells.Item($i, 1).Text
        $row = $expected[$key]
        if ($null -eq $row) { throw "Unknown key $key" }
        foreach ($field in $fields) { Check "$key / $field" $summary.Cells.Item($i, $column[$field]).Text $row.$field }
        $expected.Remove($key)
    }
    Check 'Remaining records' $expected.Count 0
    Check 'Next empty' $summary.Range('A35').Text ''
    Check 'Total' $summary.Range('A6').Text '26'
    Check 'Sales' $summary.Range('B6').Text '7'
    Check 'Marketing' $summary.Range('C6').Text '2'
    Check 'Review' $summary.Range('D6').Text '13'
    Check 'Excluded' $summary.Range('E6').Text '4'

    # Casi chiave, scritti a mano per non dipendere solo dai CSV
    Check 'Existing contact without owner goes to the country owner' (Row 10)[3] 'Paola Gatti'
    $klaus = Row 26
    Check 'Stand contact with consent' "$($klaus[2])|$($klaus[3])|$($klaus[5])" 'Sales|Elio Riva|Da creare'
    Check 'Stand contact action' $klaus[10] "Creare il contatto nel CRM. Preparare l’offerta richiesta."
    Check 'Stand contact who said no' "$((Row 28)[2])|$((Row 28)[4])" 'Escluso|Senza consenso'
    Check 'Country without an owner' (Row 29)[3] 'Coda Sales'
    Check 'Stand contact already in the CRM' "$((Row 31)[3])|$((Row 31)[5])" 'Sara Neri|C-016'
    Check 'Unknown request' (Row 32)[4] 'Richiesta da verificare'
    Check 'Trimmed email' (Row 19)[1] 'marta@example.org'

    # Contatto esistente: il rifiuto espresso allo stand sospende il follow-up.
    $reg.Range('I29').Value2 = 'No'
    $conflict = Row 31
    Check 'Stand refusal conflicts with confirmed CRM' "$($conflict[2])|$($conflict[3])|$($conflict[4])|$($conflict[5])" 'Revisione|CRM Ops|Permessi in conflitto|'
    Check 'Conflict review action' $conflict[10] 'Sospendere il follow-up e verificare la preferenza più recente.'
    $reg.Range('I29').Value2 = 'Sì'
    $crm.Range('C21').Value2 = 'Revocato'
    $revoked = Row 31
    Check 'CRM revocation still excludes' "$($revoked[2])|$($revoked[4])" 'Escluso|Permesso revocato'
    $crm.Range('C21').Value2 = 'Confermato'
    $reg.Range('I29').ClearContents() | Out-Null
    Check 'Blank stand answer keeps known CRM permission' (Row 31)[2] 'Sales'

    # Un record esistente senza ID resta da collegare prima di assegnarlo.
    $crm.Range('A21').ClearContents() | Out-Null
    $missingId = Row 31
    Check 'Existing record missing ID' "$($missingId[2])|$($missingId[3])|$($missingId[4])|$($missingId[5])" 'Revisione|CRM Ops|ID CRM mancante|'
    Check 'Missing ID review action' $missingId[10] "Recuperare l’ID del record CRM prima di assegnare la richiesta."
    $crm.Range('A21').Value2 = '  '
    Check 'Whitespace ID goes to review' (Row 31)[4] 'ID CRM mancante'
    $crm.Range('A21').Value2 = 'C-016'
    Check 'Restored ID clears review' "$((Row 31)[2])|$((Row 31)[5])" 'Sales|C-016'

    # Permesso revocato nel CRM: esce dalla lista Sales
    $crm.Range('C6').Value2 = 'Revocato'
    $ada = Row 9
    Check 'Revocation' "$($ada[2])|$($ada[5])|$($ada[10])" 'Escluso||Escludere da questo follow-up.'
    Check 'Sales count' $summary.Range('B6').Text '6'
    Check 'Work already logged for someone now excluded' $done.Range('G6').Text 'È tra gli esclusi'
    $crm.Range('C6').Value2 = 'Confermato'

    # Email corretta in Presenze: la pratica passa a Sales, al commerciale del paese
    $att.Range('B10').Value2 = 'giada@example.org'
    Check 'Confirmed email' "$((Row 15)[2])|$((Row 15)[3])" 'Sales|Sara Neri'
    $att.Range('B10').Value2 = 'giada.ufficio@example.org'

    # Regola assenti: invio della registrazione a chi aveva il permesso
    $rules.Range('A28').Value2 = 'Marketing'
    $dario = Row 12
    Check 'Absent to Marketing' "$($dario[2])|$($dario[3])|$($dario[10])" 'Marketing|Team eventi|Inviare la registrazione a chi non ha partecipato.'
    Check 'Cancelled stays out' (Row 13)[2] 'Escluso'
    $crm.Range('A9').ClearContents() | Out-Null
    $dario = Row 12
    Check 'Absent to Marketing without CRM ID goes to review' "$($dario[2])|$($dario[4])" 'Revisione|ID CRM mancante'
    $crm.Range('A9').Value2 = 'C-004'
    $rules.Range('A28').Value2 = 'Escluso'

    # Nuova categoria di richiesta aggiunta nelle Regole
    $rules.Range('A10').Value2 = 'Assistenza'; $rules.Range('B10').Value2 = 'Sales'
    $rules.Range('C10').Value2 = 'Service'; $rules.Range('D10').Value2 = 'Inoltrare la richiesta al service.'; $rules.Range('E10').Value2 = [double]1
    $teo = Row 32
    Check 'New request type' "$($teo[2])|$($teo[3])|$($teo[5])|$($teo[10])" 'Sales|Service|Da creare|Creare il contatto nel CRM. Inoltrare la richiesta al service.'
    Check 'New request type has its own deadline' $teo[8] '11/03/2027'
    $rules.Range('A10:E10').ClearContents() | Out-Null

    # Dicitura del permesso diversa nel CRM: prima si verifica, poi la si insegna alle Regole
    $crm.Range('C18').Value2 = 'Opt-in'
    Check 'Unknown permission wording' (Row 22)[4] 'Permesso da verificare'
    $rules.Range('J11').Value2 = 'Opt-in'; $rules.Range('K11').Value2 = 'Confermato'
    Check 'Mapped permission wording' "$((Row 22)[2])|$((Row 22)[5])" 'Marketing|C-013'
    $rules.Range('J11:K11').ClearContents() | Out-Null
    $crm.Range('C18').Value2 = 'Sconosciuto'

    # Scadenze: giorni lavorativi dall'ultimo giorno dell'evento, mercoledì 10/03/2027
    function Serial([string]$day) { return [double](Get-Date $day).ToOADate() }
    Check 'Demo, two working days' (Row 9)[8] '12/03/2027'
    Check 'Offer, three working days skip the weekend' (Row 26)[8] '15/03/2027'
    Check 'Visit, five working days' (Row 31)[8] '17/03/2027'
    Check 'Review has its own deadline' (Row 14)[8] '15/03/2027'
    Check 'Excluded has no deadline' "$((Row 12)[8])|$((Row 12)[9])" '|—'
    $rules.Range('A37').Value2 = [double](Serial '2027-03-12')
    Check 'Company closed on Friday' (Row 9)[8] '15/03/2027'
    $rules.Range('A37').ClearContents() | Out-Null
    $rules.Range('E6').ClearContents() | Out-Null
    Check 'No days in the rules, no deadline' "$((Row 10)[8])|$((Row 10)[9])" '|Da fare'
    $rules.Range('E6').Value2 = [double]2
    $rules.Range('A31').ClearContents() | Out-Null
    Check 'No event date, no deadline' "$((Row 26)[8])|$((Row 14)[8])|$($summary.Range('H6').Text)" '||0'
    $rules.Range('A31').Value2 = [double](Serial '2027-03-10')

    # Chi è in ritardo, chi ha fatto
    Check 'Done, to do, late' "$((Row 9)[9])|$((Row 26)[9])|$((Row 10)[9])" 'Fatto|Da fare|In ritardo'
    Check 'Counts' "$($summary.Range('F6').Text)|$($summary.Range('G6').Text)|$($summary.Range('H6').Text)" '4|16|2'
    $summary.Range('I6').Value2 = [double](Serial '2027-03-16')
    Check 'One day later the offer is late' (Row 26)[9] 'In ritardo'
    $summary.Range('I6').ClearContents() | Out-Null
    $app.Calculate()
    Check 'Blank date means today' $report.Range('A3').Text.Substring(0, 24) "Situazione al $(Get-Date -Format 'dd\/MM\/yyyy')"
    $summary.Range('I6').Value2 = [double](Serial '2027-03-15')

    # Paese senza commerciale
    $reg.Range('H7').Value2 = 'Brasile'
    $bruno = Row 10
    Check 'Queue when no country owner' "$($bruno[3])|$($bruno[10])" 'Coda Sales|Assegnare un commerciale. Proporre due orari per la demo.'
    $reg.Range('H7').Value2 = 'Spagna'

    # Riepilogo: le persone sommano al totale e si vede chi è in ritardo
    function Person([string]$name) {
        $app.Calculate()
        for ($r = 6; $r -le 36; $r++) { if ($report.Range("A$r").Text -ceq $name) { return (2..5 | ForEach-Object { $report.Cells.Item($r, $_).Text }) -join '|' } }
        return 'assente'
    }
    Check 'Summary total' (Person 'Totale') '22|4|16|2'
    $listed = 0; 7..36 | ForEach-Object { if ($report.Range("B$_").Text) { $listed += [int]$report.Range("B$_").Text } }
    Check 'People add up to the total' $listed '22'
    Check 'Late person' (Person 'Paola Gatti') '2|0|0|2'
    Check 'Person with work done' (Person 'Sara Neri') '2|1|1|0'
    Check 'Outcomes' "$($report.Range('H6').Text)|$($report.Range('H7').Text)|$($report.Range('H8').Text)|$($report.Range('H11').Text)" '4|0|2|2'
    $rules.Range('H10').Value2 = 'Luca Prova'
    Check 'New owner in the rules shows up by itself' "$(Person 'Luca Prova') $(Person 'Paola Gatti')" '2|0|0|2 assente'
    $rules.Range('H10').Value2 = 'Paola Gatti'

    # Avanzamento: una riga sbagliata viene segnalata e non chiude la richiesta INT-0101 (riga 26)
    function Register([string]$ticket, $day, [string]$result) {
        $done.Range('A11:C11').ClearContents() | Out-Null
        if ($ticket) { $done.Range('A11').Value2 = $ticket }
        if ($day -is [string]) { $done.Range('B11').Value2 = [string]$day } elseif ($day) { $done.Range('B11').Value2 = [double]$day }
        if ($result) { $done.Range('C11').Value2 = $result }
        return "$((Row 26)[9])|$($done.Range('G11').Text)"
    }
    Check 'Ticket typed badly but readable' (Register ' int-0101 ' (Serial '2027-03-15') 'Offerta inviata') 'Fatto|OK'
    Check 'Missing result still counts, and asks for it' "$(Register 'INT-0101' (Serial '2027-03-15') '') $($report.Range('H7').Text)" 'Fatto|Manca il risultato 1'
    Check 'Missing date' (Register 'INT-0101' $null 'Offerta inviata') 'Da fare|Manca la data'
    Check 'Date in the future' (Register 'INT-0101' (Serial '2027-03-20') 'Offerta inviata') 'Da fare|Data nel futuro'
    Check 'Date written as text' (Register 'INT-0101' 'ieri' 'Offerta inviata') 'Da fare|Data da verificare'
    Check 'Unknown ticket' (Register 'T-9999' (Serial '2027-03-15') 'Offerta inviata') 'Da fare|Ticket non trovato'
    Check 'Repeated ticket' (Register 'T-0001' (Serial '2027-03-15') 'Offerta inviata') 'Da fare|Ticket ripetuto'
    Check 'Someone who must not be contacted' (Register 'INT-0103' (Serial '2027-03-15') 'Offerta inviata') 'Da fare|È tra gli esclusi'
    Check 'No ticket' (Register '' (Serial '2027-03-15') 'Offerta inviata') 'Da fare|Manca il ticket'
    $done.Range('A11:C11').ClearContents() | Out-Null

    # Nuova pratica incollata da un export: paese scritto in minuscolo e con spazi
    $reg.Range('A31').Value2 = 'T-0020'
    $reg.Range('B31').Value2 = 'Alex'
    $reg.Range('C31').Value2 = 'alex@example.org'
    $reg.Range('D31').Value2 = 'Iscritto'
    $reg.Range('E31').Value2 = 'Demo'
    $reg.Range('H31').Value2 = '  germania '
    $att.Range('A23').Value2 = 'T-0020'
    $att.Range('B23').Value2 = 'alex@example.org'
    $crm.Range('A22').Value2 = 'C-017'
    $crm.Range('B22').Value2 = 'alex@example.org'
    $crm.Range('C22').Value2 = 'Confermato'
    $app.CalculateFullRebuild()
    $alex = Row 33
    Check 'Append' "$($alex[0])|$($alex[2])|$($alex[3])|$($alex[5])" 'T-0020|Sales|Elio Riva|C-017'
    Check 'Append total' $summary.Range('A6').Text '27'
    Write-Output "Excel $($app.Version): $checks controlli superati su 26 pratiche, 5 liste CSV e modifiche dei dati e delle regole."
} finally {
    if ($null -ne $book) { $book.Close($false) }
    $app.Quit()
    [void][System.Runtime.InteropServices.Marshal]::ReleaseComObject($app)
}
