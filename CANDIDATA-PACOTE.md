# Pacote candidato para revisão (não publicado)

Este ZIP contém o app extraído do pacote oficial baseline e integrado com o overlay seletivo da branch `candidata/refatoracao-limpa`. A entrada de origem foi `controle-pedidos-fabrica-ordem-v1.zip`, SHA-256 `0cb40fef3f08ea081c183ee6353e42fdf60a89aadc51ee6333a9df63aac1a711`.

Arquivo preparado: `controle-pedidos-fabrica-ordem-candidato.zip`. SHA-256 conferido por `CANDIDATA-PACOTE.sha256`. O workflow de validação extrai esse mesmo arquivo, aplica a transformação azul que o publicador oficial já usa e executa testes, tipos e build sem deploy. O workflow funcional também usa esse ZIP e aponta somente aos emuladores demo.

O nome do ZIP é diferente do artefato oficial para evitar substituição acidental. Não alteramos o ZIP oficial, a `main`, GitHub Pages nem o Firebase de produção. Esta preparação não autoriza merge ou publicação.

## Ensaio do publicador

O workflow independente `.github/workflows/ensaiar-publicador-candidato.yml` prepara o build a partir do ZIP candidato com hash `33c50bd2fa44f4f3b24456e7ff97b2f433fa25b4152cb1c47da7f3425db4d091`, confere o ZIP original e o hash do transformador azul, compara `firebase.ts` e `types.ts` com o pacote baseline, aplica o visual azul, confere a ordem da fábrica, verifica tipos e compila. Também testa as regras fornecidas no repositório em projeto Firestore demo. Não possui permissões para Pages nem passo de deploy; guarda o build apenas como artefato de revisão com checksums dos arquivos.

Validação: https://github.com/nandolisboa/controle-pedidos-estribos-/actions/runs/47807357666. Teste funcional desse mesmo ZIP em Auth/Firestore emuladores: https://github.com/nandolisboa/controle-pedidos-estribos-/actions/runs/47806345777. Os testes não cobrem todas as ações do sistema nem comprovam que as regras reais do Firebase sejam iguais às regras testadas no repositório.

## Limite e etapas para publicação

O publicador oficial permanece sem modificação e ainda extrai o ZIP antigo. Se houver autorização expressa para publicar, revisar novamente o estado da `main` e os hashes, integrar seletivamente o pacote e adaptar o publicador oficial para usar esse ZIP e sua verificação fixa, repetir verificações e testes no contexto final, antes de ativar a publicação no Pages. Não incluir o histórico completo da branch antiga e não alterar regras ou dados Firebase. As permissões e a etapa de deploy foram intencionalmente retiradas do ensaio: ainda será necessária sua revisão na integração oficial.
