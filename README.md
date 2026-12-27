# Eventi B2B in Excel: appuntamenti allo stand e follow-up

> **English summary (full README in Italian below):**
> - **What it is:** Two macro-free Excel workbooks built for B2B trade shows and in-house open days (simulated data, ready to validate on anonymised event records).
> - **1. Stand appointments (`fiera/agenda-demo.xlsx`):** Finds the first slot for a group that wants to move or for a walk-in, keeps the original booking until the group says yes, flags visitors or hosts who still need an update, and prints the day's programme per host (95 automated checks).
> - **2. Post-event follow-up (`riconciliazione-evento.xlsx`):** Reconciles registrations, attendance, booth scans and CRM consents into four ready-to-hand-off lists — *Sales*, *Events/Materials*, *CRM Review* and *Excluded* — then gives each request a deadline and shows who has not called back yet. All rules sit in a single *Regole* sheet (391 automated checks).
> - **3. Hand-off to HubSpot (`hubspot/`):** Creates contacts, consent and dated tasks and triggers the materials email, only for the cases the workbook clears. Tested on a real free account with made-up contacts.

**Questo è un esercizio con dati simulati. La prima prova su un evento reale è ancora da fare.** I due fogli mostrano come terrei aggiornata l’agenda di uno stand, come passerei le richieste ai colleghi dopo un evento in sede o una fiera e come controllerei che qualcuno le abbia richiamate. Si provano in Excel in un paio di minuti, senza macro.

| | Allo stand | Dopo l’evento |
| --- | --- | --- |
| **Chi lo usa** | Chi sta al desk | Chi gestisce l’evento nel marketing |
| **Cosa inserisce** | Turni con capienza e referente, gruppi prenotati | Gli elenchi esportati di iscritti, ingressi e CRM |
| **Cosa ottiene** | Il turno da proporre, chi avvisare, il programma da stampare | A chi passa ogni richiesta, entro quando, chi è in ritardo |
| **File** | [agenda-demo.xlsx](fiera/agenda-demo.xlsx?raw=true) | [riconciliazione-evento.xlsx](riconciliazione-evento.xlsx?raw=true) |

## 1. Allo stand: un gruppo chiede di cambiare orario

Sono le 09:45. Tre persone prenotate per le 10:00 chiedono di entrare alle 10:30, ma in quel turno restano due posti.

![Esempio simulato. Il gruppo mantiene la visita delle 10:00 e il desk può proporre le 11:00, quando sono disponibili tre posti.](fiera/cambio-turno.png)

Il foglio dice a chi è al desk tre cose:

- **Cosa proporre.** Il primo turno con posto per tutto il gruppo e un referente presente, nella stessa area e giornata: qui le 11:00.
- **Cosa non toccare.** Finché il gruppo non accetta, i suoi tre posti delle 10:00 restano occupati.
- **Chi avvisare.** Dopo il sì, l’agenda mostra se manca ancora il visitatore, il referente della sala o entrambi. Se poi un turno slitta o cambia referente, i gruppi interessati tornano da avvisare. Chi subentra al desk riparte da lì.

Lo stesso file copre altri tre momenti della giornata:

- **Arriva qualcuno senza appuntamento.** Scrivi quante persone sono e leggi i primi turni con posto per tutte.
- **Comincia la giornata, o cambia l’operatore.** Il *Programma* mette le visite in ordine d’orario, anche di un solo referente, pronte da stampare.
- **Un gruppo non si presenta.** Con lo stato *Non arrivata* i suoi posti tornano liberi.

![Esempio simulato. Due persone senza appuntamento: il primo turno con posto è alle 10:30 in Sala demo A, seguono altri cinque turni con area, posti liberi e referente.](fiera/senza-appuntamento.png)

**[Scarica il foglio](fiera/agenda-demo.xlsx?raw=true)** · [Provalo in 90 secondi](fiera/README.md#prova-il-cambio-in-90-secondi)

Lo stesso metodo vale per una visita in showroom o una dimostrazione durante un open day.

## 2. Dopo l’evento: a chi passa ogni richiesta

Dopo un evento arrivano l’elenco degli iscritti, il registro degli ingressi e i contatti raccolti allo stand. Non ogni nome è una richiesta commerciale: c’è chi entra due volte, chi vuole solo le slide e chi non ha dato il permesso a essere contattato.

Il foglio incrocia questi elenchi con il CRM e divide 26 pratiche in quattro liste pronte da consegnare:

| Lista | A chi va | Righe |
| --- | --- | --- |
| [Richieste per Sales](liste/richieste-per-sales.csv) | Commerciali: demo, offerte e visite, con chi richiama | 7 |
| [Materiali da inviare](liste/materiali-da-inviare.csv) | Team eventi | 2 |
| [Da verificare](liste/revisione.csv) | Chi gestisce il CRM, con il controllo da fare | 13 |
| [Esclusi](liste/esclusi.csv) | Nessuno, con il motivo | 4 |

Un contatto nuovo raccolto allo stand, con il consenso, va al commerciale del suo paese con l’indicazione di crearlo nel CRM. Categorie di richiesta, commerciali per paese e diciture del permesso stanno nella scheda **Regole**: si cambiano lì, senza toccare le formule.

Se un contatto già presente nel CRM rifiuta il follow-up allo stand, una preferenza CRM favorevole apre una revisione. Anche un record CRM con ID mancante passa al team che gestisce i dati prima di essere assegnato.

![Lista operativa con richieste, responsabili, record CRM, scadenza, situazione e prossima azione](assets/anteprima.png)

## 3. Nei giorni dopo: chi ha richiamato e chi no

Le liste non bastano se nessuno controlla che le richieste vengano richiamate. Nello stesso foglio:

- **Ogni richiesta ha una scadenza.** Le Regole dicono quanti giorni lavorativi servono: due per una demo, tre per un’offerta, cinque per una visita. I giorni di chiusura dell’azienda si possono escludere.
- **Chi chiama lo scrive una volta sola.** In *Avanzamento* bastano ticket, data e risultato. Un tentativo senza risposta resta aperto.
- **Il Riepilogo mostra chi è in ritardo.** Qui le due richieste scadute sono entrambe di Paola Gatti: si sa a chi telefonare prima della riunione del lunedì.

![Riepilogo per persona: 22 richieste assegnate, 4 fatte, 16 da fare e 2 in ritardo, entrambe di Paola Gatti. Accanto, com’è finita: 2 appuntamenti fissati e 2 invii di materiali.](assets/riepilogo.png)

Se qualcuno registra una telefonata a un contatto escluso, per esempio chi ha negato il consenso, il foglio lo segnala.

**[Scarica il foglio](riconciliazione-evento.xlsx?raw=true)** · [Come leggerlo e riusarlo](post-evento.md)

## 4. Dal foglio a HubSpot

Il foglio decide, HubSpot esegue. Un piccolo programma porta nel CRM solo le 9 pratiche che il foglio lascia passare: contatto, consenso, commerciale e scadenza. A chi ha chiesto i materiali parte l’email. Degli altri 17 HubSpot non riceve né nome né indirizzo.

L’ho provato su un account gratuito vero con contatti inventati: 9 contatti, 7 attività con la scadenza e 2 email consegnate. Rilanciato, non ha creato doppioni né rimandato email.

![Due schede di HubSpot. In alto l’attività di Ada: richiesta demo, scadenza 12 marzo 2027, da passare a Sara Neri. In basso l’email con i materiali per Clara, segnata come consegnata. L’indirizzo è coperto.](hubspot/prova-vera.png)

**[Come funziona e come provarlo](hubspot/README.md)**

## Perimetro e verifica

- **Stand.** Più giorni e più aree, fino a 150 turni e 300 gruppi. Un operatore alla volta conferma gli spostamenti. [Collaudo del desk](fiera/verifica-excel.ps1): 95 controlli.
- **Post-evento.** Fino a 500 iscrizioni o contatti, 500 ingressi e 5.000 contatti CRM. Il collaudo ricalcola 26 pratiche, controlla cinque liste CSV e prova modifiche ai dati, alle regole e alle date. [Collaudo del follow-up](verifica-post-evento.ps1): 391 controlli.
- **Senza Excel.** Aperti e ricalcolati in LibreOffice, i due fogli danno gli stessi valori.
- **Fuori dai fogli.** Due postazioni che modificano insieme la stessa agenda. Il passaggio a HubSpot si lancia a mano e finora ha scritto solo a indirizzi di prova. Fornitori, budget e logistica sono fuori dal perimetro dei due casi.

**Una prova su un evento reale.** Con chi ha gestito un evento, riprenderei tre cambi di orario già chiusi, usando dati anonimizzati. Confronterei il turno proposto e gli avvisi rimasti aperti con le decisioni effettive del desk. Per il follow-up, farei verificare a un commerciale la destinazione di un piccolo campione di richieste e annoterei i casi in cui sceglierebbe diversamente.

**Storia del progetto.** Qui i passaggi si vedono dal 27 dicembre 2026. Quelli precedenti, dal 22 novembre, sono in un repo privato perché contenevano dati da non pubblicare. Su richiesta li mostro.
