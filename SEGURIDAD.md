# Revisión de seguridad

Revisión de *Mapa de aula* frente a los puntos de la guía «Seguridad en apps» (WebApps hechas con IA). Esa guía está pensada para apps con servidor (Google Apps Script + Sheets). Esta app **no tiene servidor**, así que varios riesgos desaparecen de raíz. Aun así, se ha revisado cada punto con su equivalente.

| Punto de la guía | En Mapa de aula | Estado |
|---|---|---|
| No enviar todos los datos al navegador y «ocultarlos» en el DOM | No hay servidor ni datos de otros usuarios: cada profe solo tiene en su navegador sus propias clases. | ✅ No aplica |
| No confiar en la identidad que manda el cliente | No hay cuentas, ni correos, ni identidades que suplantar. | ✅ No aplica |
| No dejar funciones de servidor invocables desde la consola (sufijo `_`) | No hay funciones remotas. Desde la consola (F12) solo se puede tocar lo que ya está en tu propio ordenador. | ✅ No aplica |
| Mínimo privilegio (`@OnlyCurrentDoc`) | CSP `default-src 'none'`, `connect-src 'none'`, `form-action 'none'`, sin *workers*, sin iframes. La carpeta de fotos se abre **solo en lectura** y solo la que eliges. No pide cámara, ubicación ni notificaciones. | ✅ |
| Ningún dato sale del equipo | La CSP bloquea cualquier conexión (fetch, XHR, WebSocket, beacons). Sin CDN, sin fuentes externas, sin analítica. Verificado en pruebas: 0 peticiones externas. | ✅ |
| Escapar los textos antes de insertarlos (XSS) | Todo nombre, clase, pista o texto leído del PDF o de los archivos se escapa con `esc()`. Además, la CSP solo permite el script propio (hash SHA-256): aunque se colara HTML, no se ejecutaría. Probado con nombres maliciosos (`<img onerror=…>`, `<b>`, comillas): 0 elementos inyectados. | ✅ |
| Validar valores que acaban en CSS (colores en hexadecimal) | El selector de color solo acepta `#RGB` / `#RRGGBB`. Los colores se aplican como variables CSS, que no permiten «salirse» de la regla. Probado con un valor malicioso: sin efecto. | ✅ |
| Minimizar metadatos | La «huella» para pedir otra plataforma no contiene fotos ni nombres (letras → A/a, números → 9). Comprobado contra una orla real: ningún nombre aparece. | ✅ |
| Archivos externos no confiables (PDF) | El lector de PDF es propio y no ejecuta nada. Añadidos límites ante PDFs malformados: 60 MB por archivo y 40 MB por flujo descomprimido («bomba» de compresión probada: se rechaza sin colgarse). | ✅ Corregido |
| Modo depuración | No existe. | ✅ |
| App instalable (service worker) | El service worker solo guarda en caché los archivos de la propia app para que funcione sin internet. No atiende ni hace peticiones a otros dominios y no envía nada. La CSP solo permite `worker-src 'self'` y `manifest-src 'self'`; las conexiones siguen bloqueadas (`connect-src 'none'`). | ✅ |

## Riesgos que quedan (y cómo reducirlos)
- **El ordenador es la caja fuerte.** Los datos están en el navegador de ese usuario del sistema. Quien use tu sesión del ordenador podría verlos: bloquea la sesión al levantarte.
- **Lo que tú exportas.** Las imágenes y PDF del mapa pueden llevar fotos y pistas si activas esas opciones. Compártelos solo por canales del centro.
- **Copia de la app.** Descárgala siempre del repositorio oficial. Al ser un único archivo con su CSP, cualquiera puede comprobar que no se conecta a nada.
