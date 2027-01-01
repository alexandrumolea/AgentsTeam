#!/usr/bin/env python3
"""PDF-ul zilei pentru Alex (D-128): agenda ședinței de azi + ce așteaptă după el în Destinație.
Folosire: python3 scripts/zi-pdf.py [AAAA-LL-ZZ]   (implicit azi)
Citește datele private din .claude/agent-memory-local/destinatie/ (nu intră în git),
scrie .claude/agent-memory-local/tudor/zi/<data>.pdf și o copie în iCloud „Destinatie zilnic”.
Culorile BEMORE, pe Lumină (D-107). Scriptul nu conține date."""
import json, re, html, sys, datetime, os, glob, shutil, subprocess
REPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
B = os.path.join(REPO, ".claude/agent-memory-local/destinatie/")
OUT = os.path.join(REPO, ".claude/agent-memory-local/tudor/zi")
ICLOUD = os.path.expanduser("~/Library/Mobile Documents/com~apple~CloudDocs/Destinatie zilnic")
zi = sys.argv[1] if len(sys.argv) > 1 else datetime.date.today().isoformat()
agende = sorted(glob.glob(B + f"sedinte/{zi}-*.md"))
if not agende: sys.exit(f"Nu există încă agenda ședinței pentru {zi} în sedinte/.")
sed = open(agende[-1], encoding="utf-8").read()
luna = json.load(open(B + f"luni/{zi[:7]}.json"))
# Pașii rămași deschiși din lunile trecute apar și ei, ca în tab-ul Acum (2027-01-01).
INCHISE = ("gata", "renunțat", "înlocuit")
for f in sorted(glob.glob(B + "luni/????-??.json")):
    if os.path.basename(f)[:7] < zi[:7]:
        luna["pasi"] += [x for x in json.load(open(f)).get("pasi", []) if x.get("stare") not in INCHISE]
body = sed.split("---", 2)[2]
def esc(s): return html.escape(s)
def inline(s):
    s = esc(s)
    s = re.sub(r"\s*\{sensibil\}", "", s)
    s = re.sub(r"\{([dpi]\d+|o\d)\}", r'<span class="id">\1</span>', s)
    s = re.sub(r"\*\*(.+?)\*\*", r"<b>\1</b>", s)
    return s
skip = {"Obiectivele noastre", "Audit MCC", "Din întâlnirile de la ultima ședință"}
out, cur, keep, inlist = [], None, True, None
for line in body.strip().splitlines():
    if line.startswith("## "):
        if inlist: out.append(f"</{inlist}>"); inlist=None
        cur = line[3:].strip(); keep = cur not in skip
        if keep: out.append(f"<h2>{esc(cur.rstrip('?'))}</h2>")
        if cur.startswith("Ce contează"):  # în agendă secțiunea e goală; rândurile stau în azi.json
            azi = json.load(open(B + "azi.json"))
            randuri = azi["randuri"] if azi.get("data") == zi else []
            if randuri:
                out.append("<ol>" + "".join(
                    f"<li>{inline(r['text'])} <b>{esc(r.get('obiectiv') or '')}</b>"
                    + (f' <span class="id">{esc(r["pas"])}</span>' if r.get("pas") else "") + "</li>"
                    for r in randuri) + "</ol>")
        continue
    if not keep or not line.strip(): continue
    if line.startswith("### "):
        if inlist: out.append(f"</{inlist}>"); inlist=None
        out.append(f"<h3>{esc(line[4:])}</h3>"); continue
    m = re.match(r"- \[ \] (.*)", line)
    if m:
        if inlist!="ul": out.append('<ul class="check">'); inlist="ul"
        out.append(f"<li>{inline(m.group(1))}</li>"); continue
    m = re.match(r"- (.*)", line)
    if m:
        if inlist!="ul": out.append("<ul>"); inlist="ul"
        out.append(f"<li>{inline(m.group(1))}</li>"); continue
    m = re.match(r"\d+\. (.*)", line)
    if m:
        if inlist!="ol": out.append("<ol>"); inlist="ol"
        out.append(f"<li>{inline(m.group(1))}</li>"); continue
    if inlist: out.append(f"</{inlist}>"); inlist=None
    if line.startswith("Răspunde-mi"): continue
    out.append(f"<p>{inline(line)}</p>")
if inlist: out.append(f"</{inlist}>")
agenda = "\n".join(out)

def scurt(s, n=230):
    s = (s or "").strip()
    s = re.sub(r"^\d{2}\.\d{2}( seara| dimineața)?:\s*", "", s)
    if len(s) <= n: return s
    cut = s[:n]; i = max(cut.rfind(". "), cut.rfind("; "))
    return (cut[:i+1] if i > 80 else cut.rsplit(" ",1)[0] + " …")
def zi_ro(t):
    if not t: return "fără termen"
    d = datetime.date.fromisoformat(t)
    return ["lun","mar","mie","joi","vin","sâm","dum"][d.weekday()] + " " + d.strftime("%d.%m")
limita = (datetime.date.fromisoformat(zi) + datetime.timedelta(days=6)).isoformat()
open_ = [x for x in luna["pasi"] if x.get("stare") not in ("gata","renunțat","înlocuit")]
astept = sorted([x for x in open_ if x.get("stare")=="așteaptă după Alex"], key=lambda x: x.get("termen") or "9")
ale_tale = sorted([x for x in open_ if x.get("owner")=="Alex" and x.get("stare")!="așteaptă după Alex" and (x.get("termen") or "9") <= limita], key=lambda x: x.get("termen") or "9")
def rand(x, cu_nota=True):
    late = (x.get("termen") or "9") < zi
    t = f'<span class="t{" late" if late else ""}">{zi_ro(x.get("termen"))}</span>'
    nota = f'<div class="n">{esc(scurt(x.get("unde_suntem")))}</div>' if cu_nota and x.get("unde_suntem") else ""
    own = "" if x.get("owner")=="Alex" else f' <span class="own">{esc(x.get("owner",""))}</span>'
    return f'<li>{t}<div><b>{esc(x["text"])}</b>{own} <span class="id">{x["id"]}</span>{nota}</div></li>'
d = datetime.date.fromisoformat(zi)
titlu = ["Luni","Marți","Miercuri","Joi","Vineri","Sâmbătă","Duminică"][d.weekday()] + " " + d.strftime("%d.%m.%Y")
html_out = f"""<!doctype html><html lang="ro"><head><meta charset="utf-8"><meta name="color-scheme" content="light">
<style>
@page {{ size: A4; margin: 16mm 15mm 16mm 15mm; }}
:root {{ color-scheme: light; }}
body {{ font-family: "Helvetica Neue", Arial, sans-serif; color:#2A2620; background:#fff; font-size:10.5pt; line-height:1.45; margin:0; }}
.cover {{ border-bottom:1px solid #CFC7B6; padding-bottom:10px; margin-bottom:6px; }}
.eyebrow {{ font-size:8pt; letter-spacing:.18em; font-weight:700; color:#5C88CD; text-transform:uppercase; }}
.dot {{ display:inline-block; width:8px; height:8px; border-radius:50%; background:#F1C436; margin-right:8px; vertical-align:middle; }}
h1 {{ font-weight:300; font-size:26pt; margin:4px 0 2px; color:#2E5AA7; }}
.sub {{ color:#7A7264; font-size:10pt; }}
h2 {{ font-weight:400; font-size:14pt; color:#2E5AA7; margin:16px 0 4px; break-after:avoid; }}
h3 {{ font-weight:600; font-size:10.5pt; margin:10px 0 2px; }}
p {{ margin:4px 0; }}
ul, ol {{ margin:4px 0 4px 18px; padding:0; }}
li {{ margin:3px 0; break-inside:avoid; }}
ul.check {{ list-style:none; margin-left:0; }}
ul.check li::before {{ content:"☐  "; color:#5C88CD; }}
.id {{ font-size:7.5pt; color:#7A7264; border:1px solid #CFC7B6; border-radius:3px; padding:0 3px; margin-left:3px; white-space:nowrap; }}
.own {{ font-size:8pt; color:#2E5AA7; background:#EEF3FB; border-radius:3px; padding:0 4px; }}
.lista {{ list-style:none; margin:4px 0; }}
.lista li {{ display:grid; grid-template-columns:62px 1fr; gap:8px; padding:6px 0; border-bottom:1px solid #E6E0D4; margin:0; }}
.t {{ font-size:9pt; font-weight:600; color:#2E5AA7; padding-top:1px; }}
.t.late {{ color:#B3541E; }}
.n {{ color:#5E574B; font-size:9.3pt; margin-top:2px; }}
.pg {{ break-before:page; }}
.note {{ color:#7A7264; font-size:8.5pt; margin-top:14px; }}
</style></head><body>
<div class="cover"><div class="eyebrow"><span class="dot"></span>Ședința de dimineață · Tudor</div>
<h1>{titlu}</h1><div class="sub">Agenda de la {sed.split('ora: "')[1][:5]} și ce așteaptă după tine în Destinație</div></div>
{agenda}
<div class="pg"></div>
<div class="eyebrow">Destinație · ce așteaptă</div>
<h2 style="margin-top:4px">Ce așteaptă după tine ({len(astept)})</h2>
<p class="sub">În ordinea termenului; cu portocaliu, termenele trecute. Eticheta albastră = agentul care a pregătit lucrul.</p>
<ul class="lista">{''.join(rand(x) for x in astept)}</ul>
<h2>Ale tale, de făcut până {zi_ro(limita)} ({len(ale_tale)})</h2>
<ul class="lista">{''.join(rand(x, cu_nota=False) for x in ale_tale)}</ul>
<p class="note">Generat din datele Destinației la {datetime.datetime.now().strftime('%d.%m.%Y, %H:%M')}. Privat, nu intră în repo.</p>
</body></html>"""
os.makedirs(OUT, exist_ok=True)
h = os.path.join(OUT, f"{zi}.html"); pdf = os.path.join(OUT, f"{zi}.pdf")
open(h, "w", encoding="utf-8").write(html_out)
subprocess.run(["/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", "--headless=new", "--disable-gpu",
                "--no-pdf-header-footer", "--force-dark-mode", f"--print-to-pdf={pdf}", "file://" + h],
               check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
os.makedirs(ICLOUD, exist_ok=True)
shutil.copy2(pdf, os.path.join(ICLOUD, f"Ziua {zi}.pdf"))
print(pdf); print(f"așteaptă: {len(astept)}, ale lui Alex până la +6 zile: {len(ale_tale)}")
