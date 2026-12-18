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
