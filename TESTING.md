# Тестирование

## Команды

```powershell
cargo test --workspace
cargo run -p kakicall-smoke
npm run tauri build -- --debug --no-bundle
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
- Ручная проверка микрофона, камеры, экрана и системного звука ещё не выполнена.

### Linux

- GitHub Actions run `50397810266` завершён успешно на `ubuntu-latest`.
- `cargo test --workspace` прошёл.
- `cargo run -p kakicall-smoke` вывел `kakicall smoke`.
- GitHub Actions run `50399197132` завершён успешно.
- Tauri desktop build прошёл на `ubuntu-latest`.
- Media probe UI добавлен в Tauri shell.
- GitHub Actions run `50403604926` завершён успешно.
- Media probe frontend и Tauri desktop build прошли на Windows и Linux.

## CI

`.github/workflows/ci.yml` запускает `cargo test --workspace`,
`cargo run -p kakicall-smoke` и Tauri desktop build на `ubuntu-latest`
и `windows-latest`.

GitHub Actions: https://github.com/vasick49-bot/kakicall/actions/runs/50397810266
Tauri CI: https://github.com/vasick49-bot/kakicall/actions/runs/50399197132
Media probe CI: https://github.com/vasick49-bot/kakicall/actions/runs/50403604926

