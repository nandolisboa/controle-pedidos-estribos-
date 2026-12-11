# Controle de Pedidos — Arames Brasil

## Publicação

O pacote-fonte validado do Controle de Pedidos está em `controle-pedidos-fabrica-ordem-candidato.zip`. O fluxo oficial confere seus hashes, extrai o app, aplica somente o transformador visual já mantido para a Fábrica M.Livre, valida os arquivos e a ordem das filas, executa lint, build, testes do projeto e verificações de segurança com Firebase Emulator antes de publicar no GitHub Pages.

A camada temporária de tema natalino foi removida da publicação. O retorno ao visual anterior preserva as alterações funcionais existentes no pacote, incluindo a lista única de pedidos prontos e as melhorias de pedidos M.Livre.

## Cuidados

- Não alterar credenciais, regras do Firebase nem dados de pedidos nesta mudança visual.
- A publicação não faz alterações nos dados de produção.
- Compilação e testes automatizados não substituem teste funcional autenticado com pedidos reais.
