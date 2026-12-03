# 801toons (`https://801toons.xyz`)

Plataforma de lectura de BL manhwa, manga, manhua, webtoons y novelas web. Bilingüe (**EN** por defecto / **ES**), con sistema de monedas, pagos (Stripe, PayPal, Binance Pay) y panel de administración.

---

## Infraestructura en producción

- **Web pública y Admin:** `https://801toons.xyz`
- **Servidor (VPS):** AlexHost U1 (`78.40.117.84`), Ubuntu 24.04 LTS, Nginx + PM2 (`801toons-web` y `801toons-api`)
- **CDN / Protección:** Cloudflare (plan Free)
- **Dominio:** `801toons.xyz` en Spaceship
- **Base de datos e imágenes:** Supabase (PostgreSQL + Storage + Auth)
- **Carpeta en el servidor:** `/var/www/801toons`

---

## 1. Copias de seguridad automáticas (Backups)

El VPS tiene programada una copia de seguridad automática **todos los domingos a las 03:00 AM**.

- **Qué guarda:** toda la base de datos de Supabase (exportada en JSON), las configuraciones (`.env` y Nginx), el código y las imágenes locales de `/var/www/801toons`.
- **Dónde se guardan:** `/var/backups/801toons/`
- **Rotación automática:** conserva las **últimas 4 copias** (1 mes) y borra las más viejas automáticamente.

### Cómo descargar una copia de seguridad a tu PC
Abre **PowerShell** en tu Windows y ejecuta:
```powershell
scp -i "$env:USERPROFILE\.ssh\id_ed25519" deploy@78.40.117.84:/var/backups/801toons/801toons-backup-*.tar.gz "$env:USERPROFILE\Downloads\"
```
*(Eso descargará los respaldos directamente a tu carpeta **Descargas**).*

### Cómo restaurar una copia si algo sale mal
1. Entra al servidor por SSH:
   ```powershell
   ssh -i "$env:USERPROFILE\.ssh\id_ed25519" deploy@78.40.117.84
   ```
2. Descomprime el respaldo que quieras restaurar (cambia la fecha por la del archivo que elijas):
   ```bash
   mkdir -p /tmp/restore
   tar -xzf /var/backups/801toons/801toons-backup-FECHA.tar.gz -C /tmp/restore
   cp -r /tmp/restore/801toons/* /var/www/801toons/
   cd /var/www/801toons/backend && npm run build
   cd /var/www/801toons/frontend && npm run build
   pm2 restart all
   ```
   *(Las tablas de la base de datos quedan dentro de `/tmp/restore/db/*.json` por si necesitas reimportar algún registro en Supabase).*

---

## 2. Cómo actualizar la web en el futuro

Si haces cambios en el código de tu PC (`C:\Users\Yiyi\.gemini\antigravity\scratch\mangasite`), solo abre **PowerShell** en esa carpeta y ejecuta:

```powershell
powershell -ExecutionPolicy Bypass -File .\deploy.ps1
```

Este script:
1. Empaqueta los archivos nuevos de tu PC **sin tocar tus claves `.env` del servidor ni los datos de Supabase**.
2. Los sube al VPS, recompila backend y frontend.
3. Reinicia PM2 y comprueba que la API responda `ok`.

---

## 3. Vigilar el espacio libre del VPS

Para ver cuánto espacio libre queda en el VPS, ejecuta en PowerShell:
```powershell
ssh -i "$env:USERPROFILE\.ssh\id_ed25519" deploy@78.40.117.84 "df -h /"
```

- **Cuándo ampliar el plan del VPS:** tu plan actual tiene ~8.7 GB útiles (las imágenes de capítulos se guardan en Supabase, así que el VPS consume poco). Si ves que el porcentaje de uso (`Use%`) llega al **80% o queda menos de 1.5 GB libre**, conviene pasar al plan **U2 BG** (40 GB NVMe / 4 GB RAM).
- **Espacio de imágenes:** revisa también de vez en cuando tu uso de Storage en el panel de [Supabase](https://supabase.com/dashboard/project/ggkjkglxixyrqfckopea).

---

## 4. Si la web se cae (3 pasos básicos)

Abre **PowerShell** y conéctate al VPS (`ssh -i "$env:USERPROFILE\.ssh\id_ed25519" deploy@78.40.117.84`), luego ejecuta:

1. **Ver si la web y Nginx están encendidos:**
   ```bash
   pm2 status && sudo systemctl status nginx --no-pager
   ```
2. **Ver los últimos errores (por qué falló):**
   ```bash
   pm2 logs --lines 30 --nostream && sudo tail -n 20 /var/log/nginx/error.log
   ```
3. **Reiniciar todo para levantarlo:**
   ```bash
   pm2 restart all && sudo systemctl reload nginx
   ```

---

## 5. Renovaciones (qué pagar y cuándo)

| Qué renovar | Dónde | Frecuencia | Nota |
| :--- | :--- | :--- | :--- |
| **VPS (`78.40.117.84`)** | AlexHost | **Mensual / Trimestral** | Según el ciclo que elegiste al contratar |
| **Dominio `801toons.xyz`** | Spaceship | **Anual** (vence `Dec 1, 2027`) | ~\$13.77 USD/año |
| **Certificado SSL (HTTPS)** | Let's Encrypt (Certbot) | **Automático** | No tienes que hacer nada, se renueva solo |
| **Cloudflare + Supabase** | Cloudflare / Supabase | **Plan Gratis (\$0)** | Sin cobros mientras estés dentro del límite gratuito |

---

## 6. Resumen rápido de mantenimiento

- **Cada semana:**
  - *(Automático)* El servidor hace la copia de seguridad los domingos a las 3:00 AM.
  - Opcional: descarga el último backup a tu PC una vez cada 2–4 semanas.
- **Cada mes:**
  - Revisa que tu factura del **VPS en AlexHost** esté al día.
  - Revisa el espacio libre del VPS (`df -h /`) y de Supabase Storage.
- **Cada año:**
  - Verifica en **Spaceship** que **`801toons.xyz`** esté renovado antes del **1 de diciembre**.
