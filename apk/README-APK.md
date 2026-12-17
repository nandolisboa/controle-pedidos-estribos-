# APK — Controle de Pedidos (Arames Brasil)

APK simples (WebView) com o mesmo app web do repositório, compilado do pacote oficial
`controle-pedidos-fabrica-ordem-candidato.zip` (hash conferido no workflow).

- Package: `br.com.aramesbrasil.pedidos`
- Nome no celular: **Controle de Pedidos**
- Ícone: logo oficial da Arames Brasil
- Login e dados: os mesmos do site (Firebase `lancamento-952ad`) — nada é copiado para outro banco.
- Build: GitHub Actions `Gerar APK` → artefato `controle-pedidos-arames-brasil-apk-debug` (APK debug, instala direto no Android).

Para gerar um APK novo, rode o workflow (Actions → Gerar APK → Run workflow) na branch `apk/controle-pedidos` ou faça push.
