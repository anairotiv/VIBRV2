# Vibr Unificado

Projeto unificado a partir dos dois protótipos enviados:

- manteve a interface mobile navegável do projeto `Vibr.zip`;
- adicionou a lógica de playlists por emoção do projeto `vibr-emocoes-playlists`;
- adicionou áudio tocável de verdade no navegador usando Web Audio API, sem precisar baixar MP3;
- incluiu playlists para Foco, Motivação, Felicidade, Energia, Melancolia e Relaxar.

## Como testar

```bash
npm install
npm run dev
```

Depois abra o endereço mostrado no terminal, normalmente:

```bash
http://localhost:5173
```

## Fluxo principal

1. Clique em **Começar**.
2. Entre em **Como você está?** / seleção de humor.
3. Escolha uma emoção: Foco, Motivação, Felicidade, Energia, Melancolia ou Relaxar.
4. Clique em uma música ou em **Play**.
5. Na tela **Now Playing**, clique no botão de play no centro ou no controle inferior.

O navegador pode exigir o primeiro clique do usuário para liberar áudio. Isso é normal por regra de segurança dos navegadores.

## Arquivos principais alterados

- `src/app/data/music.ts`: músicas, emoções e playlists unificadas.
- `src/app/hooks/useRealAudio.ts`: motor de áudio tocável via Web Audio API.
- `src/app/screens/NowPlaying.tsx`: player integrado ao áudio real.
- `src/app/context/MusicContext.tsx`: controle de música atual, play/pause e BPM.
- `src/app/components/LiquidBackground.tsx`: cores dinâmicas por emoção.
