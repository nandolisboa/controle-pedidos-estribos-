"""Aplica o visual azul usado na publicação oficial, sem alterar a lógica.

Uso: python3 visual_fabrica_azul.py caminho/para/app
Exige a versão de origem esperada e interrompe a compilação caso ela mude.
"""
from pathlib import Path
import sys

ALTERACOES = {
    'src/App.tsx': [
        ("activeTab === 'fabrica-mlivre'\n                        ? 'bg-yellow-100 text-yellow-900 shadow-xs'",
         "activeTab === 'fabrica-mlivre'\n                        ? 'bg-slate-100 text-[#2d5b9a] ring-1 ring-inset ring-[#2d5b9a] shadow-xs'", 1),
    ],
    'src/components/FactoryView.tsx': [
        # O cartão da Fábrica passou ao modelo do PDF (sem cardTone amarelo);
        # resta só trocar a cor dos títulos das seções no modo M.Livre.
        ('text-yellow-950 border-l-4 border-yellow-400 pl-2', 'text-[#2d5b9a] border-l-4 border-[#2d5b9a] pl-2', 2),
    ],
}


def aplicar(base: Path) -> None:
    # Validar todos os trechos antes de gravar qualquer arquivo.
    resultados = {}
    for nome, alteracoes in ALTERACOES.items():
        arquivo = base / nome
        texto = arquivo.read_text(encoding='utf-8')
        for antigo, novo, esperado in alteracoes:
            encontrados = texto.count(antigo)
            if encontrados != esperado:
                raise ValueError(f'{nome}: esperado {esperado} trecho(s), encontrado(s) {encontrados}; publicação interrompida.')
            texto = texto.replace(antigo, novo)
        resultados[arquivo] = texto
    for arquivo, texto in resultados.items():
        arquivo.write_text(texto, encoding='utf-8')


if __name__ == '__main__':
    if len(sys.argv) != 2:
        raise SystemExit('Uso: python3 visual_fabrica_azul.py caminho/para/app')
    aplicar(Path(sys.argv[1]))
    print('Visual azul da Fábrica M.Livre aplicado; lógica e alerta preservados.')
