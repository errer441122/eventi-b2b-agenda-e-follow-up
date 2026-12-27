"""Prova il passaggio contro un HubSpot finto, in locale: nessuna chiave, nessuna email vera.

    python hubspot/prova.py

Il finto HubSpot segue la documentazione pubblica (versione 2026-09) e rifiuta le richieste scritte male.
Dimostra che la logica regge, non che l'account vero risponda allo stesso modo.
"""
import json
import re
import threading
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import parse_qs, unquote, urlsplit

from porta_in_hubspot import CAMPI, FOGLIO, MODULO, HubSpot, da_passare, leggi_foglio, porta

CHIAVE, IO = "pat-eu1-finta", "io@prova.test"


class Finto(BaseHTTPRequestHandler):
    def log_message(self, *a):
        pass

    def rispondi(self, codice, corpo):
        dati = json.dumps(corpo).encode()
        self.send_response(codice)
        self.send_header("Content-Length", str(len(dati)))
        self.end_headers()
        self.wfile.write(dati)

    def gestisci(self):
        m, u = self.server.mondo, urlsplit(self.path)
        grezzo = self.rfile.read(int(self.headers.get("Content-Length") or 0))
        corpo, via, q = json.loads(grezzo or b"{}"), unquote(u.path), parse_qs(u.query)
        m["richieste"].append((self.command, via, corpo))
        if self.headers["Authorization"] != f"Bearer {CHIAVE}":
            return self.rispondi(401, {"message": "Authentication credentials not found"})
        if m["troppe"]:
            m["troppe"] -= 1
            return self.rispondi(429, {"message": "ten secondly rolling"})
        self.rispondi(*self.risposta(m, self.command, via, corpo, q, len(grezzo)))

    do_GET = do_POST = do_PATCH = gestisci

    def risposta(self, m, metodo, via, corpo, q, peso):
        no, contatti = (404, {"message": "resource not found"}), m["contatti"]
        if via == "/account-info/2026-09/details":
            return 200, {"portalId": 77, "dataHostingLocation": "eu1"}
        if via == "/marketing/v3/forms":
            return 200, {"results": m["moduli"]}
        if via == "/communication-preferences/2026-09/definitions":
            return 200, {"results": [
                {"id": "5", "name": "Marketing Information", "purpose": "Marketing", "isActive": True, "isInternal": False},
                {"id": "6", "name": "One to One", "purpose": "Sales", "isActive": True, "isInternal": False}]}
        if x := re.fullmatch(r"/communication-preferences/2026-09/statuses/(.+)", via):
            if metodo == "GET":
                return 200, {"results": [{"subscriptionId": 5, "status": m["consensi"].get(x[1], "NOT_SPECIFIED")}]}
            assert corpo["subscriptionId"] == 5 and corpo["channel"] == "EMAIL" and corpo["legalBasis"] and corpo["legalBasisExplanation"]
            assert corpo["statusState"] in ("SUBSCRIBED", "UNSUBSCRIBED")
            m["consensi"][x[1]] = corpo["statusState"]
            return 200, {}
        if x := re.fullmatch(r"/crm/properties/2026-09/contacts(?:/(\w+))?", via):
            if metodo == "GET":
                return (200, {}) if x[1] in m["campi"] else no
            assert {"groupName", "name", "label", "type", "fieldType"} <= corpo.keys()
            m["campi"].add(corpo["name"])
            return (201, {}) if len(m["campi"]) <= 10 else (400, {"message": "limite di campi superato"})
        if via == "/crm/objects/2026-09/contacts/search":
            f = corpo["filterGroups"][0]["filters"][0]
            assert peso <= 3000 and f["operator"] == "IN" and all(v == v.lower() for v in f["values"])
            return 200, {"results": [c for c in contatti.values() if (c["properties"].get("fiera_pratica") or "").lower() in f["values"]]}
        if x := re.fullmatch(r"/crm/objects/2026-09/contacts(?:/(.+))?", via):
            prop = corpo.get("properties", {})
            assert not {k for k in prop if k.startswith("fiera_")} - m["campi"], "campo mai creato"
            if metodo == "POST":
                if not prop.get("hs_legal_basis"):  # visto sull'account vero: con la privacy europea attiva è obbligatoria
                    return 400, {"message": "The following required properties were missing: [hs_legal_basis]"}
                assert prop["email"] not in {c["properties"]["email"] for c in contatti.values()}, "contatto doppio"
                n = str(100 + len(contatti))
                contatti[n] = {"id": n, "properties": prop}
                return 201, {"id": n, "properties": {"email": prop["email"]}}
            c = next((c for c in contatti.values() if c["properties"]["email"] == x[1]), None) if q.get("idProperty") == ["email"] else contatti.get(x[1])
            if not c:
                return no
            c["properties"].update(prop)
            return 200, c
        if x := re.fullmatch(r"/crm/objects/2026-09/tasks(?:/(\d+))?", via):
            if metodo == "POST":
                assert corpo["properties"]["hs_timestamp"] and corpo["associations"][0]["to"]["id"] in contatti
                n = str(900 + len(m["attivita"]))
                m["attivita"][n] = corpo["properties"]
                return 201, {"id": n}
            m["attivita"][x[1]].update(corpo["properties"])
            return 200, {}
        if via == "/submissions/v3/integration/secure/submit/77/modulo-1":
            if m["modulo_rotto"]:
                return m["modulo_rotto"], {"errors": [{"message": "captcha attivo"}]}
            email = corpo["fields"][0]["value"]
            if m["consensi"].get(email) == "SUBSCRIBED":
                m["email_partite"].append(email)
            return 200, {}
        raise AssertionError(f"chiamata sconosciuta: {metodo} {via}")


def avvia():
    server = ThreadingHTTPServer(("127.0.0.1", 0), Finto)
    server.mondo = {"richieste": [], "contatti": {}, "consensi": {}, "campi": set(), "attivita": {}, "email_partite": [],
                    "moduli": [{"id": "modulo-1", "name": MODULO}], "modulo_rotto": 0, "troppe": 0}
    threading.Thread(target=server.serve_forever, daemon=True).start()
    qui = f"http://127.0.0.1:{server.server_port}"
    return server.mondo, HubSpot(CHIAVE, IO, api=qui, moduli=qui, attesa=0)


def cambia(pratiche, ticket, **nuovo):
    return [{**p, **nuovo} if p["ticket"] == ticket else p for p in pratiche]


def scritture(m):
    return [(a, b) for a, b, _ in m["richieste"] if a != "GET" and not b.endswith("/search")]


def contatto(m, ticket):
    return next(c["properties"] for c in m["contatti"].values() if c["properties"]["email"] == f"io+{ticket.lower()}@prova.test")


oggi = leggi_foglio(FOGLIO)
tutte = leggi_foglio(FOGLIO, ignora_avanzamento=True)
assert len(tutte) == 26 and len(da_passare(tutte)) == 9
assert len(da_passare(oggi)) == 5, "le 4 già fatte nel foglio non si passano di nuovo"

# Primo giro: 9 contatti, 7 attività con scadenza, 2 email. Degli altri 17 a HubSpot non arriva né nome né email.
m, h = avvia()
m["troppe"] = 2  # HubSpot chiede di rallentare: si aspetta e si riprova
assert not [e for _, e in porta(tutte, h) if "ERRORE" in e or "FERMA" in e]
assert (len(m["contatti"]), len(m["attivita"]), len(m["email_partite"])) == (9, 7, 2)
assert sorted(m["email_partite"]) == ["io+t-0003@prova.test", "io+t-0015@prova.test"]
assert list(m["consensi"].values()) == ["SUBSCRIBED"] * 9 and len(m["campi"]) == len(CAMPI) <= 10
tutto = json.dumps(m["richieste"], ensure_ascii=False)
assert "@example.org" not in tutto and not [p for p in tutte if p not in da_passare(tutte) and p["azienda"] and p["azienda"] in tutto]
klaus = contatto(m, "INT-0101")
assert (klaus["firstname"], klaus["fiera_commerciale"], klaus["fiera_entro_il"]) == ("Klaus", "Elio Riva", "2027-03-15")
assert m["attivita"][klaus["fiera_attivita"]]["hs_timestamp"].startswith("2027-03-15")

# Secondo giro identico: non scrive niente e non manda niente.
m["richieste"].clear()
assert {e for _, e in porta(tutte, h)} == {"già a posto"} and not scritture(m) and len(m["email_partite"]) == 2

# Il commerciale ha scritto note e chiuso l'attività; nel foglio cambia solo la scadenza: le note restano, resta chiusa.
att = m["attivita"][contatto(m, "T-0002")["fiera_attivita"]]
att.update(hs_task_body="Sentito, richiama lui", hs_task_status="COMPLETED")
porta(cambia(tutte, "T-0002", entro="2027-03-19"), h)
assert att["hs_timestamp"].startswith("2027-03-19") and (att["hs_task_body"], att["hs_task_status"]) == ("Sentito, richiama lui", "COMPLETED")

# Ada revoca: l'attività si ferma e HubSpot registra il No. Se il foglio ci ripensa, il No resta No.
revocata = cambia(tutte, "T-0001", lista="Escluso", motivo="Permesso revocato", ha_detto_no=True)
numero = contatto(m, "T-0001")["fiera_attivita"]
porta(revocata, h)
assert m["consensi"]["io+t-0001@prova.test"] == "UNSUBSCRIBED" and m["attivita"][numero]["hs_task_status"] == "COMPLETED"
assert m["attivita"][numero]["hs_task_subject"].startswith("NON PROCEDERE")
quante = len(m["attivita"])
assert [e for p, e in porta(tutte, h) if p["ticket"] == "T-0001"][0].startswith("FERMA")
assert m["consensi"]["io+t-0001@prova.test"] == "UNSUBSCRIBED" and len(m["attivita"]) == quante

# Marta torna in verifica (non è un No): attività ferma. Poi si chiarisce: riparte con un'attività nuova.
porta(cambia(revocata, "T-0011", lista="Revisione", motivo="Email su più ticket"), h)
assert contatto(m, "T-0011")["fiera_attivita"] == "" and m["consensi"]["io+t-0011@prova.test"] == "SUBSCRIBED"
porta(revocata, h)
assert m["attivita"][contatto(m, "T-0011")["fiera_attivita"]]["hs_task_status"] == "NOT_STARTED"

# Clara va in verifica e ritorna: i materiali li ha già avuti. Alla fiera dopo, invece, li riceve.
porta(cambia(tutte, "T-0003", lista="Revisione", motivo="Email discordanti"), h)
porta(tutte, h)
assert m["email_partite"].count("io+t-0003@prova.test") == 1
porta(cambia(tutte, "T-0003", chiave="2027-10-06 T-0003"), h)
assert m["email_partite"].count("io+t-0003@prova.test") == 2

# Un contatto che c'era già: il nome dell'azienda scritto in HubSpot non si tocca, il vuoto si riempie.
m, h = avvia()
m["contatti"]["100"] = {"id": "100", "properties": {"email": "io+t-0002@prova.test", "company": "Beta S.p.A.", "country": None,
                                                "hs_legal_basis": "Performance of a contract"}}
m["contatti"]["101"] = {"id": "101", "properties": {"email": "io+t-0015@prova.test", "hs_email_optout": "true"}}
esiti = {p["ticket"]: e for p, e in porta(tutte, h)}
assert (contatto(m, "T-0002")["company"], contatto(m, "T-0002")["country"]) == ("Beta S.p.A.", "Spagna")
assert contatto(m, "T-0002")["hs_legal_basis"] == "Performance of a contract"
assert esiti["T-0015"].startswith("FERMA") and m["email_partite"] == ["io+t-0003@prova.test"]

# Il modulo rifiuta: si riprova al giro dopo. Se la risposta non è chiara, non si riprova da soli.
for codice, dopo in ((400, 2), (502, 0)):
    m, h = avvia()
    m["modulo_rotto"] = codice
    storti = [e for _, e in porta(tutte, h) if "ERRORE" in e or "DA CONTROLLARE" in e]
    assert len(storti) == 2 and len(m["attivita"]) == 7, "gli altri passano lo stesso"
    m["modulo_rotto"] = 0
    porta(tutte, h)
    assert len(m["email_partite"]) == dopo

# Fermarsi prima di toccare i contatti: modulo mancante, chiave sbagliata. E la chiave non finisce nei messaggi.
for guasto in ("modulo", "chiave"):
    m, h = avvia()
    if guasto == "modulo":
        m["moduli"].clear()
    else:
        h.chiave = "segreta"
    try:
        porta(tutte, h)
        raise AssertionError("doveva fermarsi")
    except (SystemExit, Exception) as e:
        assert not isinstance(e, AssertionError) and "segreta" not in str(e) and not m["contatti"]
try:
    HubSpot("segreta\nspezzata", IO)
    raise AssertionError("doveva fermarsi")
except SystemExit as e:
    assert "segreta" not in str(e)

print("Tutto torna.")
