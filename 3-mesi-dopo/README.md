# Il foglio degli ordini: come usarlo

[Torna al progetto](../README.md) · **[Scarica il foglio](ordini-dopo-evento.xlsx?raw=true)**

## In quattro passi

1. **Contatti.** Dal follow-up, foglio *Per gli ordini*, copia le righe piene e incollale come valori nel foglio *Contatti*.
2. **CRM.** Incolla l'export del CRM: azienda, partita IVA, email, chi la segue, fase, data di creazione, permesso.
3. **Ordini.** Incolla l'export del gestionale: numero, data, cliente, partita IVA, tipo, importo.
4. **Regole.** Scrivi il nome dell'evento e il suo costo. Leggi *Riepilogo*.

## Le otto regole

| Regola | Cosa succede | Perché |
| --- | --- | --- |
| **1. Riga leggibile** | Servono data, evento e un'email o una partita IVA valida. Altrimenti *Da correggere* | Una data impossibile non si indovina |
| **2. Colleghi e prove** | Fuori dal conto | Gonfiano i contatti |
| **3. Stessa persona** | Conta la prima riga | Due biglietti non sono due persone |
| **4. Stessa azienda** | Partita IVA, italiana o estera, oppure dominio dell'email. Nome uguale e basta: *Da decidere* | Un omonimo non è un cliente |
| **5. Ordine valido** | Annullato vale zero. La nota di credito si toglie dal suo ordine | In [ordini veri](#da-dove-viene-la-regola-5), i due più grandi erano annullati |
| **6. Cosa c'era prima** | Ordini prima della fiera: *Già cliente*. Fermo da più di 180 giorni: *Tornato*. Offerta già aperta: *Già in trattativa*. Niente: *Nuovo* | Chi comprava già non è merito della fiera |
| **7. Attribuzione** | Solo aziende nuove, entro 180 giorni. Due eventi per lo stesso ordine: *Da decidere* | Due eventi non possono prendersi lo stesso ordine |
| **8. Contatto** | Ai commerciali va solo chi ha detto sì e non ha detto no in nessun file | Un sì allo stand non cancella un no nel CRM |

I 180 giorni stanno nella scheda *Regole*, cella B4. Per macchine con trattative lunghe un anno o più vanno alzati.

## Provalo in un minuto

- *Ordini*, cella **F8** (Beta, 24.000 €): scrivi `Annullato`. Gli ordini di aziende nuove scendono da 78.700 a 54.700 €.
- *Regole*, cella **B4**: scrivi 210. Entra l'ordine di Upsilon, arrivato dopo 207 giorni: si sale di 31.000 €.

## I dati

- [`dati/`](dati/): la fiera inventata, con l'[esito atteso](dati/attesi.csv) di ognuno dei 23 contatti.
- [`60-casi/`](60-casi/): 60 casi difficili, scritti apposta per far sbagliare il foglio, con [l'esito atteso](60-casi/attesi.csv).

[`prove/verifica_ordini.py`](../prove/verifica_ordini.py) li ricalcola tutti con LibreOffice, cambia dati e regole e controlla cosa si sposta: 405 controlli.

## Da dove viene la regola 5

Ho controllato 36.969 ordini veri di un grossista inglese (Chen, D., *Online Retail II*, UCI, CC BY 4.0). 275 erano stati annullati per intero lo stesso giorno: 472.927 sterline, compresi i due ordini più grandi dell'archivio. Contarli come vendite cambia il risultato.
