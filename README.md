# Controle de Pedidos — Arames Brasil

## Publicação oficial

O fluxo oficial de publicação está em `.github/workflows/publicar-visual-fabrica-mlivre-azul.yml`. Ele valida os pacotes e hashes, preserva o baseline, verifica as mudanças visuais e de tipos, executa lint, build, testes de release e verificações de segurança e fluxos nos emuladores antes do deploy.

## Arquivos de validação

Workflows e arquivos de teste do repositório foram mantidos durante esta revisão conservadora. Alguns são específicos de versões ou branches de teste antigas, mas sua remoção poderia reduzir cobertura de CI ou validações de comportamento. Somente remover arquivos após confirmar que não são necessários a nenhum fluxo funcional, CI ou recuperação.

## Histórico e segurança

A branch `backup/pre-limpeza-ampla-2026-12-14` preserva o estado anterior à revisão. Esta proposta não publica o app nem altera regras ou dados do Firebase.
