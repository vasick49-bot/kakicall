# Handoff

## Текущее состояние

Создан минимальный Rust workspace с smoke crate. Полноценные компоненты проекта ещё не реализованы.

## Что сделано

- Прочитаны `PROJECT_SPEC.md` и `MASTER_PROMPT.md`.
- Подтверждён план технического эксперимента.
- Создан Rust workspace.
- Создан минимальный smoke crate с unit-тестом.
- Созданы начальные документы архитектуры, решений, roadmap, задач, тестирования,
  известных проблем и handoff.

## Что работает

- Windows: `cargo test --workspace` проходит.
- Windows: `cargo run -p kakicall-smoke` выводит `kakicall smoke`.
- Windows: `cargo fmt --all -- --check` проходит.
- GitHub Actions workflow проверяет Windows и Linux.

## Что не работает

- Linux-проверка недоступна в текущей Windows-среде.
- Tauri 2 и media-функции ещё не проверены.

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

## Команды

```powershell
cargo test --workspace
cargo run -p kakicall-smoke
```

## Следующая задача

Получить реальный Linux-run через GitHub Actions. Затем добавить минимальный Tauri 2 shell.

## Открытая проблема

Текущая среда — Windows, поэтому реальный Linux-run выполнить локально нельзя.

