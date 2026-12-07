# Candidata isolada da refatoração

Esta branch parte da `main` em `3c496f8e071308387723ce558199fb5bbb4cbaba` e traz seletivamente a fonte candidata e seus testes da branch isolada no commit `3a590a922131ae22b34d1298acf8ba15a761a12f`, sem o histórico anterior. Não integra, publica nem modifica o ZIP ou a configuração do publicador oficial.

O workflow `validar-candidata.yml` valida o SHA-256 do ZIP da main, extrai-o para uma pasta temporária, aplica o App e os módulos candidatos por overlay e o ajuste visual azul existente. Verifica ordem da fábrica e executa testes sintéticos, lint, tipos, build e testes de regras no emulador Firestore demo. Não faz deploy e não conecta a Firebase de produção.

O workflow `e2e-functional-demo.yml` também testa, em um navegador com dados fictícios e Auth/Firestore emuladores: login de lançamento, fábrica e conferência; criação e conclusão de um pedido comum; lançamento e visualização de um pedido M.Livre; e negação, para conferência, de alteração de pedido M.Livre e leitura de pedido comum. O aplicativo temporário aponta para `demo-order-flow`, e o navegador bloqueia pedidos externos. O teste preserva regras e mapeamento de UID da candidata. Execução aprovada: 47805054031.

**Limites:** os cenários cobertos não abrangem todas as telas, ações, combinações de dados ou situações de concorrência e não garantem equivalência completa. Não houve teste no Firebase oficial.

**Revisão de integração:** a publicação oficial extrai o ZIP e aplica o visual azul; não incorpora automaticamente os arquivos de overlay desta branch. Antes de qualquer publicação futura, preparar e revisar separadamente um pacote ou publicador que inclua exatamente a candidata, verificar hashes e executar novamente os testes sobre os mesmos artefatos. Não integrar nem publicar sem autorização expressa.
