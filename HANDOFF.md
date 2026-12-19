# Handoff

## Текущее состояние

Создан минимальный Rust workspace с smoke crate и Tauri 2 desktop shell.
Полноценные компоненты проекта ещё не реализованы.

## Что сделано

- Прочитаны `PROJECT_SPEC.md` и `MASTER_PROMPT.md`.
- Подтверждён план технического эксперимента.
- Создан Rust workspace.
- Создан минимальный smoke crate с unit-тестом.
- Создан минимальный Tauri 2 desktop shell.
- Проверена сборка Tauri 2 на Windows.
- Проверен запуск Tauri desktop process на Windows.
- Добавлена Linux-сборка Tauri 2 в GitHub Actions.
- Добавлен media probe для микрофона, камеры, экрана и системного звука.
- Добавлен локальный WebRTC loopback probe для микрофона и screen capture.
- Добавлен manual SDP signaling для двухкомпьютерного WebRTC.
- Добавлен polished desktop UI и persistent diagnostic log.
- Собран и проверен Windows NSIS installer.
- Создан private GitHub release v0.1.0-tech.
- Созданы начальные документы архитектуры, решений, roadmap, задач, тестирования,
  известных проблем и handoff.

## Что работает

- Windows: `cargo test --workspace` проходит.
- Windows: `cargo run -p kakicall-smoke` выводит `kakicall smoke`.
- Windows: `cargo fmt --all -- --check` проходит.
- Windows: `npm run tauri build -- --debug --no-bundle` проходит.
- Windows: Tauri desktop process запускается.
- Windows: `npm run tauri dev` запускает Vite на `127.0.0.1:1420` и desktop process.
- Windows: media probe frontend и Tauri build проходят.
- Windows: WebRTC loopback frontend и Tauri build проходят.
- Windows: manual SDP signaling frontend и Tauri build проходят.
- Windows: manual SDP signaling ICE gathering fix собран.
- Windows: visible diagnostic log и исправленные manual listeners собраны.
- Windows: polished UI build и diagnostic log save test проходят.
- Windows: flattened SDP normalization собрана.
- Windows: diagnostic log save uses writable app-data path.
- SDP fix CI run `50498681789` завершён успешно на Windows и Linux.
- Windows: NSIS installer установлен и запущен.
- Polished UI CI run `50419524829` завершён успешно на Windows и Linux.
- Diagnostic log CI run `50417132319` завершён успешно на Windows и Linux.
- Two-computer signaling CI run `50411887805` завершён успешно на Windows и Linux.
- ICE gathering fix CI run `50415062282` завершён успешно на Windows и Linux.
- WebRTC loopback CI run `50408726008` завершён успешно на Windows и Linux.
- Windows: WebRTC microphone loopback подключён и передал remote track.
  В начале звук был отрывистым; после нескольких секунд стал стабильным,
  но качество остаётся низким.
- Windows: WebRTC screen/system-audio loopback передал 2 remote tracks.
  Видео работает; системный звук содержит отрывки и стуки.
- Windows: microphone capture получил live audio track.
- Windows: screen capture получил live video и System Audio loopback tracks.
- Windows: camera capture failed с `NotReadableError`, потому что физическая
  камера отсутствует, а OBS Virtual Camera недоступна для WebView.
- Windows: stop button завершает active probe.
- Windows: console не показал ошибок после запуска desktop process.
- GitHub Actions workflow проверяет Windows и Linux.
- Linux-run `50397810266` завершён успешно.
- Tauri CI run `50399197132` завершён успешно.
- Media probe CI run `50403604926` завершён успешно.

## Что не работает

- Tauri 2 shell проверен на Windows и Linux; Windows media probe частично работает.
- WebRTC loopback ручная проверка выполнена, но качество аудио низкое.
- Two-computer WebRTC signaling добавлен, но ручная проверка ещё не выполнена.
- WebView может не завершать ICE gathering; добавлен grace-period после
  последнего кандидата.
- Visible diagnostic log добавлен для отображения действий и ошибок.
- Diagnostic log в dev сохраняется в `apps/desktop/kakicall-diagnostic.log`.
- Linux hardware media probe ещё не выполнен.

## Изменённые файлы

- `Cargo.toml`
- `rust-toolchain.toml`
- `.gitignore`
- `crates/smoke/Cargo.toml`
- `crates/smoke/src/lib.rs`
- `crates/smoke/src/main.rs`
- `ARCHITECTURE.md`
- `DECISIONS.md`
- `ROADMAP.md`
- `TASKS.md`
- `TESTING.md`
- `KNOWN_ISSUES.md`
- `HANDOFF.md`
- `.github/workflows/ci.yml`
- `apps/desktop/`

## Команды

```powershell
cargo test --workspace
cargo run -p kakicall-smoke
npm run tauri build -- --debug --no-bundle
npm run tauri build -- --debug
```

## Следующая задача

Передать другу private installer release и проверить лог на втором компьютере.

## Открытая проблема

Реальный Linux build выполнен через GitHub Actions; локальная Linux-среда
для hardware media probe отсутствует.

Для скачивания private release другу нужен доступ к GitHub repository.

