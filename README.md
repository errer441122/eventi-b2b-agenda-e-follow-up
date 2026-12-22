# Dalla fiera all'ordine

> **In English:** follow a trade-show contact from the stand to the order. (1) At the stand, a phone page that works offline says what to ask before the visitor leaves, prepares the evening email with their own words in Italian, English or German, and shows which promises are late. (2) The day after, an Excel workbook says who calls whom, checking consent and CRM. (3) Months later, another one says which orders came from companies that were really new. No server, no macros, no AI. All data is invented. [Try the page in English](https://errer441122.github.io/eventi-b2b-agenda-e-follow-up/?lang=en).

**Il problema.** Una fiera costa decine di migliaia di euro. Allo stand si promettono offerte, schede e telefonate, e la settimana dopo nessuno ha l'elenco. Mesi dopo qualcuno chiede: *quanti ordini ha portato?* I contatti sono in un file, i clienti nel CRM, gli ordini nel gestionale.

**Un esempio.** Il 12 maggio Klaus passa allo stand e chiede un'offerta. Il telefono suggerisce di chiedergli il formato e i tempi, in tedesco, finché è lì. La sera l'email è pronta, con la sua frase: *«la nostra vecchia macchina fa solo 80 barrette al minuto»*. Gli abbiamo promesso l'offerta entro il 15: il 19 la pagina dice **in ritardo di 4 giorni**. Intanto il suo nome è già arrivato a Elio, che segue la Germania. A settembre la sua azienda ordina 52.000 €, poi arriva una nota di credito da 4.000. Il foglio collega le tre cose con la partita IVA: 48.000 € da un'azienda nuova.

**[Prova la pagina per lo stand](https://errer441122.github.io/eventi-b2b-agenda-e-follow-up/?lang=it)** · [Scarica il foglio del giorno dopo](2-il-giorno-dopo/follow-up.xlsx?raw=true) · [Scarica il foglio degli ordini](3-mesi-dopo/ordini-dopo-evento.xlsx?raw=true)

[![La pagina: a sinistra la nota, a destra cosa chiedere e l'email pronta](assets/stand.png)](https://errer441122.github.io/eventi-b2b-agenda-e-follow-up/?lang=it)

[![Riepilogo: 141.500 euro di ordini dopo la fiera, di cui 78.700 da aziende davvero nuove, a fronte di 18.500 euro di costo](assets/ordini.png)](3-mesi-dopo/ordini-dopo-evento.xlsx?raw=true)

> **I dati sono inventati.** Nessuna azienda ha ancora usato la pagina o i fogli. I numeri mostrano come funzionano, non un risultato.

## I tre momenti

| Quando | Cosa entra | Cosa esce |
| --- | --- | --- |
| **1. Allo stand** · [la pagina](https://errer441122.github.io/eventi-b2b-agenda-e-follow-up/?lang=it), [l'agenda](1-allo-stand/) | Chi passa, cosa chiede, cosa gli promettiamo | Cosa chiedergli adesso, l'email della sera, le promesse in ritardo. L'agenda sposta un gruppo al primo turno libero |
| **[2. Il giorno dopo](2-il-giorno-dopo/)** · [scarica](2-il-giorno-dopo/follow-up.xlsx?raw=true) | Gli appunti dello stand, iscritti, ingressi, CRM | Chi chiama chi, chi riceve i materiali, chi non va contattato |
| **[3. Mesi dopo](3-mesi-dopo/)** · [scarica](3-mesi-dopo/ordini-dopo-evento.xlsx?raw=true) | I contatti del foglio 2, il CRM, gli ordini | Quanto hanno ordinato le aziende nuove, e quanto chi comprava già |

Ogni passo prepara l'elenco per il successivo: si copia e si incolla.

## Perché una pagina, e non una app

- **In fiera la rete spesso non c'è.** Aperta una volta, funziona anche senza.
- **Niente da installare e nessun server.** Gli appunti restano sul telefono finché non li salvi.
- **Le promesse vanno nel calendario** di Outlook, Google o del telefono, che avvisa il giorno prima.
- **Più colleghi, un elenco solo:** in ufficio si uniscono gli appunti di tutti, senza doppioni.
- **Senza un sì non si scrive:** se il cliente ha detto no, o nessuno gliel'ha chiesto, l'email non viene preparata.

![Il follow-up: ogni contatto con chi lo segue, il motivo e la prossima azione](assets/follow-up.png)

## Perché non basta il CRM

HubSpot e Salesforce dicono da quale fiera arriva un contatto. Per dire quanto ha ordinato devono ricevere gli ordini dal gestionale, e spesso quel collegamento non c'è. Anche quando c'è, restano tre domande che qui hanno una regola scritta:

- **Era già cliente?** Allora l'ordine non è merito della fiera.
- **L'ordine è stato annullato, o ha una nota di credito?** Allora vale meno di quello che sembra.
- **Non si capisce?** Il foglio non indovina: scrive la domanda e chi deve rispondere.

## Le prove

| Cosa | Controlli |
| --- | ---: |
| Pagina dello stand, le regole | 9 |
| Righe copiate dalla pagina, che nel foglio 2 arrivano alla persona giusta | 7 |
| Agenda dello stand, in Excel | 62 |
| Follow-up, in Excel | 322 |
| Ordini, con LibreOffice: 23 contatti della fiera, 60 casi difficili, cambi di dati e regole | 405 |

I due in Excel si ripetono con `verifica-excel.ps1` su Windows. Gli altri girano ovunque: `node --test tests/*.test.mjs`, `python prove/verifica_stand.py`, `python prove/verifica_ordini.py`.

## Dove si ferma

- Gli appunti stanno solo sul telefono: se si perde, si perdono. Vanno salvati ogni sera.
- Dice che un'azienda era nuova e ha ordinato dopo. **Non dimostra** che abbia ordinato grazie alla fiera.
- Conta gli ordini entro 180 giorni. Per macchine con trattative più lunghe il numero si alza nelle *Regole*.
- 300 contatti, 500 contatti del CRM e 1.000 ordini per volta. Oltre, serve un collegamento fra i programmi.
- Prepara le liste. Non manda email e non scrive nel CRM.

Regole, dati e casi li ho decisi e controllati io; formule e script li ho scritti con l'aiuto dell'AI. Licenza MIT.
