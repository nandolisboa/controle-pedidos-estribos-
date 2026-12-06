# Revisão técnica isolada do Controle de Pedidos

## Escopo desta etapa

Esta branch começa uma linha de refatoração em modo de revisão: amplia testes puros e cria uma validação de CI com instalação congelada, transformação visual, testes de interface, verificação de tipos e build. Ela **não** é uma refatoração integral e não altera o app distribuído, Firebase, suas regras ou dados. Nenhuma etapa do workflow publica artefatos ou faz deploy.

## Arquitetura observada na fonte entregue

A fonte usada pelo publicador fica no arquivo `controle-pedidos-fabrica-ordem-v1.zip`. Na versão revisada, `src/App.tsx` continua sendo o ponto de composição e estado da aplicação (cerca de 1.458 linhas antes desta etapa). A árvore já separa algumas responsabilidades em `src/components/` (formulário, cartões, fábrica, diálogos, impressão e aprovação), `src/utils.ts` (transformações e regras puras), `src/types.ts`, `src/firebase.ts`, `src/avisos.ts` e `src/cacheClientes.ts`.

A revisão não moveu componentes nem alterou responsabilidades ou fluxos. Essa separação exige análise de dependências entre estado, listeners Firebase, formulários e modais, além de comparação funcional antes/depois; fazê-la em blocos pequenos reduz o risco de uma mudança de tela ou de persistência acidental.

## Dependências: auditoria estática, sem remoções

A leitura dos imports e scripts do ZIP não encontrou referências diretas a `@google/genai`, `dotenv`, `express`, `@types/express` ou `motion` no código-fonte da aplicação. O resultado é somente uma lista de candidatos para revisão: não prova que sejam dispensáveis em plugins, tooling, etapas de publicação ou dependências transitivas. Esta branch não removeu nem atualizou dependências e preserva `package.json` e `bun.lock`.

Antes de remover qualquer pacote, uma etapa futura deve conferir também `vite.config.ts`, arquivos públicos, ferramentas de publicação, lockfile, importações indiretas e execução em instalação limpa; então comparar lint/build e a saída final.

## Segurança e validação

- A fonte empacotada é verificada com o SHA-256 já usado pelo publicador: `0cb40fef3f08ea081c183ee6353e42fdf60a89aadc51ee6333a9df63aac1a711`.
- `visual_fabrica_azul.py` é aplicado apenas à cópia temporária `app/` no job de CI. O arquivo ZIP original não é regravado e a cobertura de transformação visual existente continua obrigatória.
- `regras_pedidos.test.ts` e `formulario_fluxos.test.tsx` usam somente dados inventados e componentes isolados. Os testes adicionais cobrem normalização/busca, prioridade de status, identificação de telas, agrupamento de datas e escape HTML.
- O teste de segurança usa apenas o Firestore Emulator, com ID `demo-order-flow`, regras copiadas ao diretório temporário e dados de teste. Não há credenciais de Firebase no workflow.
- O workflow novo concede apenas `contents: read`; não contém etapas de artefato de Pages, `deploy-pages`, credenciais de serviço ou gravação em serviço real.

## Próximos passos recomendados para revisão posterior

1. Executar o workflow no GitHub e corrigir qualquer incompatibilidade detectada antes de alterar o app.
2. Mapear responsabilidades e dependências do estado em `App.tsx`; escolher um fluxo pequeno para extração, mantendo a API dos componentes.
3. Adicionar testes de caracterização para esse fluxo; comparar renderização, interações e build antes/depois.
4. Repetir em etapas pequenas, preservando os arquivos de entrada, hash e passos do publicador oficial até haver revisão explícita do fluxo de publicação.
5. Revisar e testar separadamente qualquer alteração de dependências.

Tipos, build e testes automatizados não substituem a validação manual dos fluxos autenticados; esta etapa não fez teste autenticado nem gravações reais.
