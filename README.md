# Dalla fiera all'ordine

> **In English:** three macro-free Excel workbooks that follow a trade-show contact from the stand to the order. (1) Stand diary: move a visit without losing the slot. (2) The day after: who calls whom, checking consent and CRM. (3) Months later: which orders came from companies that were really new, matched on VAT number across event list, CRM and ERP. All data is invented; 789 automated checks.

**Il problema.** Una fiera costa decine di migliaia di euro. Mesi dopo qualcuno chiede: *quanti ordini ha portato?* L'elenco dei contatti è in un file, i clienti nel CRM, gli ordini nel gestionale. Nessuno dei tre lo sa.

**Un esempio.** Il 12 maggio Klaus passa allo stand e chiede un'offerta. Il giorno dopo il suo nome arriva a Elio, che segue la Germania. A settembre la sua azienda ordina 52.000 €, poi arriva una nota di credito da 4.000. Il foglio collega le tre cose con la partita IVA: 48.000 € da un'azienda nuova.

[![Riepilogo: 141.500 euro di ordini dopo la fiera, di cui 78.700 da aziende davvero nuove, a fronte di 18.500 euro di costo](assets/ordini.png)](3-mesi-dopo/ordini-dopo-evento.xlsx?raw=true)

> **I dati sono inventati.** Nessuna azienda ha ancora usato questi fogli. I numeri mostrano come funzionano, non un risultato.

## I tre fogli

| Quando | Cosa entra | Cosa esce |
| --- | --- | --- |
| **[1. Allo stand](1-allo-stand/)** · [scarica](1-allo-stand/agenda-demo.xlsx?raw=true) | Le visite prenotate | Un gruppo chiede di spostarsi: il primo turno libero, e chi resta da avvisare |
| **[2. Il giorno dopo](2-il-giorno-dopo/)** · [scarica](2-il-giorno-dopo/follow-up.xlsx?raw=true) | Iscritti, ingressi, CRM | Chi chiama chi, chi riceve i materiali, chi non va contattato |
| **[3. Mesi dopo](3-mesi-dopo/)** · [scarica](3-mesi-dopo/ordini-dopo-evento.xlsx?raw=true) | I contatti del foglio 2, il CRM, gli ordini | Quanto hanno ordinato le aziende nuove, e quanto chi comprava già |

Il foglio 2 prepara già l'elenco che serve al foglio 3: si copia e si incolla.

![Il follow-up: ogni contatto con chi lo segue, il motivo e la prossima azione](assets/follow-up.png)

## Perché non basta il CRM

HubSpot e Salesforce dicono da quale fiera arriva un contatto. Per dire quanto ha ordinato devono ricevere gli ordini dal gestionale, e spesso quel collegamento non c'è. Anche quando c'è, restano tre domande che qui hanno una regola scritta:

- **Era già cliente?** Allora l'ordine non è merito della fiera.
- **L'ordine è stato annullato, o ha una nota di credito?** Allora vale meno di quello che sembra.
- **Non si capisce?** Il foglio non indovina: scrive la domanda e chi deve rispondere.

## Le prove

| Cosa | Controlli |
| --- | ---: |
| Agenda dello stand, in Excel | 62 |
| Follow-up, in Excel | 322 |
| Ordini, con LibreOffice: 23 contatti della fiera, 60 casi difficili, cambi di dati e regole | 405 |

I primi due si ripetono con `verifica-excel.ps1` su Windows. Il terzo gira ovunque: `python prove/verifica_ordini.py`.

## Dove si ferma

- Dice che un'azienda era nuova e ha ordinato dopo. **Non dimostra** che abbia ordinato grazie alla fiera.
- Conta gli ordini entro 180 giorni. Per macchine con trattative più lunghe il numero si alza nelle *Regole*.
- 300 contatti, 500 contatti del CRM e 1.000 ordini per volta. Oltre, serve un collegamento fra i programmi.
- Prepara le liste. Non manda email e non scrive nel CRM.

Regole, dati e casi li ho decisi e controllati io; formule e script li ho scritti con l'aiuto dell'AI. Licenza MIT.
