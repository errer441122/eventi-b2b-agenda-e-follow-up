# Dal foglio a HubSpot

Il [foglio post-evento](../riconciliazione-evento.xlsx?raw=true) decide chi richiamare, chi riceve i materiali ed entro quando. Questo passaggio lo porta in HubSpot, anche con un account gratuito.

**Provato il 27 dicembre 2026 su un account HubSpot gratuito vero:** 9 contatti creati, 7 attività con la scadenza, 2 email consegnate. Al secondo giro nessun doppione e nessuna email in più. I contatti sono inventati e gli indirizzi erano tutti miei.

![Due schede di HubSpot. In alto l'attività di Ada: richiesta demo, scadenza 12 marzo 2027, da passare a Sara Neri. In basso l'email con i materiali per Clara, segnata come consegnata. L'indirizzo è coperto.](prova-vera.png)

| Nel foglio | In HubSpot |
| --- | --- |
| 7 richieste per Sales | Contatto, consenso con la sua origine, commerciale e un'attività con la scadenza |
| 2 richieste di materiali | Contatto, consenso ed email automatica con i materiali |
| 13 casi da verificare, 4 esclusi | Niente: di loro HubSpot non riceve né nome né email |

## Che cosa non fa mai

- **Non scavalca un No.** Se in HubSpot una persona si è cancellata, si ferma e lo segnala, anche quando il foglio dice Sì.
- **Non manda due volte la stessa email** e non crea doppioni, anche se lo rilanci.
- **Non cancella il lavoro dei colleghi.** Dati già presenti, note e attività completate restano come sono.
- **Non scrive a estranei.** I contatti sono inventati: ognuno entra con il tuo indirizzo, per esempio `nome+t-0003@dominio.it`.

Se il foglio esclude qualcuno già passato, la sua attività viene fermata. Se ha revocato il permesso, HubSpot registra il No.

## Provalo senza account

```bash
pip install openpyxl
python hubspot/porta_in_hubspot.py --ignora-avanzamento   # mostra che cosa farebbe
python hubspot/prova.py                                   # il giro completo su un HubSpot finto
```

`--ignora-avanzamento` riparte dal giorno dopo la fiera: senza, le quattro pratiche già chiuse nel foglio non passano.

## Provalo su un account vero

1. **Account.** Ne serve uno gratuito, meglio se nuovo e vuoto.
2. **Modulo.** In *Marketing > Forms* crea un modulo chiamato `Materiali post-fiera`, con il solo campo Email e il captcha spento. Nelle automazioni del modulo scegli *Send an email after form submission*, scrivi l'email con il link ai materiali, attivala e pubblica. HubSpot chiede un indirizzo postale in fondo all'email: [dev'essere vero](https://legal.hubspot.com/acceptable-use).
3. **Chiave.** In *Development > Keys > Service keys* crea una chiave con questi permessi: `crm.objects.contacts.read` e `.write`, `crm.schemas.contacts.read` e `.write`, `communication_preferences.read` e `.write`, `forms`.
4. **Via.** Il programma chiede la chiave e il tuo indirizzo. Non li salva.

```bash
python hubspot/porta_in_hubspot.py --ignora-avanzamento --invia
```

Lancialo due volte: la seconda deve rispondere «già a posto» per tutti.

## Limiti

- **Revoche, riaperture ed errori** sono provati solo sull'HubSpot finto, non sull'account vero.
- **La base legale è sempre il consenso.** Con la privacy europea attiva HubSpot [la pretende](https://knowledge.hubspot.com/contacts/how-can-i-track-lawful-basis-of-processing-in-hubspot) e rifiuta il contatto se manca. L'ha mostrato la prova vera, non quella finta.
- **I commerciali sono scritti in un campo, non sono utenti HubSpot.** Il piano gratuito ha due utenti, qui servono quattro nomi.
- **Una sola email automatica per modulo.** Un flusso con più passaggi richiede un piano a pagamento.
- **Piano gratuito:** 1.000 contatti, 10 campi personalizzati (qui se ne usano 7), 2.000 email al mese con il marchio HubSpot. Limiti ufficiali: [piano gratuito](https://legal.hubspot.com/hubspot-product-and-services-catalog/free-tools), [numero di contatti](https://legal.hubspot.com/hubspot-product-and-services-catalog/technical-limits).
- **Va lanciato a mano** dopo aver salvato il foglio.
