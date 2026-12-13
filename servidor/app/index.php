<?php
/* Mapa de aula · entrega la app y cuenta la visita con el contador común (apps/stats).
   Solo se suma 1 al contador del día: no se guarda IP, ni cookies, ni nada de quien entra.
   La app no hace ninguna petición: el conteo ocurre aquí, al servir la página. */
declare(strict_types=1);

$contador = dirname(__DIR__) . '/stats/contador.php';   // apps/map → apps/stats
if (!isset($_GET['sw']) && is_file($contador)) {          // sw = el service worker guardando su copia: no cuenta
  require $contador;
  contar('mapa-de-aula', isset($_GET['app']) ? 'app' : 'web');
}

header('Content-Type: text/html; charset=utf-8');
header('Cache-Control: no-cache');
header('Referrer-Policy: no-referrer');
header('X-Content-Type-Options: nosniff');
readfile(__DIR__ . '/app.html');
