# Apps de acercate.pro: Mapa de aula y contador de visitas

El zip trae dos carpetas para subir dentro de `apps/`:

| Carpeta | Qué es | Dirección |
|---|---|---|
| `map/` | Mapa de aula, con su formulario de opinión | https://acercate.pro/apps/map/ |
| `stats/` | Contador común y panel de visitas de todas tus apps | https://acercate.pro/apps/stats/ |

## Subir

1. Sube `map/` y `stats/` a `apps/`. Puedes sobrescribir: los datos (`datos/`) y las contraseñas (`clave.php`) no vienen en el zip, así que no se pisan.
2. La primera vez, crea estos archivos de contraseña, de una sola línea cada uno:
   - `apps/stats/clave.php`, para el panel de visitas;
   - `apps/map/opinion/clave.php`, para leer las opiniones (si ya lo creaste, déjalo).

   El formato es:
   ```php
   <?php return 'tu-contraseña-de-10-o-más-caracteres';
   ```

## Panel de visitas

Abre **https://acercate.pro/apps/stats/**. Pide una contraseña: el usuario da igual y la contraseña es la de `apps/stats/clave.php`.

Verás una tarjeta por app, con las visitas de 7 días, 30 días y el total, y un gráfico conjunto de los últimos 60 días.

## Añadir el contador a tus otras apps

Elige una de las dos formas. En las dos, cambia `nombre-app` por un nombre corto, en minúsculas y con guiones, por ejemplo `mi-agenda`.

**A) Si la app es solo HTML.** Pega esta línea dentro del `<body>` de su página:
```html
<img src="/apps/stats/visita.php?app=nombre-app" alt="" width="1" height="1" style="position:absolute;opacity:0">
```
Si la app tiene una línea de seguridad *Content-Security-Policy* con `img-src`, esa línea tiene que permitir `'self'`.

**B) Si la app tiene `index.php`, o quieres que no la cuente el navegador sino el servidor.** Pon al principio del `index.php`:
```php
<?php require $_SERVER['DOCUMENT_ROOT'] . '/apps/stats/contador.php'; contar('nombre-app'); ?>
```

## Qué se guarda

En `stats/datos/visitas.json` solo se guarda un número por app y por día. No se guardan IP, ni cookies, ni nada de quien entra, y no se cuentan los robots.

Mapa de aula separa dos tipos de visita:
- **Desde la web:** alguien abre la dirección en el navegador.
- **App instalada:** alguien abre la app instalada con conexión. Sin internet funciona igual, pero no se cuenta.
