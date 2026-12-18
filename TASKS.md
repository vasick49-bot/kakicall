# Текущие задачи

## Активная задача

### Media probe для Tauri 2

Цель: проверить доступ к микрофону, камере, экрану и системному звуку.

Файлы:

- `apps/desktop/`
- `Cargo.toml`
- `.github/workflows/ci.yml`

Критерий готовности:

- [x] Media probe UI создан.
- [x] Frontend build завершён успешно.
- [x] Tauri build завершён успешно.
- [ ] Ручной микрофон-тест выполнен.
- [ ] Ручной camera-тест выполнен.
- [ ] Ручной screen/system-audio-тест выполнен.
- [ ] Результаты Linux media probe зафиксированы.

## Следующая задача

Выполнить ручной media probe на Windows и Linux и зафиксировать ограничения.

