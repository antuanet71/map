# Mapa de aula en acercate.pro/apps/map/

## Subirla (y cada vez que haya una versión nueva)

1. Descomprime `map.zip`. Sale una carpeta `map`.
2. Sube **el contenido** de esa carpeta a `apps/map/` en tu alojamiento. Se puede sobrescribir todo: tus datos (`datos/`) y tus contraseñas (`clave.php`) no vienen en el zip, así que no se pisan.
3. La primera vez, crea dos archivos de contraseña. Cada uno lleva una sola línea:
   - `apps/map/clave.php`, para las estadísticas;
   - `apps/map/opinion/clave.php`, para leer las opiniones.

   Pueden ser la misma contraseña. El formato es:
   ```php
   <?php return 'tu-contraseña-de-10-o-más-caracteres';
   ```

## Direcciones

| Qué | Dirección |
|---|---|
| La app (para los profes) | https://acercate.pro/apps/map/ |
| Tus estadísticas | https://acercate.pro/apps/map/estadisticas.php |
| Formulario de opinión | https://acercate.pro/apps/map/opinion/ |
| Leer las opiniones | https://acercate.pro/apps/map/opinion/ver.php |

Las páginas privadas piden contraseña. El usuario da igual.

## Qué se cuenta

Cada vez que se abre la app se suma 1 al contador del día. No se guardan IP, ni cookies, ni nada de quien entra, y no se usa ningún servicio externo. La app sigue sin poder conectarse a nada: el conteo lo hace el servidor al entregar la página.

Hay dos tipos de visita:
- **Desde la web:** alguien escribe la dirección o pulsa un enlace.
- **App instalada:** alguien abre la app instalada con conexión. Sin internet la app funciona igual, pero esa apertura no se cuenta.

No se distingue a las personas: si una profe entra cinco veces, cuenta cinco.
