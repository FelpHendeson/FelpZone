# APK do Herói das Alagoas

O APK embrulha o jogo (a pasta `maguinho/`) com o Capacitor. Ele abre direto do ícone, sem internet, deitado e em tela cheia.
Os saves na nuvem chamam a API em `https://maguinho.vercel.app/api/save`.

- O GitHub Actions (`.github/workflows/maguinho-apk.yml`) gera o APK a cada mudança em `maguinho/` e publica na release `maguinho-apk` do repositório.
- Para gerar no notebook: Node 24, Java 21 e Android Studio; `npm install`, `npm run android`, depois `cd android && ./gradlew assembleDebug`.
- `android/` e `www/` não vão para o git: são gerados a cada build.
