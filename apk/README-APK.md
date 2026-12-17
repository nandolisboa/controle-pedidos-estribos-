# APK Online — Controle de Pedidos (Arames Brasil)

App WebView que abre o site publicado — **toda atualização da página aparece automaticamente**, sem gerar nem reinstalar APK novo.

- Site: https://nandolisboa.github.io/controle-pedidos-estribos-/
- Package: `br.com.aramesbrasil.pedidos` · Nome no celular: **Controle de Pedidos** · Ícone: logo oficial
- Login e dados: os mesmos do site (Firebase `lancamento-952ad`) — nada é copiado para outro banco.
- Precisa de internet (igual ao site). Sem internet, mostra o aviso de conexão do próprio app.
- Build: GitHub Actions `Gerar APK Online` na branch `apk/controle-pedidos` (workflow_dispatch ou push em `apk/**`).

Nota: o cache do WebView foi ajustado para revalidar o site a cada abertura; se uma mudança demorar a aparecer, fechar e reabrir o app resolve.
