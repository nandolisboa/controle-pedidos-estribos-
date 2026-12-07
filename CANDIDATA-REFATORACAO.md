# Candidata isolada da refatoração

Esta branch parte da `main` em `3c496f8e071308387723ce558199fb5bbb4cbaba` e traz seletivamente a fonte candidata e seus testes da branch isolada no commit `3a590a922131ae22b34d1298acf8ba15a761a12f`, sem o histórico anterior. Não integra, publica nem modifica o ZIP ou a configuração do publicador oficial.

O workflow `validar-candidata.yml` valida o SHA-256 do ZIP da main, extrai-o para uma pasta temporária, aplica o App e os módulos candidatos por overlay e o ajuste visual azul existente. Verifica ordem da fábrica e executa testes sintéticos, lint, tipos, build e testes de regras no emulador Firestore demo. Não faz deploy e não conecta a Firebase de produção.

**Pendente:** testes funcionais autenticados dos fluxos completos em ambiente seguro com dados fictícios. O CI não substitui tais testes. Para qualquer publicação futura é necessária revisão separada da integração no pacote/publicador, verificação do SHA e autorização expressa.
