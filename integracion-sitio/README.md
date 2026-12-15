# Conectar el sitio web (techworldgt.com) con el CRM

Cuando alguien llena el formulario de contacto del sitio, se crea un **prospecto** en el CRM con origen "Sitio web". El sistema lo asigna solo al vendedor con menos prospectos abiertos. El correo que ya envía el sitio (`contact.js`) **sigue funcionando igual**.

## 1. Probarlo en tu computadora

1. En `api/.env`, agrega la dirección de Live Server a `CORS_SITIOS`:
   ```
   CORS_SITIOS=http://127.0.0.1:5500,https://techworldgt.com,https://www.techworldgt.com
   ```
   Reinicia la API (Ctrl + C y `npm run start:dev`).
2. En VS Code, abre `integracion-sitio/prueba-formulario.html` y haz clic en **Go Live** (abajo a la derecha).
3. Elige un servicio, llena el formulario y envíalo.
4. En el CRM, ve a **Prospectos**: debe aparecer con la etiqueta naranja "Sitio web" y el servicio elegido.

## 2. Instalarlo en el sitio real (repositorio `techworld`)

> Hazlo cuando la API esté publicada en internet (incremento de cierre). Mientras la API solo corra en tu computadora, el sitio público no puede llegar a ella. No pasa nada: el correo sigue llegando como siempre.

1. Copia `crm-prospectos.js` a la raíz del repositorio `techworld` y cambia la primera línea por la dirección pública de la API:
   ```js
   const CRM_API_URL = 'https://tu-api.up.railway.app/api';
   ```
2. En `index.html`, agrega `data-servicio` a cada enlace **Solicitar info**, según el servicio de su tarjeta:

   | Tarjeta | Atributo |
   |---|---|
   | Centrales telefónicas | `data-servicio="CENTRALES"` |
   | Cableado estructurado | `data-servicio="CABLEADO"` |
   | Networking | `data-servicio="NETWORKING"` |
   | Soluciones WiFi | `data-servicio="WIFI"` |
   | Videovigilancia | `data-servicio="VIDEOVIGILANCIA"` |
   | Soporte y venta de equipo de cómputo | `data-servicio="COMPUTO"` |

   Ejemplo:
   ```html
   <a class="service-link" href="#contacto" data-servicio="WIFI">Solicitar info</a>
   ```
3. Al final de `index.html`, **después** de `contact.js`, agrega:
   ```html
   <script type="module" src="./crm-prospectos.js"></script>
   ```
4. En el `.env` de la API publicada, `CORS_SITIOS` debe incluir `https://techworldgt.com` y `https://www.techworldgt.com`.

## Seguridad del formulario público

- **Campo trampa (`company`):** el sitio ya lo tiene. Si un bot lo llena, la API responde "ok" pero no guarda nada.
- **Límite por IP:** máximo 5 envíos cada 15 minutos desde la misma dirección.
- **Validación:** nombre, correo y teléfono obligatorios; el servicio debe ser una línea válida.
- **CORS:** solo los sitios listados en `CORS_SITIOS` pueden enviar desde el navegador.
- No se usa una "clave" en el JavaScript, porque cualquiera puede verla desde el navegador y no protegería nada. Si llega spam, el siguiente paso es agregar un captcha (por ejemplo, Cloudflare Turnstile).
