# Тестирование

## Команды

```powershell
cargo test --workspace
cargo run -p kakicall-smoke
```

## Результаты

### 2026-12-19 — Windows

- Rust toolchain установлен через rustup.
- Visual Studio 2022 Build Tools с VCTools установлены.
- `cargo fmt --all -- --check` завершён успешно.
- `cargo test --workspace` завершён успешно.
- `cargo run -p kakicall-smoke` вывел `kakicall smoke`.

### Linux

- Локальная проверка недоступна в текущей Windows-среде.
- Добавлен GitHub Actions workflow для проверки `ubuntu-latest`.
- Результат реального Linux-run ещё не получен.

## CI

`.github/workflows/ci.yml` запускает `cargo test --workspace` и
`cargo run -p kakicall-smoke` на `ubuntu-latest` и `windows-latest`.

