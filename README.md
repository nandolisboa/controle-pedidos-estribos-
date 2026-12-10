# Controle de Pedidos — Arames Brasil

## Tema natalino temporário

A partir de 10/12/2026, o tema natalino é aplicado como uma camada estritamente visual sobre as telas autenticadas do sistema: cores, detalhes decorativos, bordas e realces de foco. Não altera fluxos, dados, Firebase, regras de acesso, fórmulas nem conteúdo dos pedidos.

A volta ao tema anterior está agendada para 22/12/2026 às 09:00 (horário de Brasília). A reversão automática deve reverter somente o commit `Apply temporary Christmas theme (revert 2026-12-22)`; não deve resetar a branch nem tocar em mudanças posteriores.

`tema_natalino.py` valida o ponto de aplicação e adiciona a classe visual ao contêiner autenticado; o CSS acrescentado está marcado `TEMPORARY CHRISTMAS THEME`. Testes unitários verificam aplicação, duplicidade e proteção contra fonte divergente. O workflow oficial executa os testes, compila a aplicação, roda as validações de segurança e publica no GitHub Pages.

## Como esta versão é montada

O código-fonte usado para gerar o site está em `controle-pedidos-fabrica-ordem-candidato.zip`. O publicador oficial confere o SHA-256 do pacote, extrai os arquivos, aplica o visual azul da Fábrica M.Livre, valida a ordem das filas e aplica a camada temporária de Natal. Depois instala dependências, verifica tipos, compila e executa os testes de segurança em emulador Firestore isolado.

## Cuidados

- Não alterar credenciais, regras do Firebase nem dados de pedidos nesta mudança visual.
- Compilação e testes automatizados não substituem teste funcional autenticado com pedidos reais.
- A reversão agendada deve ser limitada ao tema natalino, preservando commits posteriores.
