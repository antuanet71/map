<?php
/* Mapa de aula · entrega la app y cuenta la visita.
   Solo se suma 1 al contador del día: no se guarda IP, ni cookies, ni nada de quien entra.
   La app no hace ninguna petición: el conteo ocurre aquí, al servir la página. */
declare(strict_types=1);

$ua = (string)($_SERVER['HTTP_USER_AGENT'] ?? '');
$robot = $ua === '' || preg_match('/bot|crawl|spider|slurp|preview|fetch|curl|wget|python|monitor|lighthouse|headless/i', $ua);
$tipo = isset($_GET['sw']) ? '' : (isset($_GET['app']) ? 'app' : 'web');   // sw = el service worker guardando la copia: no cuenta

if (!$robot && $tipo !== '') {
  $dir = __DIR__ . '/datos';
  if (!is_dir($dir)) @mkdir($dir, 0750, true);
  if (!is_file($dir . '/.htaccess')) @file_put_contents($dir . '/.htaccess', "Require all denied\nDeny from all\n");
  $f = @fopen($dir . '/visitas.json', 'c+');
  if ($f && flock($f, LOCK_EX)) {
    $d = json_decode(stream_get_contents($f) ?: '{}', true) ?: [];
    $hoy = date('Y-m-d');
    $d[$hoy][$tipo] = ($d[$hoy][$tipo] ?? 0) + 1;
    ftruncate($f, 0); rewind($f); fwrite($f, json_encode($d));
    flock($f, LOCK_UN);
  }
  if ($f) fclose($f);
}

header('Content-Type: text/html; charset=utf-8');
header('Cache-Control: no-cache');
header('Referrer-Policy: no-referrer');
header('X-Content-Type-Options: nosniff');
readfile(__DIR__ . '/app.html');
