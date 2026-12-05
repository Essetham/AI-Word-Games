@echo off
powershell -NoProfile -STA -ExecutionPolicy Bypass -File "%~dp0shared\tools\bundle-gui.ps1" %*
exit /b %ERRORLEVEL%
