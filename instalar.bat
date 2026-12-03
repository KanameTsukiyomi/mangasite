@echo off
cd /d "%~dp0"
echo Instalando backend...
cd backend && call npm install && cd ..
echo Instalando frontend...
cd frontend && call npm install && cd ..
echo Listo. Revisa README.md para configurar .env y ejecutar.
