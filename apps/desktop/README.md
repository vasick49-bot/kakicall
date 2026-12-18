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
