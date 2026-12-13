<?php
/* Contador común de visitas de las apps de acercate.pro
   Uso desde el index.php de cualquier app:
     require $_SERVER['DOCUMENT_ROOT'] . '/apps/stats/contador.php';
     contar('mapa-de-aula');              // visita desde la web
     contar('mapa-de-aula', 'app');       // apertura de la app instalada
   Solo suma 1 al día y a la app: no guarda IP, ni cookies, ni nada de quien entra. */
declare(strict_types=1);

function contar_es_robot(): bool {
  $ua = (string)($_SERVER['HTTP_USER_AGENT'] ?? '');
  return $ua === '' || (bool)preg_match('/bot|crawl|spider|slurp|preview|fetch|curl|wget|python|monitor|lighthouse|headless/i', $ua);
}

function contar(string $app, string $tipo = 'web'): void {
  if (contar_es_robot()) return;
  $app = substr(preg_replace('/[^a-z0-9\-]/', '', strtolower($app)) ?? '', 0, 40);
  $tipo = $tipo === 'app' ? 'app' : 'web';
  if ($app === '') return;
  $dir = __DIR__ . '/datos';
  if (!is_dir($dir)) @mkdir($dir, 0750, true);
  if (!is_file($dir . '/.htaccess')) @file_put_contents($dir . '/.htaccess', "Require all denied\nDeny from all\n");
  $f = @fopen($dir . '/visitas.json', 'c+');
  if (!$f) return;
  if (flock($f, LOCK_EX)) {
    $d = json_decode(stream_get_contents($f) ?: '{}', true) ?: [];
    $hoy = date('Y-m-d');
    $d[$app][$hoy][$tipo] = ($d[$app][$hoy][$tipo] ?? 0) + 1;
    ftruncate($f, 0); rewind($f); fwrite($f, json_encode($d));
    fflush($f); flock($f, LOCK_UN);
  }
  fclose($f);
}
