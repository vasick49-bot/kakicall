# Тестирование

## Команды

```powershell
cargo test --workspace
cargo run -p kakicall-smoke
npm run tauri build -- --debug --no-bundle
npm run tauri build -- --debug
```

## Результаты

### 2026-12-19 — Windows

- Rust toolchain установлен через rustup.
- Visual Studio 2022 Build Tools с VCTools установлены.
- `cargo fmt --all -- --check` завершён успешно.
- `cargo test --workspace` завершён успешно.
- `cargo run -p kakicall-smoke` вывел `kakicall smoke`.
- `npm run tauri build -- --debug --no-bundle` завершён успешно.
- Desktop executable запустился и оставался активным в течение проверки.
- `npm run tauri dev` запустил Vite на `127.0.0.1:1420` и desktop process.
- Media probe frontend собран через `npm run build`.
- WebRTC loopback frontend собран через `npm run build`.
- Tauri desktop build с WebRTC loopback завершён успешно.
- Frontend build с manual SDP signaling завершён успешно.
- Tauri desktop build с manual SDP signaling завершён успешно.
- ICE gathering fix: frontend build и Tauri desktop build завершены успешно.
- Ручная проверка нового grace-period ещё не выполнена.
- Visible diagnostic log: frontend build и Tauri desktop build завершены успешно.
- GitHub Actions run `50417132319` завершён успешно.
- Visible diagnostic log build прошёл на Windows и Linux.
- Manual offer/answer listeners перенесены из nested callback.
- Ручная проверка diagnostic log ещё не выполнена.
- Polished UI: frontend build завершён успешно.
- `cargo test --workspace`: diagnostic log save test прошёл.
- Windows installer build: NSIS и MSI созданы.
- NSIS installer: silent install завершён, installed app запустился.
- Windows installer release:
  https://github.com/vasick49-bot/kakicall/releases/tag/v0.1.0-tech
- Flattened SDP normalization: frontend build завершён успешно.
- Diagnostic log save path: app-data path используется в debug и release.
- GitHub Actions run `50498681789` завершён успешно.
- SDP normalization и app-data log path прошли на Windows и Linux.
- GitHub Actions run `50419524829` завершён успешно.
- Polished UI и diagnostic log save test прошли на Windows и Linux.
- GitHub Actions run `50411887805` завершён успешно.
- Manual SDP signaling build прошёл на Windows и Linux.
- GitHub Actions run `50415062282` завершён успешно.
- ICE gathering fix build прошёл на Windows и Linux.
- GitHub Actions run `50408726008` завершён успешно.
- Tauri WebRTC loopback build прошёл на Windows и Linux.
- Микрофон: успешно получен live audio track.
- Микрофон: `По умолчанию - Микрофон (Realtek(R) Audio)`, device=`default`,
  `ready=live`, `muted=false`.
- Эхо микрофона не слышно: probe не воспроизводит captured audio, поэтому
  отсутствие эха не означает отказ микрофона.
- Камера: `camera failed`, `NotReadableError: Could not start video source`.
  Физическая камера отсутствует; доступно только OBS Virtual Camera, который
  текущий WebView не смог открыть.
- Демонстрация экрана: успешно получены live video и audio tracks.
- Системный звук: получен `audio: System Audio`, device=`loopback`,
  `ready=live`, `muted=false`.
- В probe системный звук не воспроизводится, поэтому слуховая проверка ещё не выполнена.
- Список устройств: перечислены audio input/output и OBS Virtual Camera.
- Остановка: active probe остановлен, статус `Stopped`.
- Консоль `npm run tauri dev`: ошибок после запуска desktop process нет.

### Linux

- GitHub Actions run `50397810266` завершён успешно на `ubuntu-latest`.
- `cargo test --workspace` прошёл.
- `cargo run -p kakicall-smoke` вывел `kakicall smoke`.
- GitHub Actions run `50399197132` завершён успешно.
- Tauri desktop build прошёл на `ubuntu-latest`.
- Media probe UI добавлен в Tauri shell.
- GitHub Actions run `50403604926` завершён успешно.
- Media probe frontend и Tauri desktop build прошли на Windows и Linux.
- Ручная проверка hardware на Linux ещё не выполнена.
- WebRTC microphone loopback: успешно подключён, remote track получен.
  В начале звук шёл отрывками; после нескольких секунд воспроизведение
  стало стабильным и разговор был возможен. Качество всё ещё низкое.
- WebRTC screen/system-audio loopback: успешно подключён, remote tracks=2.
  Видео демонстрации экрана работает. Системный звук воспроизводится
  с сильными артефактами: слышны лишь отрывки и стуки.
- Для обоих loopback-тестов статус был `WebRTC loopback connected`.
- Консоль `npm run tauri dev`: ошибок после запуска desktop process нет.
- Ручная проверка WebRTC loopback на Linux ещё не выполнена.
- Двухкомпьютерный WebRTC signaling ещё не проверен вручную.

## CI

`.github/workflows/ci.yml` запускает `cargo test --workspace`,
`cargo run -p kakicall-smoke` и Tauri desktop build на `ubuntu-latest`
и `windows-latest`.

GitHub Actions: https://github.com/vasick49-bot/kakicall/actions/runs/50397810266
Tauri CI: https://github.com/vasick49-bot/kakicall/actions/runs/50399197132
Media probe CI: https://github.com/vasick49-bot/kakicall/actions/runs/50403604926
WebRTC loopback CI: https://github.com/vasick49-bot/kakicall/actions/runs/50408726008
Two-computer signaling CI: https://github.com/vasick49-bot/kakicall/actions/runs/50411887805
ICE gathering fix CI: https://github.com/vasick49-bot/kakicall/actions/runs/50415062282
Diagnostic log CI: https://github.com/vasick49-bot/kakicall/actions/runs/50417132319

