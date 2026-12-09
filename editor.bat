@echo off
rem Starts the editor server and opens the editors of Game of Red Buttons in the browser.
rem The editor server also serves the game. Close this window to stop the server.

setlocal EnableExtensions EnableDelayedExpansion
cd /d "%~dp0"

set "PORT=8000"
set "URL=http://127.0.0.1:%PORT%/editor.html"

rem Find a Python on the PATH. The Microsoft Store stub does not run.
set "PY="
for %%C in ("py -3" "python" "python3") do (
    if not defined PY (
        %%~C -c "import sys" >nul 2>&1 && set "PY=%%~C"
    )
)

rem No Python on the PATH. Look in the usual install folders.
if not defined PY (
    for %%P in (
        "C:\Program Files\Python314\python.exe"
        "C:\Program Files\Python313\python.exe"
        "C:\Program Files\Python312\python.exe"
        "C:\Program Files\Python311\python.exe"
        "%LOCALAPPDATA%\Programs\Python\Python314\python.exe"
        "%LOCALAPPDATA%\Programs\Python\Python313\python.exe"
        "%LOCALAPPDATA%\Programs\Python\Python312\python.exe"
        "%LOCALAPPDATA%\Programs\Python\Python311\python.exe"
    ) do (
        if not defined PY if exist %%P set "PY=%%P"
    )
)

if not defined PY (
    echo.
    echo ERROR: No Python was found. The editor server needs Python 3.
    echo Install Python from https://www.python.org and start this file again.
    echo.
    pause
    exit /b 1
)

echo Game of Red Buttons - editors
echo Server:  !PY! tools\editor_server.py --port %PORT%
echo Address: %URL%
echo Close this window to stop the server.
echo.
start "" /min cmd /c "timeout /t 2 /nobreak >nul && start %URL%"
!PY! tools\editor_server.py --port %PORT%
endlocal
