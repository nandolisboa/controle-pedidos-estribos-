"""Aplica uma camada visual natalina temporária, sem tocar na lógica/dados."""
from pathlib import Path
import re
import sys

CSS_MARKER = "/* TEMPORARY CHRISTMAS THEME — auto-revert scheduled 2026-12-22 */"
CSS = r'''\n\n/* TEMPORARY CHRISTMAS THEME — auto-revert scheduled 2026-12-22 */
.christmas-theme { background: radial-gradient(ellipse at 10% 0%, #f3eee0 0, transparent 35%), #f7f8f4 !important; }
.christmas-theme header { position: sticky; background: linear-gradient(110deg,#103c2d 0%,#16513b 56%,#103c2d 100%) !important; border-color:#d2ad68 !important; box-shadow:0 5px 18px rgb(14 53 38 / 13%); }
.christmas-theme header::before { content:""; position:absolute; z-index:1; left:0; right:0; top:0; height:5px; pointer-events:none; background:radial-gradient(circle at 3% 50%,#f0ce79 0 3px,transparent 3.8px),radial-gradient(circle at 10% 50%,#e87575 0 3px,transparent 3.8px),radial-gradient(circle at 17% 50%,#c2e1b3 0 3px,transparent 3.8px),radial-gradient(circle at 24% 50%,#eac89a 0 3px,transparent 3.8px),radial-gradient(circle at 31% 50%,#f0ce79 0 3px,transparent 3.8px),radial-gradient(circle at 38% 50%,#e87575 0 3px,transparent 3.8px),radial-gradient(circle at 45% 50%,#c2e1b3 0 3px,transparent 3.8px),radial-gradient(circle at 52% 50%,#eac89a 0 3px,transparent 3.8px),radial-gradient(circle at 59% 50%,#f0ce79 0 3px,transparent 3.8px),radial-gradient(circle at 66% 50%,#e87575 0 3px,transparent 3.8px),radial-gradient(circle at 73% 50%,#c2e1b3 0 3px,transparent 3.8px),radial-gradient(circle at 80% 50%,#eac89a 0 3px,transparent 3.8px),radial-gradient(circle at 87% 50%,#f0ce79 0 3px,transparent 3.8px),radial-gradient(circle at 94% 50%,#e87575 0 3px,transparent 3.8px); }
.christmas-theme header > div { padding-top: .75rem; }
.christmas-theme header span.text-red-600 { color:#ffb0a4 !important; }
.christmas-theme header nav { background:#0d3529 !important; }
.christmas-theme header nav button { color:#e4f2e8 !important; }
.christmas-theme header nav button[class*="bg-white"], .christmas-theme header nav button[class*="bg-yellow"], .christmas-theme header nav button[class*="bg-emerald"] { background:#fff !important; color:#14533c !important; box-shadow:0 1px 6px rgb(9 43 32 / 18%); }
.christmas-theme header > div > button { color:#f2f8f3 !important; background:transparent !important; border-color:#87af99 !important; }
.christmas-theme main::before { content:"✦  UMA TEMPORADA DE BOAS CONQUISTAS  ✦"; display:block; margin:0 0 1.1rem; padding:.82rem 1rem; border:1px solid #d2ad68; border-radius:15px; color:#fff; text-align:center; letter-spacing:.055em; font:700 12px/1.4 system-ui,sans-serif; background:radial-gradient(ellipse at 50% 0%,rgb(255 255 255 / 12%),transparent 65%),linear-gradient(120deg,#143f30,#1d6547 50%,#123c2d); box-shadow:0 8px 22px rgb(23 73 51 / 12%),inset 0 1px 0 rgb(255 255 255 / 14%); }
.christmas-theme main > details, .christmas-theme main > section, .christmas-theme main > div.bg-white { border-color:#dce5da; box-shadow:0 4px 14px rgb(35 73 49 / 5%); }
.christmas-theme main > section article, .christmas-theme main section article { border-color:#c9dbcb !important; border-radius:15px; background:#fff !important; box-shadow:0 5px 16px rgb(35 73 49 / 6%); }
.christmas-theme main section > div:first-child { border-color:#d7e1d6 !important; }
.christmas-theme main section h2 { color:#235941 !important; }
.christmas-theme main input:focus, .christmas-theme main select:focus, .christmas-theme main textarea:focus { border-color:#377654 !important; --tw-ring-color:rgb(55 118 84 / 20%) !important; }
.christmas-theme main button.bg-red-600, .christmas-theme main button.bg-emerald-600 { background:#1d6547 !important; }
.christmas-theme main button.bg-red-600:hover, .christmas-theme main button.bg-emerald-600:hover { background:#15523a !important; }
.christmas-theme main button { transition:box-shadow .15s,transform .15s; }
.christmas-theme main button:hover:not(:disabled) { box-shadow:0 4px 10px rgb(31 59 43 / 10%); }
.christmas-theme main button:focus-visible, .christmas-theme main summary:focus-visible { outline:3px solid rgb(212 173 98 / 72%); outline-offset:2px; }
@media(max-width:639px) { .christmas-theme main::before { font-size:10px; letter-spacing:.035em; padding:.72rem .5rem; } }
/* Navegação redesenhada: marca e saída acima, três abas alinhadas em celular. */
.christmas-theme header { overflow: visible !important; padding-top: 13px !important; padding-bottom: 13px !important; }
.christmas-theme header > div:not(.lights) { display:grid !important; grid-template-columns:minmax(0,1fr) auto !important; grid-template-areas:"brand logout" "nav nav" !important; align-items:center !important; gap:13px 16px !important; padding-top:14px !important; padding-bottom:0 !important; }
.christmas-theme header > div:not(.lights) > span { grid-area:brand !important; font-size:clamp(17px,4.5vw,22px) !important; letter-spacing:.025em !important; }
.christmas-theme header > div:not(.lights) > button { grid-area:logout !important; justify-self:end !important; min-height:40px !important; padding:7px 15px !important; border:1px solid rgba(212,173,98,.52) !important; border-radius:999px !important; background:rgba(3,36,28,.27) !important; color:#f8f3e6 !important; font-size:12px !important; }
.christmas-theme header > div:not(.lights) > nav { grid-area:nav !important; display:grid !important; grid-template-columns:repeat(3,minmax(0,1fr)) !important; gap:5px !important; width:100% !important; box-sizing:border-box !important; padding:5px !important; border:1px solid rgba(212,173,98,.34) !important; border-radius:15px !important; background:rgba(2,35,27,.42) !important; }
.christmas-theme header > div:not(.lights) > nav button { display:flex !important; align-items:center !important; justify-content:center !important; min-width:0 !important; min-height:45px !important; padding:7px 3px !important; border:1px solid transparent !important; border-radius:10px !important; color:rgba(248,243,230,.83) !important; background:transparent !important; box-shadow:none !important; font:600 clamp(10px,2.7vw,13px)/1.15 system-ui,sans-serif !important; white-space:normal !important; text-align:center !important; overflow-wrap:anywhere !important; }
.christmas-theme header > div:not(.lights) > nav button[class*="bg-white"], .christmas-theme header > div:not(.lights) > nav button[class*="bg-yellow"], .christmas-theme header > div:not(.lights) > nav button[class*="bg-emerald"] { border-color:rgba(212,173,98,.62) !important; background:linear-gradient(180deg,#fff9e9,#f4ecd8) !important; color:#164632 !important; box-shadow:0 3px 9px rgba(0,0,0,.16) !important; font-weight:750 !important; }
.christmas-theme header > div:not(.lights) > nav button[aria-label="Ver prévia de Lançamentos"] { background:transparent !important; color:rgba(248,243,230,.83) !important; border-color:transparent !important; box-shadow:none !important; }
.christmas-theme header .lights { position:absolute !important; padding:0 !important; background:transparent !important; height:15px !important; top:2px !important; left:max(20px,calc((100% - 1000px)/2)) !important; right:max(20px,calc((100% - 1000px)/2)) !important; width:auto !important; display:flex !important; align-items:center !important; justify-content:space-between !important; gap:0 !important; overflow:hidden !important; }
.christmas-theme header .lights:before { content:""; position:absolute; left:5px; right:5px; top:3px; height:5px; border-top:1px solid rgba(225,197,128,.65); border-radius:50%; }
.christmas-theme header .lights i { position:relative !important; top:4px !important; width:7px !important; height:7px !important; border-radius:50% !important; box-shadow:0 0 9px currentColor !important; opacity:.95; }
.christmas-theme header .lights i:nth-child(4n+1) { color:#db6667 !important; background:#db6667 !important; }
.christmas-theme header .lights i:nth-child(4n+2) { color:#dce9c5 !important; background:#dce9c5 !important; }
.christmas-theme header .lights i:nth-child(4n+3) { color:#efd39a !important; background:#efd39a !important; }
@media(min-width:640px) { .christmas-theme header { padding-top:14px !important; padding-bottom:13px !important; } .christmas-theme header > div:not(.lights) { grid-template-columns:minmax(190px,1fr) minmax(350px,auto) auto !important; grid-template-areas:"brand nav logout" !important; gap:22px !important; padding-top:10px !important; } .christmas-theme header > div:not(.lights) > nav { width:auto !important; min-width:350px !important; } .christmas-theme header > div:not(.lights) > nav button { min-height:42px !important; font-size:13px !important; } }
@media(max-width:360px) { .christmas-theme header > div:not(.lights) > nav { gap:2px !important; padding:4px !important; } .christmas-theme header > div:not(.lights) > nav button { font-size:9.5px !important; letter-spacing:-.02em; } }
'''

ROOT = re.compile(r'(<div\s+id="appRoot"\s+className=\{`)([^`]+)(`\}>)')

def aplicar(base: Path) -> None:
    app = base / 'src/App.tsx'
    css = base / 'src/index.css'
    a = app.read_text(encoding='utf-8')
    c = css.read_text(encoding='utf-8')
    matches = list(ROOT.finditer(a))
    if len(matches) != 1:
        raise ValueError(f'App.tsx: esperado 1 contêiner raiz, encontrado {len(matches)}')
    if CSS_MARKER in c or 'christmas-theme' in matches[0].group(2):
        raise ValueError('tema temporário já aplicado')
    # Validar tudo antes de gravar qualquer arquivo.
    a = ROOT.sub(lambda m: m.group(1) + m.group(2) + ' christmas-theme' + m.group(3), a, count=1)
    c += CSS.replace(r'\n', '\n')
    app.write_text(a, encoding='utf-8')
    css.write_text(c, encoding='utf-8')

if __name__ == '__main__':
    if len(sys.argv) != 2:
        raise SystemExit('Uso: python3 tema_natalino.py caminho/para/app')
    aplicar(Path(sys.argv[1]))
    print('Tema natalino temporário aplicado; lógica e dados preservados.')
