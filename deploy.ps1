<#
.SYNOPSIS
  Sube cambios de codigo desde tu PC al VPS de 801toons.xyz sin borrar tus datos, imagenes ni claves (.env).
.EXAMPLE
  powershell -ExecutionPolicy Bypass -File .\deploy.ps1
#>

$ErrorActionPreference = "Stop"

$VPS_USER = "deploy"
$VPS_IP   = "78.40.117.84"
$SSH_KEY  = "$env:USERPROFILE\.ssh\id_ed25519"
$PROJECT  = $PSScriptRoot
$ARCHIVE  = Join-Path $env:TEMP "801toons-update.tar.gz"

Write-Host "1/4 Empaquetando cambios locales..." -ForegroundColor Cyan
tar -czf $ARCHIVE `
  --exclude="node_modules" `
  --exclude=".next" `
  --exclude=".git" `
  --exclude="backend/dist" `
  --exclude="backend/.env" `
  --exclude="frontend/.env.local" `
  -C $PROJECT .

Write-Host "2/4 Subiendo paquete al VPS ($VPS_IP)..." -ForegroundColor Cyan
scp -i $SSH_KEY -o BatchMode=yes $ARCHIVE "${VPS_USER}@${VPS_IP}:/tmp/801toons-update.tar.gz"
Remove-Item -Force $ARCHIVE -ErrorAction SilentlyContinue

Write-Host "3/4 Recompilando backend y frontend en el servidor..." -ForegroundColor Cyan
$remote = @'
set -e
tar -xzf /tmp/801toons-update.tar.gz -C /var/www/801toons
rm -f /tmp/801toons-update.tar.gz

cd /var/www/801toons/backend
npm install --include=dev
npm run build

cd /var/www/801toons/frontend
npm install
npm run build

pm2 restart all
sleep 2
curl -fsS http://127.0.0.1:3001/health
echo ""
echo "=== ACTUALIZACION COMPLETADA ==="
'@

$bytes = [System.Text.Encoding]::UTF8.GetBytes($remote)
$b64 = [Convert]::ToBase64String($bytes)
ssh -i $SSH_KEY -o BatchMode=yes "${VPS_USER}@${VPS_IP}" "echo $b64 | base64 -d | bash"

Write-Host "4/4 Listo! Tu web en https://801toons.xyz ya tiene los cambios." -ForegroundColor Green
