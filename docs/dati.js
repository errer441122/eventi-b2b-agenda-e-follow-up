// Scritto da dati/prepara.mjs. Persone e aziende inventate.
const DATI = {
 "agenda": {
  "adesso": "2027-03-09 09:45",
  "turni": [
   {
    "id": "S01",
    "giorno": "2027-03-09",
    "ora": "10:00",
    "area": "Sala demo A",
    "capienza": 4,
    "stato": "Aperto",
    "referente": "Nora"
   },
   {
    "id": "S02",
    "giorno": "2027-03-09",
    "ora": "10:30",
    "area": "Sala demo A",
    "capienza": 4,
    "stato": "Aperto",
    "referente": "Nora"
   },
   {
    "id": "S03",
    "giorno": "2027-03-09",
    "ora": "11:00",
    "area": "Sala demo A",
    "capienza": 4,
    "stato": "Aperto",
    "referente": "Luca"
   },
   {
    "id": "S04",
    "giorno": "2027-03-09",
    "ora": "11:30",
    "area": "Sala demo A",
    "capienza": 4,
    "stato": "Sospeso",
    "referente": "Luca"
   },
   {
    "id": "S05",
    "giorno": "2027-03-09",
    "ora": "12:00",
    "area": "Sala demo A",
    "capienza": 6,
    "stato": "Aperto",
    "referente": "Ada"
   },
   {
    "id": "S06",
    "giorno": "2027-03-09",
    "ora": "12:30",
    "area": "Sala demo A",
    "capienza": 2,
    "stato": "Aperto",
    "referente": "Ada"
   },
   {
    "id": "S07",
    "giorno": "2027-03-09",
    "ora": "10:45",
    "area": "Sala demo B",
    "capienza": 8,
    "stato": "Aperto",
    "referente": "Marco"
   },
   {
    "id": "S08",
    "giorno": "2027-03-09",
    "ora": "11:15",
    "area": "Sala demo B",
    "capienza": 6,
    "stato": "Aperto",
    "referente": "Marco"
   },
   {
    "id": "S09",
    "giorno": "2027-03-10",
    "ora": "10:00",
    "area": "Sala demo A",
    "capienza": 4,
    "stato": "Aperto",
    "referente": "Nora"
   },
   {
    "id": "S10",
    "giorno": "2027-03-10",
    "ora": "10:30",
    "area": "Sala demo A",
    "capienza": 4,
    "stato": "Aperto",
    "referente": "Nora"
   }
  ],
  "gruppi": [
   {
    "id": "V101",
    "nome": "Gruppo Salvia",
    "persone": 3,
    "turno": "S01",
    "stato": "Confermata",
    "invito": "Verificato",
    "dettoV": "2027-03-09 10:00 Sala demo A",
    "dettoR": "Nora Gruppo Salvia 3 2027-03-09 10:00 Sala demo A",
    "note": ""
   },
   {
    "id": "V102",
    "nome": "Gruppo Cedro",
    "persone": 2,
    "turno": "S02",
    "stato": "Confermata",
    "invito": "Verificato",
    "dettoV": "2027-03-09 10:30 Sala demo A",
    "dettoR": "Nora Gruppo Cedro 2 2027-03-09 10:30 Sala demo A",
    "note": ""
   },
   {
    "id": "V103",
    "nome": "Gruppo Acero",
    "persone": 1,
    "turno": "S03",
    "stato": "Confermata",
    "invito": "Verificato",
    "dettoV": "2027-03-09 11:00 Sala demo A",
    "dettoR": "Luca Gruppo Acero 1 2027-03-09 11:00 Sala demo A",
    "note": ""
   },
   {
    "id": "V104",
    "nome": "Gruppo Larice",
    "persone": 2,
    "turno": "S05",
    "stato": "Confermata",
    "invito": "Da verificare",
    "dettoV": "2027-03-09 12:00 Sala demo A",
    "dettoR": "Ada Gruppo Larice 2 2027-03-09 12:00 Sala demo A",
    "note": ""
   },
   {
    "id": "V105",
    "nome": "Gruppo Olmo",
    "persone": 2,
    "turno": "S02",
    "stato": "Annullata",
    "invito": "Verificato",
    "dettoV": "2027-03-09 10:30 Sala demo A",
    "dettoR": "Nora Gruppo Olmo 2 2027-03-09 10:30 Sala demo A",
    "note": ""
   },
   {
    "id": "V106",
    "nome": "Gruppo Quercia",
    "persone": 1,
    "turno": "S06",
    "stato": "Confermata",
    "invito": "Verificato",
    "dettoV": "2027-03-09 12:30 Sala demo A",
    "dettoR": "Ada Gruppo Quercia 1 2027-03-09 12:00 Sala demo A",
    "note": ""
   },
   {
    "id": "V107",
    "nome": "Gruppo Betulla",
    "persone": 4,
    "turno": "S07",
    "stato": "Confermata",
    "invito": "Verificato",
    "dettoV": "2027-03-09 10:45 Sala demo B",
    "dettoR": "Marco Gruppo Betulla 4 2027-03-09 10:45 Sala demo B",
    "note": "Serve un interprete inglese"
   },
   {
    "id": "V108",
    "nome": "Gruppo Faggio",
    "persone": 3,
    "turno": "S09",
    "stato": "Confermata",
    "invito": "Verificato",
    "dettoV": "2027-03-10 10:00 Sala demo A",
    "dettoR": "Nora Gruppo Faggio 3 2027-03-10 10:00 Sala demo A",
    "note": ""
   }
  ]
 },
 "elenchi": {
  "iscrizioni": [
   {
    "ticket": "T-0001",
    "nome": "Ada",
    "email": "ada@example.org",
    "stato": "Iscritto",
    "richiesta": "Demo",
    "azienda": "Azienda Alfa",
    "paese": "Italia",
    "consenso": ""
   },
   {
    "ticket": "T-0002",
    "nome": "Bruno",
    "email": "bruno@example.org",
    "stato": "Iscritto",
    "richiesta": "Demo",
    "azienda": "Azienda Beta",
    "paese": "Spagna",
    "consenso": ""
   },
   {
    "ticket": "T-0003",
    "nome": "Clara",
    "email": "clara@example.org",
    "stato": "Iscritto",
    "richiesta": "Materiali",
    "azienda": "Azienda Gamma",
    "paese": "Italia",
    "consenso": ""
   },
   {
    "ticket": "T-0004",
    "nome": "Dario",
    "email": "dario@example.org",
    "stato": "Iscritto",
    "richiesta": "Materiali",
    "azienda": "Azienda Delta",
    "paese": "Italia",
    "consenso": ""
   },
   {
    "ticket": "T-0005",
    "nome": "Elena",
    "email": "elena@example.org",
    "stato": "Annullato",
    "richiesta": "Materiali",
    "azienda": "Azienda Epsilon",
    "paese": "Italia",
    "consenso": ""
   },
   {
    "ticket": "T-0006",
    "nome": "Fabio",
    "email": "fabio@example.org",
    "stato": "Annullato",
    "richiesta": "Demo",
    "azienda": "Azienda Zeta",
    "paese": "Italia",
    "consenso": ""
   },
   {
    "ticket": "T-0007",
    "nome": "Giada",
    "email": "giada@example.org",
    "stato": "Iscritto",
    "richiesta": "Demo",
    "azienda": "Azienda Eta",
    "paese": "Italia",
    "consenso": ""
   },
   {
    "ticket": "T-0008",
    "nome": "Ugo",
    "email": "ugo@example.org",
    "stato": "Iscritto",
    "richiesta": "Materiali",
    "azienda": "Azienda Theta",
    "paese": "Francia",
    "consenso": ""
   },
   {
    "ticket": "T-0009",
    "nome": "Irene",
    "email": "irene@example.org",
    "stato": "Iscritto",
    "richiesta": "Demo",
    "azienda": "Azienda Iota",
    "paese": "Italia",
    "consenso": ""
   },
   {
    "ticket": "T-0010",
    "nome": "Leone",
    "email": "leone@example.org",
    "stato": "Iscritto",
    "richiesta": "Demo",
    "azienda": "Azienda Kappa",
    "paese": "Svizzera",
    "consenso": ""
   },
   {
    "ticket": "T-0011",
    "nome": "Marta",
    "email": "  MARTA@example.org  ",
    "stato": "Iscritto",
    "richiesta": "Demo",
    "azienda": "Azienda Lambda",
    "paese": "Germania",
    "consenso": ""
   },
   {
    "ticket": "T-0012",
    "nome": "Nina",
    "email": "nina@example.org",
    "stato": "Iscritto",
    "richiesta": "Demo",
    "azienda": "Azienda Mu",
    "paese": "Italia",
    "consenso": ""
   },
   {
    "ticket": "T-0013",
    "nome": "Nina",
    "email": "nina@example.org",
    "stato": "Iscritto",
    "richiesta": "Materiali",
    "azienda": "Azienda Mu",
    "paese": "Italia",
    "consenso": ""
   },
   {
    "ticket": "T-0014",
    "nome": "Omar",
    "email": "omar@example.org",
    "stato": "Iscritto",
    "richiesta": "Materiali",
    "azienda": "Azienda Nu",
    "paese": "Italia",
    "consenso": ""
   },
   {
    "ticket": "T-0015",
    "nome": "Pia",
    "email": "pia@example.org",
    "stato": "Iscritto",
    "richiesta": "Materiali",
    "azienda": "Azienda Xi",
    "paese": "Austria",
    "consenso": ""
   },
   {
    "ticket": "T-0016",
    "nome": "Rico",
    "email": "rico@example.org",
    "stato": "Iscritto",
    "richiesta": "Demo",
    "azienda": "Azienda Omicron",
    "paese": "Italia",
    "consenso": ""
   },
   {
    "ticket": "T-0016",
    "nome": "Rico",
    "email": "rico.lavoro@example.org",
    "stato": "Iscritto",
    "richiesta": "Demo",
    "azienda": "Azienda Omicron",
    "paese": "Italia",
    "consenso": ""
   },
   {
    "ticket": "",
    "nome": "Sara",
    "email": "sara@example.org",
    "stato": "Iscritto",
    "richiesta": "Demo",
    "azienda": "Azienda Pi",
    "paese": "Italia",
    "consenso": ""
   },
   {
    "ticket": "INT-0101",
    "nome": "Klaus",
    "email": "klaus@example.org",
    "stato": "Allo stand",
    "richiesta": "Offerta",
    "azienda": "Azienda Rho",
    "paese": "Germania",
    "consenso": "Sì"
   },
   {
    "ticket": "INT-0102",
    "nome": "Lucía",
    "email": "lucia@example.org",
    "stato": "Allo stand",
    "richiesta": "Demo",
    "azienda": "Azienda Sigma",
    "paese": "Spagna",
    "consenso": "Sì"
   },
   {
    "ticket": "INT-0103",
    "nome": "Hugo",
    "email": "hugo@example.org",
    "stato": "Allo stand",
    "richiesta": "Materiali",
    "azienda": "Azienda Tau",
    "paese": "Francia",
    "consenso": "No"
   },
   {
    "ticket": "INT-0104",
    "nome": "Joana",
    "email": "joana@example.org",
    "stato": "Allo stand",
    "richiesta": "Offerta",
    "azienda": "Azienda Upsilon",
    "paese": "Brasile",
    "consenso": "Sì"
   },
   {
    "ticket": "INT-0105",
    "nome": "Pietro",
    "email": "pietro@example.org",
    "stato": "Allo stand",
    "richiesta": "Visita in sede",
    "azienda": "Azienda Phi",
    "paese": "Italia",
    "consenso": ""
   },
   {
    "ticket": "INT-0106",
    "nome": "Sole",
    "email": "solo.crm@example.org",
    "stato": "Allo stand",
    "richiesta": "Visita in sede",
    "azienda": "Azienda Chi",
    "paese": "Italia",
    "consenso": ""
   },
   {
    "ticket": "INT-0107",
    "nome": "Teo",
    "email": "teo@example.org",
    "stato": "Allo stand",
    "richiesta": "Assistenza",
    "azienda": "Azienda Psi",
    "paese": "Italia",
    "consenso": "Sì"
   }
  ],
  "presenze": [
   {
    "ticket": "T-0001",
    "email": "ada@example.org"
   },
   {
    "ticket": "T-0002",
    "email": "bruno@example.org"
   },
   {
    "ticket": "T-0003",
    "email": "clara@example.org"
   },
   {
    "ticket": "T-0006",
    "email": "fabio@example.org"
   },
   {
    "ticket": "T-0007",
    "email": "giada.ufficio@example.org"
   },
   {
    "ticket": "T-0008",
    "email": "ugo@example.org"
   },
   {
    "ticket": "T-0009",
    "email": "irene@example.org"
   },
   {
    "ticket": "T-0010",
    "email": "leone@example.org"
   },
   {
    "ticket": "T-0011",
    "email": "marta@example.org"
   },
   {
    "ticket": "T-0012",
    "email": "nina@example.org"
   },
   {
    "ticket": "T-0013",
    "email": "nina@example.org"
   },
   {
    "ticket": "T-0014",
    "email": "omar@example.org"
   },
   {
    "ticket": "T-0015",
    "email": "pia@example.org"
   },
   {
    "ticket": "T-0015",
    "email": "pia@example.org"
   },
   {
    "ticket": "T-0016",
    "email": "rico@example.org"
   },
   {
    "ticket": "T-0018",
    "email": "tina@example.org"
   },
   {
    "ticket": "",
    "email": "vittorio@example.org"
   }
  ],
  "crm": [
   {
    "id": "C-001",
    "email": "ada@example.org",
    "permesso": "Confermato",
    "responsabile": "Sara Neri"
   },
   {
    "id": "C-002",
    "email": "bruno@example.org",
    "permesso": "Confermato",
    "responsabile": ""
   },
   {
    "id": "C-003",
    "email": "clara@example.org",
    "permesso": "Confermato",
    "responsabile": "Elio Riva"
   },
   {
    "id": "C-004",
    "email": "dario@example.org",
    "permesso": "Confermato",
    "responsabile": ""
   },
   {
    "id": "C-005",
    "email": "elena@example.org",
    "permesso": "Confermato",
    "responsabile": ""
   },
   {
    "id": "C-006",
    "email": "fabio@example.org",
    "permesso": "Confermato",
    "responsabile": ""
   },
   {
    "id": "C-007",
    "email": "giada@example.org",
    "permesso": "Confermato",
    "responsabile": ""
   },
   {
    "id": "C-008",
    "email": "ugo@example.org",
    "permesso": "Revocato",
    "responsabile": "Sara Neri"
   },
   {
    "id": "C-009",
    "email": "leone@example.org",
    "permesso": "Confermato",
    "responsabile": ""
   },
   {
    "id": "C-010",
    "email": "leone@example.org",
    "permesso": "Confermato",
    "responsabile": "Elio Riva"
   },
   {
    "id": "C-011",
    "email": "marta@example.org",
    "permesso": "Confermato",
    "responsabile": "Elio Riva"
   },
   {
    "id": "C-012",
    "email": "nina@example.org",
    "permesso": "Confermato",
    "responsabile": ""
   },
   {
    "id": "C-013",
    "email": "omar@example.org",
    "permesso": "Sconosciuto",
    "responsabile": ""
   },
   {
    "id": "C-014",
    "email": "pia@example.org",
    "permesso": "Confermato",
    "responsabile": ""
   },
   {
    "id": "C-015",
    "email": "rico@example.org",
    "permesso": "Confermato",
    "responsabile": ""
   },
   {
    "id": "C-016",
    "email": "solo.crm@example.org",
    "permesso": "Confermato",
    "responsabile": "Sara Neri"
   }
  ]
 },
 "fatti": [
  "T-0001",
  "T-0003",
  "T-0015",
  "T-0011"
 ],
 "oggi": "2027-03-15"
};
if (typeof module !== "undefined") module.exports = { DATI };
