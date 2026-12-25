@echo off
setlocal
cd /d "%~dp0"

if not exist "SUSPICION.exe" (
    echo [ERREUR] SUSPICION.exe est introuvable dans "%~dp0".
    pause
    exit /b 1
)

echo Lancement de SUSPICION : The AI Detective...
"SUSPICION.exe"
set "RC=%ERRORLEVEL%"

if not "%RC%"=="0" (
    echo.
    echo [ERREUR] SUSPICION.exe s'est ferme avec le code d'erreur %RC%.
    echo Verifiez la presence de libraylib.dll, glfw3.dll et du dossier assets\.
    pause
    exit /b %RC%
)

endlocal
