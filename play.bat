@echo off
rem Starts a local web server and opens Game of Red Buttons in the browser.
rem The game reads JSON files, so a file:// URL does not work.
rem Close this window to stop the server.

setlocal EnableExtensions EnableDelayedExpansion
cd /d "%~dp0"

set "PORT=8000"
set "URL=http://localhost:%PORT%/"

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
        "C:\Program Files\Python313\python.exe"
        "C:\Program Files\Python312\python.exe"
        "C:\Program Files\Python311\python.exe"
        "C:\Program Files (x86)\Python312-32\python.exe"
        "%LOCALAPPDATA%\Programs\Python\Python313\python.exe"
        "%LOCALAPPDATA%\Programs\Python\Python312\python.exe"
        "%LOCALAPPDATA%\Programs\Python\Python311\python.exe"
    ) do (
        if not defined PY if exist %%P set "PY=%%P"
    )
)

if defined PY (
    echo Game of Red Buttons
    echo Server:  !PY! -m http.server %PORT%
    echo Address: %URL%
    echo Close this window to stop the server.
    echo.
    start "" /min cmd /c "timeout /t 2 /nobreak >nul && start %URL%"
    !PY! -m http.server %PORT%
    goto :end
)

rem No Python. Try Node.
where npx >nul 2>&1
if %ERRORLEVEL% EQU 0 (
    echo Game of Red Buttons
    echo Server:  npx serve
    echo Address: %URL%
    echo Close this window to stop the server.
    echo.
    start "" /min cmd /c "timeout /t 5 /nobreak >nul && start %URL%"
    call npx --yes serve -l %PORT% .
    goto :end
)

echo.
echo ERROR: No Python and no Node.js was found.
echo Install Python from https://www.python.org or Node.js from https://nodejs.org
echo Then start this file again.
echo.
pause

:end
endlocal
