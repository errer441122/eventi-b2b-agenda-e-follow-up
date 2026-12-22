"""Le righe copiate dalla pagina degli appunti finiscono alla persona giusta nel foglio del giorno dopo.

    pip install openpyxl        (servono anche Node e LibreOffice)
    python prove/verifica_stand.py
"""
import json, shutil, subprocess, sys, tempfile, warnings
from pathlib import Path
from openpyxl import load_workbook

warnings.filterwarnings("ignore")
QUI = Path(__file__).resolve().parents[1]
SOFFICE = next((p for p in (shutil.which("soffice"), r"C:\Program Files\LibreOffice\program\soffice.exe") if p and Path(p).exists()), None)
# (paese, richiesta, consenso) -> lista, a chi passa
CASI = [("Italia", "Offerta", "Sì", "Sales", "Sara Neri"), ("Germania", "Demo", "Sì", "Sales", "Elio Riva"), ("Francia", "Visita in sede", "Sì", "Sales", "Paola Gatti"),
        ("Brasile", "Offerta", "Sì", "Sales", "Coda Sales"), ("Italia", "Materiali", "Sì", "Marketing", "Team eventi"), ("Italia", "Offerta", "No", "Escluso", None), ("Italia", "Offerta", "", "Revisione", None)]
note = [dict(id=f"INT-Z{i}", nome=f"Prova {i}", email=f"p{i}@nuova{i}.example", azienda=f"Azienda nuova {i}", paese=p, richiesta=r, consenso=c) for i, (p, r, c, _, _) in enumerate(CASI)]
js = "const S=require('./docs/stand.js');console.log(S.perExcel(JSON.parse(require('fs').readFileSync(0,'utf8')).map(S.pulita)))"
righe = subprocess.run(["node", "-e", js], input=json.dumps(note).encode(), capture_output=True, check=True, cwd=QUI).stdout.decode("utf-8").rstrip("\n").split("\n")
with tempfile.TemporaryDirectory() as d:
    wb = load_workbook(QUI / "2-il-giorno-dopo/follow-up.xlsx"); ws = wb["Iscrizioni"]
    prima = next(r for r in range(6, 500) if all(ws.cell(r, c).value is None for c in range(1, 10)))
    for r, testo in enumerate(righe, prima):
        for c, v in enumerate(testo.split("\t"), 1):
            ws.cell(r, c).value = v or None
    wb.save(f"{d}/prova.xlsx")
    subprocess.run([SOFFICE, f"-env:UserInstallation={Path(d, 'profilo').as_uri()}", "--headless", "--convert-to", "xlsx:Calc MS Excel 2007 XML", "--outdir", f"{d}/fuori", f"{d}/prova.xlsx"], check=True, capture_output=True, timeout=170)
    esiti = {str(r[0]): r for r in load_workbook(f"{d}/fuori/prova.xlsx", data_only=True)["Follow-up"].iter_rows(min_row=5, values_only=True) if r[0]}
errori = 0
for n, (p, r, c, lista, chi) in zip(note, CASI):
    e = esiti.get(n["id"])
    if not e or e[2] != lista or (chi and e[3] != chi):
        errori += 1; print("NO", n["id"], p, r, c or "(vuoto)", "atteso", lista, chi, "ottenuto", e)
print(f"{len(CASI)} contatti dallo stand, {errori} errori"); sys.exit(bool(errori))
