# kakicall desktop technical shell

Minimal Tauri 2 application used to verify desktop build and media APIs on
Windows and Linux.

## Commands

```powershell
npm install
npm run build
npm run tauri build -- --debug --no-bundle
```

## Media probe

The main window exposes buttons for microphone, camera, screen capture and
system audio. Each probe reports track state and errors. Stop the active
stream before starting another probe.

## WebRTC loopback

The main window also creates two local `RTCPeerConnection` instances:

- `WebRTC микрофон` sends the microphone stream through ICE.
- `WebRTC экран + системный звук` sends display capture through ICE.
- `Включить удалённый звук` enables remote audio playback.

This is an offline loopback experiment. It does not use signaling or a
Rendezvous Server and does not prove connectivity between two computers.

## WebRTC between two computers

The manual signaling section uses SDP copy/paste:

1. Computer A clicks `Offer: микрофон` or `Offer: экран`.
2. Computer A copies `Offer SDP` and sends it to computer B.
3. Computer B pastes the offer and clicks `Accept offer → answer`.
4. Computer B copies `Answer SDP` and sends it to computer A.
5. Computer A pastes the answer and clicks `Apply answer`.
6. Both computers click `Включить удалённый звук` for audio playback.

The offer and answer contain gathered ICE candidates. This experiment does
not use a signaling server or test reconnection.

## Diagnostic log

The bottom of the window contains a visible diagnostic log. It records script
loading, button clicks, media status, WebRTC status, window errors and
unhandled promise rejections. The same entries are written to the WebView
console.

## Save diagnostic log

Open the `Диагностика` page and click `Сохранить diagnostic log`.

- In development, the file is saved as `apps/desktop/kakicall-diagnostic.log`.
- In an installed app, the file is saved in the app-data directory.
- `Открыть сохранённый log` opens the saved file with the default editor.
