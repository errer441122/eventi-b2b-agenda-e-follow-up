"""Porta in HubSpot quello che il foglio post-evento ha già deciso.

    python hubspot/porta_in_hubspot.py            mostra che cosa farebbe, senza collegarsi
    python hubspot/porta_in_hubspot.py --invia    lo fa davvero

Il foglio decide chi, che cosa ed entro quando. HubSpot registra contatto, consenso, commerciale e scadenza,
e manda i materiali con l'email automatica di un modulo. Versione di prova: ogni contatto entra con un tuo indirizzo.
"""
import argparse
import getpass
import html
import json
import os
import re
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
import warnings
from datetime import date
from pathlib import Path

import openpyxl

FOGLIO = Path(__file__).parent.parent / "riconciliazione-evento.xlsx"
MODULO = "Materiali post-fiera"  # il modulo HubSpot a cui è attaccata l'email con i materiali
VERSIONE = "2026-09"
BASE_LEGALE = "Freely given consent from contact"  # passa solo chi ha dato il permesso. In Europa HubSpot la pretende
CAMPI = {  # 7 dei 10 campi personalizzati concessi dall'account gratuito
    "fiera_pratica": ("Fiera: pratica", "string"),
    "fiera_richiesta": ("Fiera: richiesta", "string"),
    "fiera_commerciale": ("Fiera: a chi passa", "string"),
    "fiera_entro_il": ("Fiera: entro il", "date"),
    "fiera_consenso": ("Fiera: da dove viene il consenso", "string"),
    "fiera_attivita": ("Fiera: attività creata", "string"),
    "fiera_materiali": ("Fiera: materiali inviati il", "date"),
}


# --- Il foglio -------------------------------------------------------------------------------------------------

def leggi_foglio(percorso, ignora_avanzamento=False):
    """Le pratiche come le mostra il foglio salvato. Si ferma se manca qualcosa, invece di passarne solo una parte."""
    with warnings.catch_warnings():
        warnings.simplefilter("ignore")  # openpyxl avvisa sulle convalide, che qui non servono
        libro = openpyxl.load_workbook(percorso, data_only=True)

    def tabella(nome, chiave):
        righe = iter(libro[nome].iter_rows(values_only=True))
        testa = next(r for r in righe if r[0] == "Ticket")
        return {d[chiave]: d for d in (dict(zip(testa, r)) for r in righe) if d[chiave]}

    follow, riscontri, iscritti = tabella("Follow-up", "Ticket"), tabella("Riscontri", "Ticket"), tabella("Iscrizioni", "Chiave ticket")
    conteggi = [c.value for c in libro["Follow-up"][6][:5]]
    trovati = [len(follow)] + [sum(r["Esito"] == e for r in follow.values()) for e in ("Sales", "Marketing", "Revisione", "Escluso")]
    if not follow or conteggi != trovati:
        raise SystemExit(f"Il foglio dice {conteggi}, io leggo {trovati}. Aprilo in Excel, salvalo e riprova.")
    regole = [c.value for c in libro["Regole"]["A"]]
    evento = regole[regole.index("Ultimo giorno dell’evento:") + 1]
    if not evento:
        raise SystemExit("Nelle Regole manca l'ultimo giorno dell'evento: serve a non confondere due fiere.")

    pratiche = []
    for ticket, r in follow.items():
        permesso = riscontri.get(ticket, {}).get("Permesso letto come")
        p = {
            "ticket": ticket, "chiave": f"{evento:%Y-%m-%d} {ticket}", "lista": r["Esito"], "motivo": r["Motivo"],
            "richiesta": r["Motivo"].split(" · ")[0], "a_chi": r["A chi passa"].strip("—"),
            "nome": iscritti.get(ticket, {}).get("Nome") or "", "azienda": r["Azienda"] or "", "paese": r["Paese"] or "",
            "entro": f"{r['Entro il']:%Y-%m-%d}" if r["Entro il"] else "", "ha_detto_no": permesso == "Revocato",
            "azione": r["Prossima azione"].replace("Creare il contatto nel CRM. ", ""),
            "consenso": "modulo compilato allo stand" if r["ID CRM"] == "Da creare" else f"permesso confermato nel CRM, record {r['ID CRM']}",
            "fatta": r["Situazione"] == "Fatto" and not ignora_avanzamento,
        }
        if p["lista"] in ("Sales", "Marketing"):
            if permesso != "Confermato":
                raise SystemExit(f"{ticket} è in lista {p['lista']} ma il permesso non è confermato: non passo niente.")
            if not p["entro"]:
                raise SystemExit(f"{ticket} non ha una scadenza e HubSpot la pretende: scrivila nelle Regole.")
        pratiche.append(p)
    return pratiche


def da_passare(pratiche):
    return [p for p in pratiche if p["lista"] in ("Sales", "Marketing") and not p["fatta"]]


# --- HubSpot ---------------------------------------------------------------------------------------------------

class Rifiuto(Exception):
    def __init__(self, codice, messaggio):
        super().__init__(f"HubSpot ha risposto {codice}: {messaggio}")
        self.codice = codice


class HubSpot:
    def __init__(self, chiave, mia_email, api="https://api.hubapi.com", moduli=None, attesa=10):
        # Una chiave con un a capo farebbe comparire la chiave stessa nel messaggio d'errore di Python
        if not re.fullmatch(r"[!-~]+", chiave):
            raise SystemExit("La chiave è vuota o contiene spazi: copiala di nuovo.")
        if not re.fullmatch(r"[\w.+-]+@[\w-]+(\.[\w-]+)+", mia_email):
            raise SystemExit("Serve un tuo indirizzo email valido: i contatti sono inventati, le email devono arrivare a te.")
        self.chiave, self.mia_email, self.api, self.moduli, self.attesa = chiave, mia_email, api, moduli, attesa

    def chiama(self, metodo, percorso, corpo=None, base=None):
        richiesta = urllib.request.Request(
            (base or self.api) + percorso, method=metodo, data=None if corpo is None else json.dumps(corpo).encode(),
            headers={"Authorization": f"Bearer {self.chiave}", "Content-Type": "application/json"})
        for tentativo in range(4):
            try:
                with urllib.request.urlopen(richiesta, timeout=30) as risposta:
                    return json.loads(risposta.read() or b"{}")
            except urllib.error.HTTPError as e:
                if e.code == 429 and tentativo < 3:  # troppe richieste in 10 secondi: aspetta e riprova
                    time.sleep(self.attesa)
                    continue
                try:
                    d = json.loads(e.read())
                    messaggio = d.get("message") or "; ".join(x.get("message", "") for x in d.get("errors", []))
                except ValueError:
                    messaggio = e.reason
                raise Rifiuto(e.code, messaggio) from None

    def se_esiste(self, percorso):
        try:
            return self.chiama("GET", percorso)
        except Rifiuto as e:
            if e.codice != 404:
                raise
            return None

    def prepara(self):
        """Tutti i controlli prima di toccare un solo contatto."""
        account = self.chiama("GET", f"/account-info/{VERSIONE}/details")
        zona = account.get("dataHostingLocation", "na1")
        self.moduli = self.moduli or f"https://api{'' if zona == 'na1' else '-' + zona}.hsforms.com"
        moduli = [m["id"] for m in self.chiama("GET", "/marketing/v3/forms?limit=100")["results"] if m["name"] == MODULO]
        if len(moduli) != 1:
            raise SystemExit(f"In HubSpot serve un modulo, uno solo, chiamato «{MODULO}»: ne trovo {len(moduli)}.")
        self.invio = f"/submissions/v3/integration/secure/submit/{account['portalId']}/{moduli[0]}"
        # L'account gratuito non può creare tipi di iscrizione: si usa quello di marketing già pronto
        attivi = [t for t in self.chiama("GET", f"/communication-preferences/{VERSIONE}/definitions")["results"] if t["isActive"] and not t["isInternal"]]
        voluto = os.environ.get("FIERA_ISCRIZIONE")
        tipi = [t for t in attivi if (t["name"] == voluto if voluto else t["purpose"] == "Marketing")]
        if len(tipi) != 1:
            raise SystemExit(f"Non so quale iscrizione usare. Scrivi in FIERA_ISCRIZIONE uno di questi nomi: {[t['name'] for t in attivi]}")
        self.iscrizione = int(tipi[0]["id"])
        for nome, (etichetta, tipo) in CAMPI.items():
            if self.se_esiste(f"/crm/properties/{VERSIONE}/contacts/{nome}") is None:
                self.chiama("POST", f"/crm/properties/{VERSIONE}/contacts", {
                    "groupName": "contactinformation", "name": nome, "label": etichetta, "type": tipo,
                    "fieldType": "date" if tipo == "date" else "text"})
        return account["portalId"]

    def indirizzo(self, p):
        """nome@dominio.it diventa nome+t-0001@dominio.it. Per un evento vero qui andrebbe l'email del partecipante."""
        prima, dopo = self.mia_email.rsplit("@", 1)
        return f"{prima}+{p['ticket'].lower()}@{dopo}"

    def consenso(self, email):
        stati = self.se_esiste(f"/communication-preferences/{VERSIONE}/statuses/{urllib.parse.quote(email)}?channel=EMAIL") or {}
        return next((s["status"] for s in stati.get("results", []) if s["subscriptionId"] == self.iscrizione), "NOT_SPECIFIED")

    def scrivi_consenso(self, email, stato, perche):
        self.chiama("POST", f"/communication-preferences/{VERSIONE}/statuses/{urllib.parse.quote(email)}", {
            "subscriptionId": self.iscrizione, "statusState": stato, "channel": "EMAIL",
            "legalBasis": "CONSENT_WITH_NOTICE", "legalBasisExplanation": perche})

    def aggiorna(self, contatto, **campi):
        self.chiama("PATCH", f"/crm/objects/{VERSIONE}/contacts/{contatto['id']}", {"properties": campi})
        contatto["properties"].update(campi)

    def passa(self, p):
        """Una pratica Sales o Marketing. Rilanciarla non crea doppioni e non manda due volte la stessa email."""
        email = self.indirizzo(p)
        contatto = self.se_esiste(f"/crm/objects/{VERSIONE}/contacts/{urllib.parse.quote(email)}?idProperty=email&properties="
                                  + ",".join(["firstname", "company", "country", "hs_legal_basis", "hs_email_optout", *CAMPI]))
        stato = self.consenso(email)
        if stato == "UNSUBSCRIBED" or (contatto and contatto["properties"].get("hs_email_optout") == "true"):
            return "FERMA: in HubSpot questa persona ha detto No. Il foglio dice Sì: va verificato"

        ora = contatto["properties"] if contatto else {}
        gia_passata = ora.get("fiera_pratica") == p["chiave"]
        campi = {"fiera_pratica": p["chiave"], "fiera_richiesta": p["richiesta"], "fiera_commerciale": p["a_chi"],
                 "fiera_entro_il": p["entro"], "fiera_consenso": p["consenso"]}
        if ora and not gia_passata:  # stessa persona, altra fiera: si riparte
            campi |= {"fiera_attivita": "", "fiera_materiali": ""}
        # Di un contatto che c'era già si riempiono solo i vuoti: nome e azienda scritti in HubSpot restano
        campi |= {k: v for k, v in (
            ("firstname", p["nome"]), ("company", p["azienda"]), ("country", p["paese"]), ("hs_legal_basis", BASE_LEGALE)) if v and not ora.get(k)}
        cambiati = {k: v for k, v in campi.items() if (ora.get(k) or "") != v}
        if not contatto:
            contatto = self.chiama("POST", f"/crm/objects/{VERSIONE}/contacts", {"properties": {"email": email, **campi}})
            contatto["properties"] = {**campi, **(contatto.get("properties") or {})}
            fatto = ["contatto creato"]
        else:
            fatto = ["contatto aggiornato"] if cambiati else []
            if cambiati:
                self.aggiorna(contatto, **cambiati)
        if stato != "SUBSCRIBED":
            self.scrivi_consenso(email, "SUBSCRIBED", f"Follow-up dopo la fiera, pratica {p['chiave']}: {p['consenso']}")
            fatto.append("consenso registrato")
        fatto += self.attivita(contatto, p, cambiati) if p["lista"] == "Sales" else self.materiali(contatto, p, email)
        return ", ".join(x for x in fatto if x) or "già a posto"

    def attivita(self, contatto, p, cambiati):
        testo = {"hs_task_subject": f"{p['richiesta']} · {p['azienda']} ({p['ticket']})",
                 "hs_task_body": html.escape(f"{p['azione']} A chi passa: {p['a_chi']}.")}
        quando = {"hs_timestamp": f"{p['entro']}T16:00:00.000Z"}
        numero = contatto["properties"].get("fiera_attivita")
        if numero:  # si tocca solo ciò che il foglio ha cambiato: note del commerciale e «completata» restano
            nuovo = (testo if cambiati.keys() & {"fiera_richiesta", "fiera_commerciale"} else {}) | (quando if "fiera_entro_il" in cambiati else {})
            if nuovo:
                self.chiama("PATCH", f"/crm/objects/{VERSIONE}/tasks/{numero}", {"properties": nuovo})
            return ["attività aggiornata"] if nuovo else []
        # ponytail: se il programma muore fra queste due chiamate, al giro dopo nasce un'attività doppia (mai un'email doppia)
        numero = self.chiama("POST", f"/crm/objects/{VERSIONE}/tasks", {
            "properties": {**testo, **quando, "hs_task_status": "NOT_STARTED", "hs_task_type": "TODO"},
            "associations": [{"to": {"id": contatto["id"]}, "types": [{"associationCategory": "HUBSPOT_DEFINED", "associationTypeId": 204}]}]})["id"]
        self.aggiorna(contatto, fiera_attivita=str(numero))
        return [f"attività per {p['a_chi']} entro il {p['entro']}"]

    def materiali(self, contatto, p, email):
        fatto = self.ferma_attivita(contatto, "ora chiede solo i materiali", p)
        if contatto["properties"].get("fiera_materiali"):
            return fatto
        # Prima si segna, poi si invia: se cade la linea a metà, meglio un'email da controllare che due uguali
        self.aggiorna(contatto, fiera_materiali=date.today().isoformat())
        try:
            self.chiama("POST", self.invio, {"fields": [{"objectTypeId": "0-1", "name": "email", "value": email}]}, base=self.moduli)
        except Rifiuto as e:
            if e.codice < 500:  # rifiutata di sicuro: al prossimo giro si riprova
                self.aggiorna(contatto, fiera_materiali="")
                raise
            return fatto + ["INVIO DA CONTROLLARE in HubSpot: risposta non chiara, non riprovo da solo"]
        except OSError:
            return fatto + ["INVIO DA CONTROLLARE in HubSpot: la linea è caduta, non riprovo da solo"]
        return fatto + ["materiali richiesti al modulo"]

    def ferma_attivita(self, contatto, motivo, p):
        numero = contatto["properties"].get("fiera_attivita")
        if not numero:
            return []
        self.chiama("PATCH", f"/crm/objects/{VERSIONE}/tasks/{numero}", {"properties": {
            "hs_task_subject": f"NON PROCEDERE, {motivo} · {p['azienda']} ({p['ticket']})", "hs_task_status": "COMPLETED"}})
        self.aggiorna(contatto, fiera_attivita="")
        return ["attività fermata"]

    def ritira(self, fuori):
        """Chi era già passato e ora il foglio esclude o rimanda in verifica. Si cerca per numero di pratica:
        a HubSpot non arrivano né nome né email di chi non è mai entrato."""
        per_chiave = {p["chiave"].lower(): p for p in fuori}
        chiavi, esiti = list(per_chiave), []
        for i in range(0, len(chiavi), 50):  # HubSpot rifiuta le ricerche oltre 3.000 caratteri
            trovati = self.chiama("POST", f"/crm/objects/{VERSIONE}/contacts/search", {
                "filterGroups": [{"filters": [{"propertyName": "fiera_pratica", "operator": "IN", "values": chiavi[i:i + 50]}]}],
                "properties": ["email", *CAMPI], "limit": 100})["results"]
            for contatto in trovati:
                p, email = per_chiave[contatto["properties"]["fiera_pratica"].lower()], contatto["properties"]["email"]
                fatto = self.ferma_attivita(contatto, p["motivo"].lower(), p)
                if p["ha_detto_no"] and self.consenso(email) != "UNSUBSCRIBED":
                    self.scrivi_consenso(email, "UNSUBSCRIBED", f"Il permesso è stato revocato, pratica {p['chiave']}")
                    fatto.append("No registrato: HubSpot non può più scrivergli")
                if fatto:
                    esiti.append((p, ", ".join(fatto)))
        return esiti


# --- Il giro completo ------------------------------------------------------------------------------------------

def porta(pratiche, hubspot):
    """Prima si ferma chi non va più contattato, poi si passano gli altri. Un errore su una riga non blocca le altre."""
    hubspot.prepara()
    esiti = hubspot.ritira([p for p in pratiche if p["lista"] in ("Revisione", "Escluso")])
    for p in da_passare(pratiche):
        try:
            esiti.append((p, hubspot.passa(p)))
        except (Rifiuto, OSError) as e:
            esiti.append((p, f"ERRORE, da rilanciare. {e}"))
    return esiti


def main(argv=None):
    a = argparse.ArgumentParser(description="Porta in HubSpot le pratiche decise dal foglio post-evento.")
    a.add_argument("foglio", nargs="?", default=FOGLIO)
    a.add_argument("--invia", action="store_true", help="scrive davvero in HubSpot e fa partire i materiali")
    a.add_argument("--ignora-avanzamento", action="store_true", help="passa anche le pratiche già segnate come fatte nel foglio")
    o = a.parse_args(argv)
    pratiche = leggi_foglio(o.foglio, o.ignora_avanzamento)
    passano = da_passare(pratiche)
    if not o.invia:
        for p in passano:
            cosa = f"attività per {p['a_chi']}" if p["lista"] == "Sales" else "email con i materiali"
            print(f"{p['ticket']:<9} {p['nome']:<7} {p['azienda']:<16} {p['richiesta']:<26} {cosa:<26} entro il {p['entro']}")
        conta = lambda f: sum(map(f, pratiche))
        print(f"\nIn HubSpot: {len(passano)} pratiche su {len(pratiche)}. Restano nel foglio {conta(lambda p: p['lista'] == 'Revisione')} da verificare, "
              f"{conta(lambda p: p['lista'] == 'Escluso')} escluse, {conta(lambda p: p['fatta'])} già fatte.")
        print("Non mi sono collegato. Per farlo davvero: --invia")
        return 0
    chiave = os.environ.get("HUBSPOT_CHIAVE") or getpass.getpass("Chiave di HubSpot (mentre la incolli non si vede): ")
    mia_email = os.environ.get("FIERA_MIA_EMAIL") or input("Il tuo indirizzo, dove arriveranno i materiali: ")
    try:
        esiti = porta(pratiche, HubSpot(chiave.strip(), mia_email.strip()))
    except (Rifiuto, OSError) as e:
        raise SystemExit(f"Mi fermo prima di toccare i contatti. {e}")
    for p, esito in esiti:
        print(f"{p['ticket']:<9} {p['azienda']:<16} {esito}")
    problemi = sum(e.startswith(("ERRORE", "FERMA")) or "DA CONTROLLARE" in e for _, e in esiti)
    print(f"\n{len(esiti)} pratiche, {problemi} da guardare.")
    return 1 if problemi else 0


if __name__ == "__main__":
    sys.exit(main())
