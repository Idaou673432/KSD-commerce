@echo off
echo ==========================================
echo   LANCEMENT DE KSD COMMERCER
echo ==========================================
echo.

IF NOT EXIST node_modules (
    echo Installation des composants (premiere fois)...
    call npm install
)

echo Demarrage de l'application...
echo Une fois lancee, ouvrez http://localhost:3000 dans votre navigateur.
echo.
call npm run dev
pause
