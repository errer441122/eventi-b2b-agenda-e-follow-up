"""Ricalcola 3-mesi-dopo/ordini-dopo-evento.xlsx con LibreOffice e controlla ogni esito.

    pip install openpyxl
    python prove/verifica_ordini.py

1. l'elenco che esce dal follow-up e' quello che entra nel foglio degli ordini
2. i 23 contatti della fiera danno gli esiti scritti a mano in dati/attesi.csv
3. i 60 casi difficili danno quelli di 60-casi/attesi.csv, anche con le righe al contrario
4. cambiando un dato o una regola si sposta solo quello che deve
Le copie di prova stanno in una cartella temporanea: i fogli pubblicati non vengono toccati.
"""
import csv, shutil, subprocess, sys, tempfile, warnings
from collections import Counter
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime
from pathlib import Path
from openpyxl import load_workbook

warnings.filterwarnings("ignore")
QUI = Path(__file__).resolve().parents[1]
FOGLIO, FOLLOW = QUI / "3-mesi-dopo/ordini-dopo-evento.xlsx", QUI / "2-il-giorno-dopo/follow-up.xlsx"
ZONE = {"Contatti": ("lead", 305, 9), "CRM": ("crm", 505, 9), "Ordini": ("ordini", 1005, 8)}
SOFFICE = next((p for p in (shutil.which("soffice"), r"C:\Program Files\LibreOffice\program\soffice.exe") if p and Path(p).exists()), None)
fatti, errori = 0, []


def uguale(nome, ottenuto, atteso):
    global fatti
    fatti += 1
    if ottenuto != atteso:
        errori.append(f"{nome}: atteso {atteso!r}, ottenuto {ottenuto!r}")


def leggi(p):
    return list(csv.reader(open(p, encoding="utf-8-sig"), delimiter=";"))


def cella(t):
    """Come incolla Excel: data valida -> data, numero -> numero, il resto resta testo."""
    if not t:
        return None
    try:
        return datetime.strptime(t, "%d/%m/%Y")
    except ValueError:
        pass
    return float(t) if t.isdigit() and t[0] != "0" else t


def carica(wb, contrario=False):
    for foglio, (nome, fine, colonne) in ZONE.items():
        righe = leggi(QUI / f"3-mesi-dopo/60-casi/{nome}.csv")[1:]
        if contrario and foglio == "Contatti":
            righe.reverse()
        for r in range(6, fine + 1):
            for c in range(1, colonne + 1):
                wb[foglio].cell(r, c).value = cella(righe[r - 6][c - 1]) if r - 6 < len(righe) else None
    for r, nome in enumerate(("Fiera Bologna", "LinkedIn Q2", "Newsletter listino"), 9):
        wb["Regole"].cell(r, 1).value = nome


def riga(wb, foglio, id_):
    return next(r for r in range(6, 1006) if wb[foglio].cell(r, 1).value == id_)


def libera(wb, foglio):
    return next(r for r in range(6, 1006) if wb[foglio].cell(r, 1).value is None)


def ordine(wb, giorno, tipo="Ordine"):
    r = libera(wb, "Ordini")
    for c, v in enumerate((9901, giorno, "Corsi Tech", None, "aldo@corsitech.example", tipo, 100), 1):
        wb["Ordini"].cell(r, c).value = v


def trattativa(wb):
    r = libera(wb, "CRM")
    for c, v in enumerate(("C900", "Bruni Macchine", None, "capo@brunimacchine.example", "Segnalazione", "Conti", "Trattativa aperta", datetime(2026, 2, 1), None), 1):
        wb["CRM"].cell(r, c).value = v


def scrivi(foglio, dove, valore):
    return lambda wb: wb[foglio].__setitem__(dove, valore)


def svuota(*fogli):
    def f(wb):
        for n in fogli:
            for r in range(6, ZONE[n][1] + 1):
                for c in range(1, ZONE[n][2] + 1):
                    wb[n].cell(r, c).value = None
    return f


PROVE = {
    "fiera": (), "fiera_annullato": (scrivi("Ordini", "F8", "Annullato"),), "fiera_210": (scrivi("Regole", "B4", 210),), "casi": (), "contrario": (),
    "revoca": (lambda wb: wb["Contatti"].cell(riga(wb, "Contatti", "L02"), 9).__setattr__("value", "revocato"),),
    "ordine_prima": (lambda wb: ordine(wb, datetime(2026, 4, 1)),), "ordine_dopo": (lambda wb: ordine(wb, datetime(2026, 6, 20)),),
    "annullato": (lambda wb: ordine(wb, datetime(2026, 6, 20), "Annullato"),), "trattativa": (trattativa,),
    "finestra": (scrivi("Regole", "B4", 210),), "fermo": (scrivi("Regole", "B5", 100),), "interno": (scrivi("Regole", "C10", "corsitech.example"),),
    "fuori_elenco": (scrivi("Regole", "A9", "Altro nome"),), "senza_ordini": (svuota("Ordini"),), "vuoto": (svuota("Contatti", "CRM", "Ordini"),),
}


def main():
    if not SOFFICE:
        sys.exit("Serve LibreOffice: https://www.libreoffice.org")
    attesi = {k: list(csv.DictReader(open(QUI / "3-mesi-dopo" / p, encoding="utf-8-sig"), delimiter=";")) for k, p in (("fiera", "dati/attesi.csv"), ("casi", "60-casi/attesi.csv"))}
    with tempfile.TemporaryDirectory() as t:
        t = Path(t)
        for nome, modifiche in PROVE.items():
            wb = load_workbook(FOGLIO)
            if not nome.startswith("fiera"):
                carica(wb, nome == "contrario")
            for m in modifiche:
                m(wb)
            wb.save(t / f"{nome}.xlsx")
        load_workbook(FOLLOW).save(t / "follow.xlsx")
        copie = sorted(map(str, t.glob("*.xlsx")))

        def ricalcola(i):
            subprocess.run([SOFFICE, f"-env:UserInstallation={(t / f'profilo{i}').as_uri()}", "--headless", "--convert-to", "xlsx", "--outdir", str(t / "out"), *copie[i::4]], check=True, capture_output=True, timeout=600)
        with ThreadPoolExecutor(4) as p:
            list(p.map(ricalcola, range(4)))
        V = {p.stem: load_workbook(p, data_only=True) for p in (t / "out").glob("*.xlsx")}

    def esiti(nome):
        return {r[0].value: (r[9].value, round(r[12].value or 0, 2), r[14].value, r[10].value) for r in V[nome]["Contatti"].iter_rows(min_row=6, max_row=305) if r[0].value}

    def lista(nome, foglio):
        return [r[0].value for r in V[nome][foglio].iter_rows(min_row=6, max_row=155) if r[0].value]

    def totale(nome, colonna):
        v = V[nome]["Riepilogo"].cell(16, colonna).value
        return round(v, 2) if isinstance(v, float) else v

    # 1. il passaggio
    def tabella(ws):
        return [[ws.cell(r, c).value or None for c in range(1, 10)] for r in range(6, 40)]
    for a, b in zip(tabella(V["follow"]["Per gli ordini"]), tabella(V["fiera"]["Contatti"])):
        uguale(f"dal follow-up agli ordini, {b[0]}", b, a)
    # 2 e 3. ogni caso
    for prova, elenco in (("fiera", attesi["fiera"]), ("casi", attesi["casi"]), ("contrario", attesi["casi"])):
        e = esiti(prova)
        uguale(f"{prova}: numero di contatti", len(e), len(elenco))
        for a in elenco:
            uguale(f"{prova} {a['ID']} ({a['Caso']})", e[a["ID"]][:3], (a["Esito"], float(a["Attribuibili"]), a["Si può contattare"]))
            uguale(f"{prova} {a['ID']} ha un perché", len(e[a["ID"]][3] or "") > 5, True)
        conta = Counter(a["Esito"] for a in elenco)
        for c, esito in enumerate(("Da correggere", "Escluso", "Doppione", "Da decidere", "Già cliente", "Già in trattativa", "Tornato", "Nuovo"), 3):
            uguale(f"{prova}: totale {esito}", totale(prova, c), conta[esito])
        buoni = [a["ID"] for a in elenco if a["Si può contattare"] == "sì" and a["Esito"] in ("Nuovo", "Tornato", "Già cliente", "Già in trattativa")]
        uguale(f"{prova}: per i commerciali", sorted(lista(prova, "Per i commerciali")), sorted(buoni))
        uguale(f"{prova}: da decidere", len(lista(prova, "Da decidere")), conta["Da decidere"] + conta["Da correggere"])
        uguale(f"{prova}: attribuibili", totale(prova, 13), round(sum(float(a["Attribuibili"]) for a in elenco), 2))
    uguale("fiera: riepilogo", [V["fiera"]["Riepilogo"][c].value for c in ("E4", "E5", "E6", "E7", "L4")], [141500, 78700, 50800, 12000, 18500])
    uguale("60 casi: riepilogo", [totale("casi", c) for c in (14, 15, 16, 17)], [4000, 21000, 6000, 53767.5])
    # 4. che cosa si sposta
    uguale("fiera, ordine di Beta annullato", totale("fiera_annullato", 13), 54700)
    uguale("fiera, finestra di 210 giorni", totale("fiera_210", 13), 109700)
    uguale("revoca: esce dalla lista", "L02" in lista("revoca", "Per i commerciali"), False)
    uguale("revoca: resta nei numeri", esiti("revoca")["L02"][0], "Nuovo")
    uguale("ordine precedente", esiti("ordine_prima")["L02"][0], "Già cliente")
    uguale("stesso ordine, ma dopo", esiti("ordine_dopo")["L02"][:2], ("Nuovo", 100))
    uguale("ordine annullato", esiti("annullato")["L02"][:2], ("Nuovo", 0))
    uguale("trattativa aperta prima", esiti("trattativa")["L01"][:2], ("Già in trattativa", 0))
    uguale("finestra di 210 giorni", totale("finestra", 13) > totale("casi", 13), True)
    uguale("fermo da 100 giorni", sum(v[0] == "Tornato" for v in esiti("fermo").values()) > sum(v[0] == "Tornato" for v in esiti("casi").values()), True)
    uguale("dominio interno", esiti("interno")["L02"][0], "Escluso")
    uguale("evento tolto dall'elenco: nessun contatto perso", totale("fuori_elenco", 2), 60)
    uguale("senza ordini", totale("senza_ordini", 17), 0)
    uguale("tutto vuoto", totale("vuoto", 2), 0)
    for nome, wb in V.items():
        sbagli = [f"{ws.title}!{c.coordinate}" for ws in wb for r in ws.iter_rows() for c in r if isinstance(c.value, str) and c.value.startswith("#")]
        uguale(f"{nome}: formule in errore", sbagli[:3], [])
        if nome != "follow":
            uguale(f"{nome}: contatti ed euro quadrano", (totale(nome, 11), totale(nome, 18)), ("sì", "sì"))
    print(*errori, f"{fatti} controlli, {len(errori)} falliti", sep="\n")
    return bool(errori)


if __name__ == "__main__":
    sys.exit(main())
