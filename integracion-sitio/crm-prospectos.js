// =====================================================================
// CRM Techworld · Envío de prospectos desde el sitio web (RF-09)
//
// Qué hace:
//  1. Cuando alguien hace clic en "Solicitar info" de un servicio, recuerda cuál fue.
//  2. Cuando se envía el formulario #contactForm, manda una copia al CRM.
//     El envío de correo que ya existe (contact.js) sigue funcionando igual.
//
// Cómo se instala: ver integracion-sitio/README.md
// =====================================================================

// Dirección de la API del CRM. Cámbiala cuando la API esté publicada en internet.
const CRM_API_URL = 'http://localhost:3000/api';

const form = document.getElementById('contactForm');
let servicioElegido = '';

// 1) Los enlaces "Solicitar info" llevan data-servicio="CENTRALES", "WIFI", etc.
document.querySelectorAll('[data-servicio]').forEach((enlace) => {
  enlace.addEventListener('click', () => {
    servicioElegido = enlace.dataset.servicio;
    const mensaje = document.getElementById('mensaje');
    // Ayuda al visitante: deja escrito de qué servicio quiere información
    if (mensaje && !mensaje.value.trim()) {
      const nombre = enlace.closest('[data-nombre-servicio]')?.dataset.nombreServicio ?? enlace.dataset.servicio.toLowerCase();
      mensaje.value = `Quisiera información sobre ${nombre}.`;
    }
  });
});

// 2) Copia al CRM. Se registra en fase de captura para leer los datos
//    antes de que otros scripts (main.js) limpien el formulario.
form?.addEventListener(
  'submit',
  () => {
    const valor = (id) => document.getElementById(id)?.value.trim() ?? '';
    const datos = {
      nombre: valor('nombre'),
      correo: valor('correo'),
      telefono: valor('telefono'),
      mensaje: valor('mensaje'),
      company: valor('company'), // campo trampa para bots: debe ir vacío
      ...(servicioElegido && { servicio: servicioElegido }),
    };

    // Si faltan datos, el formulario ya muestra su propio error: no se envía nada
    if (!datos.nombre || !datos.correo || !datos.telefono) return;

    fetch(`${CRM_API_URL}/public/prospectos`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(datos),
      keepalive: true, // termina el envío aunque el visitante cambie de página
    })
      .then((r) => {
        if (!r.ok) console.warn('CRM: el prospecto no se registró (HTTP ' + r.status + ')');
      })
      .catch(() => console.warn('CRM: no se pudo conectar con la API'));

    servicioElegido = '';
  },
  true,
);
