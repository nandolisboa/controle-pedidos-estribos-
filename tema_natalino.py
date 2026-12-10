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
