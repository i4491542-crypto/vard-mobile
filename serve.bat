@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo Vard (мобильная версия) — тест по локальной сети.
echo.
for /f "tokens=2 delims=:" %%a in ('ipconfig ^| findstr /c:"IPv4"') do set IP=%%a
set IP=%IP: =%
echo   С телефона (в той же Wi-Fi) открой:  http://%IP%:8812/
echo   На ПК:                                http://127.0.0.1:8812/
echo.
echo   (Это тест. Для иконки на телефоне нужно HTTPS-хостинг — см. README.)
echo   Закрыть это окно = остановить.
echo.
set PYTHONIOENCODING=utf-8
..\.venv\Scripts\python.exe -m http.server 8812
