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

- GitHub Actions run `50397643267` завершён успешно на `ubuntu-latest`.
- `cargo test --workspace` прошёл.
- `cargo run -p kakicall-smoke` вывел `kakicall smoke`.

## CI

`.github/workflows/ci.yml` запускает `cargo test --workspace` и
`cargo run -p kakicall-smoke` на `ubuntu-latest` и `windows-latest`.

GitHub Actions: https://github.com/vasick49-bot/kakicall/actions/runs/50397643267

