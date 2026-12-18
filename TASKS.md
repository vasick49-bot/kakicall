# Текущие задачи

## Активная задача

### Минимальный Rust workspace

Цель: проверить, что Rust workspace собирается, тестируется и запускается.

Файлы:

- `Cargo.toml`
- `rust-toolchain.toml`
- `crates/smoke/Cargo.toml`
- `crates/smoke/src/lib.rs`
- `crates/smoke/src/main.rs`

Критерий готовности:

- [x] `cargo test --workspace` завершается успешно.
- [x] `cargo run -p kakicall-smoke` выводит `kakicall smoke`.
- [x] Windows-проверка зафиксирована в `TESTING.md`.
- [x] Linux-проверка добавлена в CI.
- [x] Реальный Linux-run выполнен.

## Следующая задача

После проверки workspace добавить минимальный Tauri 2 shell и проверить сборку Windows/Linux.

