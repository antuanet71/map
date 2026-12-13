<?php
/* Mapa de aula · estadísticas privadas (contraseña en clave.php, que no se sube a GitHub).
   Ejemplo de clave.php:  <?php return 'una-contraseña-larga';  */
declare(strict_types=1);
header('Content-Type: text/html; charset=utf-8');
header("Content-Security-Policy: default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; frame-ancestors 'none'");
header('X-Robots-Tag: noindex');
header('Cache-Control: no-store');

$claveFile = __DIR__ . '/clave.php';
$CLAVE = is_file($claveFile) ? (string)(include $claveFile) : '';
if (strlen($CLAVE) < 10) { http_response_code(503); exit('Falta clave.php con una contraseña de 10 caracteres o más.'); }
if (!hash_equals($CLAVE, (string)($_SERVER['PHP_AUTH_PW'] ?? ''))) {
  sleep(1);
  header('WWW-Authenticate: Basic realm="Estadísticas Mapa de aula", charset="UTF-8"');
  http_response_code(401); exit('Contraseña necesaria (el usuario da igual).');
}
$d = json_decode((string)@file_get_contents(__DIR__ . '/datos/visitas.json'), true) ?: [];
ksort($d);
$h = fn($s) => htmlspecialchars((string)$s, ENT_QUOTES, 'UTF-8');
$tot = ['web' => 0, 'app' => 0];
foreach ($d as $v) { $tot['web'] += $v['web'] ?? 0; $tot['app'] += $v['app'] ?? 0; }
$sum = function (int $dias) use ($d) { $n = ['web' => 0, 'app' => 0]; for ($i = 0; $i < $dias; $i++) { $k = date('Y-m-d', strtotime("-$i day")); $n['web'] += $d[$k]['web'] ?? 0; $n['app'] += $d[$k]['app'] ?? 0; } return $n; };
$s7 = $sum(7); $s30 = $sum(30);
// gráfico de los últimos 60 días
$dias = []; for ($i = 59; $i >= 0; $i--) { $k = date('Y-m-d', strtotime("-$i day")); $dias[$k] = [$d[$k]['web'] ?? 0, $d[$k]['app'] ?? 0]; }
$max = max(1, ...array_map(fn($x) => $x[0] + $x[1], array_values($dias)));
$W = 760; $H = 200; $bw = $W / count($dias);
$bars = ''; $i = 0;
foreach ($dias as $k => [$w, $a]) {
  $x = round($i * $bw + 1, 1); $hw = $w / $max * ($H - 10); $ha = $a / $max * ($H - 10);
  $t = $h(date('j/n', strtotime($k)) . ": $w en la web · $a en la app");
  if ($w) $bars .= "<rect x='$x' y='" . round($H - $hw, 1) . "' width='" . round($bw - 2, 1) . "' height='" . round($hw, 1) . "' rx='2' fill='#b9b0f5'><title>$t</title></rect>";
  if ($a) $bars .= "<rect x='$x' y='" . round($H - $hw - $ha, 1) . "' width='" . round($bw - 2, 1) . "' height='" . round($ha, 1) . "' rx='2' fill='#7262e6'><title>$t</title></rect>";
  if (!$w && !$a) $bars .= "<rect x='$x' y='" . ($H - 1) . "' width='" . round($bw - 2, 1) . "' height='1' fill='#e4dfd6'><title>$t</title></rect>";
  $i++;
}
?><!doctype html><html lang="es"><head><meta charset="utf-8"><title>Estadísticas · Mapa de aula</title>
<style>
body{font:15px/1.5 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;background:#f4f1ec;color:#1f1d2b;margin:0;padding:32px}
.wrap{max-width:860px;margin:auto}h1{margin:0 0 4px}.sub{color:#7a7686;margin-bottom:22px}
.tiles{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin-bottom:18px}
.tile{background:#fff;border-radius:16px;padding:16px 18px;box-shadow:0 4px 16px rgba(40,30,20,.06)}
.tile b{font-size:28px;display:block}.tile span{color:#7a7686;font-size:13px}
.card{background:#fff;border-radius:16px;padding:18px 20px;box-shadow:0 4px 16px rgba(40,30,20,.06)}
.leg{display:flex;gap:16px;font-size:13px;color:#7a7686;margin-bottom:8px}.leg i{display:inline-block;width:10px;height:10px;border-radius:3px;margin-right:6px}
svg{width:100%;height:auto;display:block}
.ax{display:flex;justify-content:space-between;color:#7a7686;font-size:12px;margin-top:4px}
.note{color:#7a7686;font-size:13px;margin-top:16px}
</style></head><body><div class="wrap">
<h1>Mapa de aula</h1>
<div class="sub">Visitas contadas sin IP, sin cookies y sin servicios externos.</div>
<div class="tiles">
  <div class="tile"><b><?= $s7['web'] + $s7['app'] ?></b><span>últimos 7 días (<?= $s7['app'] ?> desde la app instalada)</span></div>
  <div class="tile"><b><?= $s30['web'] + $s30['app'] ?></b><span>últimos 30 días (<?= $s30['app'] ?> desde la app instalada)</span></div>
  <div class="tile"><b><?= $tot['web'] + $tot['app'] ?></b><span>en total (<?= $tot['app'] ?> desde la app instalada)</span></div>
</div>
<div class="card">
  <div class="leg"><span><i style="background:#b9b0f5"></i>Entradas desde la web</span><span><i style="background:#7262e6"></i>Aperturas de la app instalada</span></div>
  <svg viewBox="0 0 <?= $W ?> <?= $H ?>" role="img" aria-label="Visitas de los últimos 60 días"><?= $bars ?></svg>
  <div class="ax"><span><?= $h(date('j/n', strtotime('-59 day'))) ?></span><span>hoy</span></div>
</div>
<p class="note">«Desde la web» son las veces que alguien abre la dirección en el navegador. «App instalada» son las veces que se abre la app instalada con conexión; sin internet funciona igual, pero no se puede contar. No se distingue a las personas: una misma profe que entra cinco veces cuenta cinco.</p>
</div></body></html>
