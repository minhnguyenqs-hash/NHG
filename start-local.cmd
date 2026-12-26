@echo off
setlocal
set "NODE_DIR=%LOCALAPPDATA%\bluemarq-node\node-v22.24.0-win-x64"
set "PATH=%NODE_DIR%;%PATH%"
cd /d "%~dp0"
echo Starting BLUEMARQ GROUP - NGAN HANG GIA XAY DUNG at http://localhost:3000 ...
start "" http://localhost:3000
call "%NODE_DIR%\npm.cmd" run dev
pause
