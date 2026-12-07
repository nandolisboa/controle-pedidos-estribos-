# Pacote candidato para revisão (não publicado)

Este ZIP contém o app extraído do pacote oficial baseline e integrado com o overlay seletivo da branch `candidata/refatoracao-limpa`. A entrada de origem foi `controle-pedidos-fabrica-ordem-v1.zip`, SHA-256 `0cb40fef3f08ea081c183ee6353e42fdf60a89aadc51ee6333a9df63aac1a711`.

Arquivo preparado: `controle-pedidos-fabrica-ordem-candidato.zip`. SHA-256 conferido por `CANDIDATA-PACOTE.sha256`. O workflow de validação extrai esse mesmo arquivo, aplica a transformação azul que o publicador oficial já usa e executa testes, tipos e build sem deploy. O workflow funcional também usa esse ZIP e aponta somente aos emuladores demo.

O nome do ZIP é diferente do artefato oficial para evitar substituição acidental. Não alteramos o ZIP oficial, a `main`, GitHub Pages nem o Firebase de produção. Esta preparação não autoriza merge ou publicação. Antes de publicar, ainda será necessária aprovação explícita e adaptação/revisão do workflow publicador para usar o artefato candidato, seguida de uma validação do pacote final e do hash no contexto de publicação.
