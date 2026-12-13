# Formulario «Tu opinión» para acercate.pro

La app no envía nada. El botón «Tu opinión» solo abre esta página en otra pestaña del navegador.

## Instalación (una vez)

1. Sube la carpeta `opinion/` a tu alojamiento para que quede en
   **https://acercate.pro/apps/map/opinion/**. Si la pones en otra dirección, dímelo y cambio el enlace de la app.
2. Crea en esa misma carpeta un archivo `clave.php` con tu contraseña. Este archivo no se sube a GitHub.
   ```php
   <?php return 'una-contraseña-larga-que-solo-sepas-tú';
   ```
3. Abre la página y envía una opinión de prueba. La primera opinión crea la carpeta `datos/`, protegida con `.htaccess`.

El alojamiento tiene que tener PHP 7.4 o superior.

## Leer las opiniones

Abre **https://acercate.pro/apps/map/opinion/ver.php**. Pide una contraseña: el usuario da igual y la contraseña es la de `clave.php`. Ahí verás:

- las opiniones, de la más reciente a la más antigua;
- la media de estrellas;
- un botón para descargar todo en CSV.

## Qué se guarda

En `datos/opiniones.csv` se guarda la fecha, las estrellas, el comentario y la versión de la app. No se guardan la IP, las cookies ni ningún nombre.

Si tu servidor no usa Apache, comprueba que `datos/` no se pueda abrir desde el navegador.
