# Текущие задачи

## Активная задача

### WebRTC signaling между двумя компьютерами

Цель: проверить передачу media stream через два Tauri-процесса на разных компьютерах.

Файлы:

- `apps/desktop/`
- `Cargo.toml`
- `.github/workflows/ci.yml`

Критерий готовности:

- [x] Manual offer/answer UI создан.
- [x] ICE-кандидаты встроены в SDP.
- [x] Frontend build завершён успешно.
- [x] Tauri build завершён успешно.
- [x] ICE gathering timeout fix собран.
- [x] Visible diagnostic log добавлен.
- [x] Manual offer/answer listeners исправлены.
- [x] Polished desktop UI создан.
- [x] Diagnostic log сохраняется в файл.
- [x] Windows NSIS installer собран и проверен.
- [x] GitHub private release создан.
- [x] Ручной microphone loopback-тест выполнен.
- [x] Ручной screen/system-audio loopback-тест выполнен.
- [ ] Ручной microphone two-computer-тест выполнен.
- [ ] Ручной screen/system-audio two-computer-тест выполнен.
- [ ] Результаты Linux WebRTC probe зафиксированы.

## Следующая задача

Провести двухкомпьютерный WebRTC-эксперимент и зафиксировать результат.

