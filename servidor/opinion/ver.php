<?php
/* Mapa de aula · lectura privada de las opiniones.
   La contraseña está en clave.php (no se sube a GitHub). Ejemplo de clave.php:
     <?php return 'pon-aquí-una-contraseña-larga';  */
declare(strict_types=1);
header('Content-Type: text/html; charset=utf-8');
header("Content-Security-Policy: default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; frame-ancestors 'none'");
header('X-Robots-Tag: noindex');
header('Cache-Control: no-store');

$claveFile = __DIR__ . '/clave.php';
$CLAVE = is_file($claveFile) ? (string)(include $claveFile) : '';
if (strlen($CLAVE) < 10) { http_response_code(503); exit('Falta clave.php con una contraseña de 10 caracteres o más.'); }
$pass = (string)($_SERVER['PHP_AUTH_PW'] ?? '');
if (!hash_equals($CLAVE, $pass)) {
  sleep(1);
  header('WWW-Authenticate: Basic realm="Opiniones Mapa de aula", charset="UTF-8"');
  http_response_code(401); exit('Contraseña necesaria (el usuario da igual).');
}
$FILE = __DIR__ . '/datos/opiniones.csv';
if (isset($_GET['csv'])) {
  header('Content-Type: text/csv; charset=utf-8');
  header('Content-Disposition: attachment; filename="opiniones-mapa-de-aula.csv"');
  if (is_file($FILE)) readfile($FILE);
  exit;
}
$rows = [];
if (is_file($FILE) && ($f = fopen($FILE, 'rb'))) { fgetcsv($f); while (($r = fgetcsv($f)) !== false) $rows[] = $r; fclose($f); }
$rows = array_reverse($rows);
$con = array_filter(array_map(fn($r) => (int)$r[1], $rows));
$media = $con ? round(array_sum($con) / count($con), 1) : 0;
$h = fn($s) => htmlspecialchars((string)$s, ENT_QUOTES, 'UTF-8');
?><!doctype html><html lang="es"><head><meta charset="utf-8"><title>Opiniones · Mapa de aula</title>
<style>
body{font:15px/1.5 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;background:#f4f1ec;color:#1f1d2b;margin:0;padding:32px}
.wrap{max-width:860px;margin:auto}h1{margin:0 0 4px}.sub{color:#7a7686;margin-bottom:20px}
a{color:#7262e6;font-weight:600}
.op{background:#fff;border-radius:16px;padding:16px 20px;margin-bottom:10px;box-shadow:0 4px 16px rgba(40,30,20,.06)}
.st{color:#e0a12b;font-size:18px;letter-spacing:2px}.d{color:#7a7686;font-size:13px;float:right}
.c{white-space:pre-wrap;margin-top:6px}.none{color:#7a7686;font-style:italic}
</style></head><body><div class="wrap">
<h1>Opiniones</h1>
<div class="sub"><?= count($rows) ?> opiniones<?= $media ? " · media {$media} ★" : '' ?> · <a href="?csv=1">Descargar CSV</a></div>
<?php foreach ($rows as $r): $s = (int)($r[1] ?? 0); ?>
  <div class="op"><span class="d"><?= $h($r[0] ?? '') ?><?= !empty($r[3]) ? ' · v' . $h($r[3]) : '' ?></span>
  <span class="st"><?= $s ? str_repeat('★', $s) . str_repeat('☆', 5 - $s) : '<span class="none">sin estrellas</span>' ?></span>
  <div class="c"><?= ($r[2] ?? '') !== '' ? $h(ltrim((string)$r[2], "'")) : '<span class="none">(sin comentario)</span>' ?></div></div>
<?php endforeach; ?>
<?php if (!$rows): ?><p class="none">Todavía no hay opiniones.</p><?php endif; ?>
</div></body></html>
