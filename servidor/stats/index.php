<?php
/* Panel privado de visitas de todas las apps (contraseña en clave.php, que no se sube a GitHub).
   Ejemplo de clave.php:  <?php return 'una-contraseña-larga';  */
declare(strict_types=1);
header('Content-Type: text/html; charset=utf-8');
header("Content-Security-Policy: default-src 'none'; style-src 'unsafe-inline'; script-src 'self'; img-src 'self'; manifest-src 'self'; worker-src 'self'; base-uri 'none'; frame-ancestors 'none'");
header('X-Robots-Tag: noindex');
header('Cache-Control: no-store');

$claveFile = __DIR__ . '/clave.php';
$CLAVE = is_file($claveFile) ? (string)(include $claveFile) : '';
if (strlen($CLAVE) < 10) { http_response_code(503); exit('Falta clave.php con una contraseña de 10 caracteres o más.'); }
if (!hash_equals($CLAVE, (string)($_SERVER['PHP_AUTH_PW'] ?? ''))) {
  sleep(1);
  header('WWW-Authenticate: Basic realm="Visitas acercate.pro", charset="UTF-8"');
  http_response_code(401); exit('Contraseña necesaria (el usuario da igual).');
}
$all = json_decode((string)@file_get_contents(__DIR__ . '/datos/visitas.json'), true) ?: [];
$h = fn($s) => htmlspecialchars((string)$s, ENT_QUOTES, 'UTF-8');
$NOMBRES = ['mapa-de-aula' => 'Mapa de aula', 'cesta' => 'Cesta', 'etymos' => 'Étymos', 'ritmo-caco' => 'Ritmo CACO'];   // nombres bonitos (opcional)
$nombre = fn($slug) => $NOMBRES[$slug] ?? mb_strtoupper(mb_substr(str_replace('-', ' ', $slug), 0, 1)) . mb_substr(str_replace('-', ' ', $slug), 1);
$COL = ['#7262e6', '#e0913a', '#2e9e83', '#d4547a', '#3d86d6', '#9a8b3a', '#8a5cc2', '#5b6b7a'];
$DAYS = 60;
$dias = []; for ($i = $DAYS - 1; $i >= 0; $i--) $dias[] = date('Y-m-d', strtotime("-$i day"));
$tot = function (array $d, int $n = 0) { $s = ['web' => 0, 'app' => 0]; $keys = $n ? array_map(fn($i) => date('Y-m-d', strtotime("-$i day")), range(0, $n - 1)) : array_keys($d); foreach ($keys as $k) { $s['web'] += $d[$k]['web'] ?? 0; $s['app'] += $d[$k]['app'] ?? 0; } return $s; };
// apps ordenadas por visitas de los últimos 30 días
$apps = array_keys($all);
usort($apps, fn($a, $b) => array_sum($tot($all[$b], 30)) <=> array_sum($tot($all[$a], 30)));
$color = []; foreach ($apps as $i => $a) $color[$a] = $COL[$i % count($COL)];
// gráfico conjunto apilado
$W = 760; $H = 200; $bw = $W / $DAYS;
$max = 1; foreach ($dias as $k) { $s = 0; foreach ($apps as $a) $s += ($all[$a][$k]['web'] ?? 0) + ($all[$a][$k]['app'] ?? 0); $max = max($max, $s); }
$bars = '';
foreach ($dias as $i => $k) {
  $x = round($i * $bw + 1, 1); $y = $H; $tip = [];
  foreach ($apps as $a) {
    $n = ($all[$a][$k]['web'] ?? 0) + ($all[$a][$k]['app'] ?? 0); if (!$n) continue;
    $hh = $n / $max * ($H - 10); $y -= $hh; $tip[] = $nombre($a) . ": $n";
    $bars .= "<rect x='$x' y='" . round($y, 1) . "' width='" . round($bw - 2, 1) . "' height='" . round($hh, 1) . "' fill='{$color[$a]}'><title>" . $h(date('j/n', strtotime($k)) . ' · ' . implode(' · ', $tip)) . "</title></rect>";
  }
  if (!$tip) $bars .= "<rect x='$x' y='" . ($H - 1) . "' width='" . round($bw - 2, 1) . "' height='1' fill='#e4dfd6'><title>" . $h(date('j/n', strtotime($k))) . ": 0</title></rect>";
}
// minigráfico de 30 días por app
$spark = function (array $d, string $c) {
  $v = []; for ($i = 29; $i >= 0; $i--) { $k = date('Y-m-d', strtotime("-$i day")); $v[] = ($d[$k]['web'] ?? 0) + ($d[$k]['app'] ?? 0); }
  $m = max(1, ...$v); $pts = []; foreach ($v as $i => $n) $pts[] = round($i * 200 / 29, 1) . ',' . round(38 - $n / $m * 34, 1);
  return "<svg viewBox='0 0 200 40' class='sp'><polyline points='" . implode(' ', $pts) . "' fill='none' stroke='$c' stroke-width='2' stroke-linejoin='round'/></svg>";
};
?><!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="theme-color" content="#f4f1ec"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-title" content="Visitas"><link rel="manifest" href="manifest.webmanifest"><link rel="icon" href="icons/favicon-32.png"><link rel="apple-touch-icon" href="icons/apple-touch-icon.png"><script src="reg.js" defer></script><title>Visitas · acercate.pro</title>
<style>
body{font:15px/1.5 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;background:#f4f1ec;color:#1f1d2b;margin:0;padding:32px}
.wrap{max-width:900px;margin:auto}h1{margin:0 0 4px}.sub{color:#7a7686;margin-bottom:22px}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:12px;margin-bottom:18px}
.app{background:#fff;border-radius:16px;padding:16px 18px;box-shadow:0 4px 16px rgba(40,30,20,.06);border-top:4px solid var(--c)}
.app h2{font-size:16px;margin:0 0 8px}
.nums{display:flex;gap:16px}.nums div{display:flex;flex-direction:column}.nums b{font-size:22px;line-height:1.1}.nums span{font-size:12px;color:#7a7686}
.inst{font-size:12px;color:#7a7686;margin-top:6px}
.sp{width:100%;height:40px;margin-top:8px;display:block}
.card{background:#fff;border-radius:16px;padding:18px 20px;box-shadow:0 4px 16px rgba(40,30,20,.06)}
.leg{display:flex;flex-wrap:wrap;gap:14px;font-size:13px;color:#7a7686;margin-bottom:8px}.leg i{display:inline-block;width:10px;height:10px;border-radius:3px;margin-right:6px}
.chart{width:100%;height:auto;display:block}
.ax{display:flex;justify-content:space-between;color:#7a7686;font-size:12px;margin-top:4px}
.note{color:#7a7686;font-size:13px;margin-top:16px}
@media (max-width:640px){
  body{padding:18px 14px calc(18px + env(safe-area-inset-bottom));font-size:14px}
  h1{font-size:24px}.sub{font-size:13px;margin-bottom:16px}
  .grid{grid-template-columns:1fr;gap:10px}
  .app{padding:14px 16px;display:grid;grid-template-columns:1fr 110px;grid-template-areas:"t t" "n s" "i i";column-gap:10px;align-items:center}
  .app h2{grid-area:t;margin-bottom:6px}.nums{grid-area:n;gap:14px}.nums b{font-size:20px}.inst{grid-area:i}
  .sp{grid-area:s;margin-top:0;height:34px}
  .card{padding:14px}.chart{height:150px}
  .leg{gap:8px 12px;font-size:12px}
}
</style></head><body><div class="wrap">
<h1>Visitas de mis apps</h1>
<div class="sub">Contadas en acercate.pro, sin IP, sin cookies y sin servicios externos.</div>
<?php if (!$apps): ?><p class="note">Todavía no hay visitas. Cuando alguien abra una app con el contador, aparecerá aquí.</p><?php endif; ?>
<div class="grid">
<?php foreach ($apps as $a): $s7 = $tot($all[$a], 7); $s30 = $tot($all[$a], 30); $st = $tot($all[$a]); ?>
  <div class="app" style="--c:<?= $color[$a] ?>"><h2><?= $h($nombre($a)) ?></h2>
    <div class="nums"><div><b><?= $s7['web'] + $s7['app'] ?></b><span>7 días</span></div><div><b><?= $s30['web'] + $s30['app'] ?></b><span>30 días</span></div><div><b><?= $st['web'] + $st['app'] ?></b><span>total</span></div></div>
    <?php if ($st['app']): ?><div class="inst"><?= $s30['app'] ?> aperturas de la app instalada en 30 días</div><?php endif; ?>
    <?= $spark($all[$a], $color[$a]) ?>
  </div>
<?php endforeach; ?>
</div>
<?php if ($apps): ?>
<div class="card">
  <div class="leg"><?php foreach ($apps as $a): ?><span><i style="background:<?= $color[$a] ?>"></i><?= $h($nombre($a)) ?></span><?php endforeach; ?></div>
  <svg class="chart" viewBox="0 0 <?= $W ?> <?= $H ?>" preserveAspectRatio="none" role="img" aria-label="Visitas de los últimos 60 días"><?= $bars ?></svg>
  <div class="ax"><span><?= $h(date('j/n', strtotime('-' . ($DAYS - 1) . ' day'))) ?></span><span>hoy</span></div>
</div>
<?php endif; ?>
<p class="note">Cada apertura suma 1: no se distingue a las personas. Las apps instaladas que se abren sin internet no se pueden contar.</p>
</div></body></html>
