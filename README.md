🇮🇹 [Leggi in italiano](README.it.md)

# B2B trade shows: stand appointments and follow-up

**For whoever runs a stand at a B2B trade show.** During the show it finds a new time when a group changes its mind. After the show it says who calls whom, and by when.

**[Try it in your browser](https://errer441122.github.io/eventi-b2b-agenda-e-follow-up/?lang=en)**: it opens on an example you can change. The same rules are in two Excel workbooks (in Italian), without macros.

[![The page: a group of three asks for 10:30, where two seats are left. It suggests 11:00, same room, with three seats](assets/page-en.png)](https://errer441122.github.io/eventi-b2b-agenda-e-follow-up/?lang=en)

> **This is an exercise with simulated data: people and companies are invented.** No real event has used it yet. The step to HubSpot did run on a real free account.

| | At the stand | After the show |
| --- | --- | --- |
| **Who uses it** | Whoever is at the desk | Whoever runs the event in marketing |
| **What goes in** | Sessions with seats and a host, booked groups | The lists of sign-ups, entries and CRM contacts |
| **What comes out** | The time to offer, who has to be told, the printed programme | Who gets each request, by when, and who is late |
| **Workbook** | [agenda-demo.xlsx](fiera/agenda-demo.xlsx?raw=true) | [riconciliazione-evento.xlsx](riconciliazione-evento.xlsx?raw=true) |

## At the stand: a group asks for another time

It is 09:45. Three people booked at 10:00 ask to come at 10:30, but only two seats are left there.

- **What to offer:** the first session with room for the whole group and a host, same room and same day. Here, 11:00.
- **What not to touch:** until the group says yes, its three seats at 10:00 stay taken.
- **Who to tell:** the visitor, the host or both. If a session moves later on, the groups in it come back to the list of people to tell.

It also finds a place for people who walk in without an appointment.

## After the show: who gets each request

Not every name is a sales request. Some people come in twice, some only want the slides, some have not given permission to be contacted. The lists are matched with the CRM, and 26 cases become four lists:

| List | Who gets it | Cases |
| --- | --- | --- |
| [Sales requests](liste/richieste-per-sales.csv) | Salespeople: demos, quotes and visits | 7 |
| [Materials to send](liste/materiali-da-inviare.csv) | Events team | 2 |
| [To check](liste/revisione.csv) | Whoever looks after the CRM, with the check to make | 13 |
| [Do not contact](liste/esclusi.csv) | Nobody, with the reason | 4 |

[![The four lists and who has to do what: the two late requests both belong to Paola Gatti](assets/follow-up-en.png)](https://errer441122.github.io/eventi-b2b-agenda-e-follow-up/?lang=en#dopo)

Every request has a deadline in working days: two for a demo, three for a quote, five for a visit. Here the two late ones both belong to Paola Gatti, so it is clear who to phone before Monday's meeting.

## From the workbook to HubSpot

The workbook decides, HubSpot carries it out. A small program sends to the CRM only the 9 cases that got through: contact, permission, salesperson and deadline. Those who asked for the materials get the email. HubSpot never receives the name or address of the other 17.

I ran it on a real free account with invented contacts: 9 contacts, 7 tasks with a deadline and 2 emails delivered. Run again, it created no duplicates and sent no email twice.

![Two HubSpot records, in Italian. Above, Ada's task: demo request, due 12 March 2027, for Sara Neri. Below, the email with the materials for Clara, marked as delivered. The address is covered](hubspot/prova-vera.png)

## For those who want to look inside

- **The page and the workbooks give the same results.** `node --test` runs 8 tests: the 26 cases are compared with the lists that came out of Excel, column by column.
- **The workbooks have their own checks:** [95 for the stand](fiera/verifica-excel.ps1), [391 for the follow-up](verifica-post-evento.ps1). In LibreOffice they give the same values.
- **Limits.** One person at a time changes the stand agenda. In the workbooks: 150 sessions, 300 groups, 500 sign-ups, 5,000 CRM contacts. The step to HubSpot is started by hand and has only written to test addresses. Suppliers, budget and logistics are not covered.
- **More detail, in Italian:** [stand](fiera/README.md), [follow-up](post-evento.md), [HubSpot](hubspot/README.md).

I decided the rules and the tests; AI assistants wrote the code. The history here starts on 27 December 2026. Earlier steps, from 22 November, are in a private repo because they contained data that should not be published: I can show them on request.
