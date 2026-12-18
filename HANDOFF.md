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
- GitHub Actions workflow проверяет Windows и Linux.
- Linux-run `50397810266` завершён успешно.
- Tauri CI run `50399197132` завершён успешно.
- Media probe CI run `50403604926` завершён успешно.

## Что не работает

- Tauri 2 shell проверен на Windows и Linux; media-функции ещё не проверены.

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
```

## Следующая задача

Выполнить ручной media probe на Windows и Linux.

## Открытая проблема

Реальный Linux-run выполнен через GitHub Actions; локальная Linux-среда отсутствует.

