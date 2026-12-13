<?php
/* Mapa de aula · Tu opinión
   Guarda cada opinión en datos/opiniones.csv (fecha, estrellas, comentario, versión).
   No guarda IP, ni cookies, ni nada que identifique a quien escribe. */
declare(strict_types=1);
header('Content-Type: text/html; charset=utf-8');
header("Content-Security-Policy: default-src 'none'; style-src 'unsafe-inline'; img-src 'self' data:; form-action 'self'; base-uri 'none'; frame-ancestors 'none'");
header('Referrer-Policy: no-referrer');
header('X-Content-Type-Options: nosniff');

$DIR = __DIR__ . '/datos';
$FILE = $DIR . '/opiniones.csv';
$estado = '';   // '', 'ok', 'error'

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
  $s = (int)($_POST['s'] ?? 0);
  $c = trim((string)($_POST['c'] ?? ''));
  $trampa = (string)($_POST['web'] ?? '');            // campo oculto: solo lo rellenan los robots
  $t0 = (int)($_POST['t'] ?? 0);
  $c = mb_substr(preg_replace('/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/u', '', $c) ?? '', 0, 2000);
  $robot = $trampa !== '' || ($t0 > 0 && time() - $t0 < 3);
  if (!$robot && ($s >= 1 && $s <= 5 || $c !== '')) {
    if (!is_dir($DIR)) @mkdir($DIR, 0750, true);
    if (!is_file($DIR . '/.htaccess')) @file_put_contents($DIR . '/.htaccess', "Require all denied\nDeny from all\n");
    $nuevo = !is_file($FILE);
    $f = @fopen($FILE, 'ab');
    if ($f && flock($f, LOCK_EX)) {
      if ($nuevo) fputcsv($f, ['fecha', 'estrellas', 'comentario', 'version']);
      // evita fórmulas al abrir el CSV en una hoja de cálculo
      $safe = preg_match('/^[=+\-@]/', $c) ? "'" . $c : $c;
      fputcsv($f, [date('Y-m-d H:i'), $s ?: '', $safe, substr(preg_replace('/[^0-9a-z.\-]/i', '', (string)($_POST['v'] ?? '')), 0, 20)]);
      flock($f, LOCK_UN); fclose($f);
      $estado = 'ok';
    } else $estado = 'error';
  } else $estado = $robot ? 'ok' : 'vacio';
}
$v = substr(preg_replace('/[^0-9a-z.\-]/i', '', (string)($_GET['v'] ?? $_POST['v'] ?? '')), 0, 20);
?><!doctype html>
<html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex">
<title>Tu opinión · Mapa de aula</title>
<style>
:root{--accent:#7262e6;--ink:#1f1d2b;--muted:#7a7686;--line:#e9e4da;--bg:#f4f1ec}
*{box-sizing:border-box}
body{margin:0;min-height:100vh;display:grid;place-items:center;background:var(--bg);font:16px/1.5 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;color:var(--ink);padding:24px}
.card{background:#fff;border-radius:22px;box-shadow:0 20px 60px rgba(40,30,20,.12);padding:32px;width:100%;max-width:520px}
h1{font-size:24px;margin:0 0 6px}
p{color:var(--muted);margin:0 0 18px}
.stars{display:flex;gap:4px;margin:4px 0 18px;flex-direction:row-reverse;justify-content:flex-end}
.stars input{position:absolute;opacity:0;pointer-events:none}
.stars label{cursor:pointer;width:44px;height:44px;display:grid;place-items:center}
.stars svg{width:36px;height:36px;fill:none;stroke:#e0a12b;stroke-width:1.6;stroke-linejoin:round;transition:transform .12s}
.stars label:hover svg{transform:scale(1.12)}
.stars input:checked ~ label svg,.stars label:hover svg,.stars label:hover ~ label svg{fill:#f2b53a}
.stars input:focus-visible + label{outline:2px solid var(--accent);border-radius:10px}
label.f{display:block;font-weight:650;font-size:14px;margin-bottom:6px}
textarea{width:100%;min-height:120px;border:1.5px solid var(--line);border-radius:14px;padding:12px 14px;font:inherit;resize:vertical}
textarea:focus{outline:none;border-color:var(--accent)}
.row{display:flex;gap:10px;align-items:center;margin-top:18px}
button{border:0;border-radius:999px;padding:11px 22px;font-family:inherit;font-weight:600;font-size:15px;line-height:1;cursor:pointer;background:var(--accent);color:#fff}
.note{font-size:13px;color:var(--muted);margin-top:16px}
.ok{font-size:48px;line-height:1;margin-bottom:8px}
.web{position:absolute;left:-9999px}
.err{color:#b4472f;font-size:14px;margin-top:10px}
</style></head><body><main class="card">
<?php if ($estado === 'ok'): ?>
  <div class="ok">🙌</div><h1>¡Gracias!</h1><p>Tu opinión me ayuda a mejorar Mapa de aula. Ya puedes cerrar esta pestaña.</p>
<?php else: ?>
  <h1>Tu opinión</h1>
  <p>Cuéntame qué te ha parecido Mapa de aula o qué mejorarías. No escribas tu nombre, datos personales ni nombres de alumnos.</p>
  <form method="post" action="">
    <div class="stars" role="radiogroup" aria-label="Valoración">
      <?php for ($i = 5; $i >= 1; $i--): ?>
        <input type="radio" name="s" value="<?= $i ?>" id="s<?= $i ?>"><label for="s<?= $i ?>" title="<?= $i ?> de 5"><svg viewBox="0 0 24 24"><path d="M12 3.2l2.7 5.6 6.1.8-4.5 4.2 1.1 6.1L12 17l-5.4 2.9 1.1-6.1-4.5-4.2 6.1-.8z"/></svg></label>
      <?php endfor; ?>
    </div>
    <label class="f" for="c">Comentario (opcional)</label>
    <textarea id="c" name="c" maxlength="2000"></textarea>
    <input class="web" type="text" name="web" tabindex="-1" autocomplete="off" aria-hidden="true">
    <input type="hidden" name="t" value="<?= time() ?>"><input type="hidden" name="v" value="<?= htmlspecialchars($v) ?>">
    <?php if ($estado === 'vacio'): ?><div class="err">Pon unas estrellas o escribe algo 🙂</div><?php endif; ?>
    <?php if ($estado === 'error'): ?><div class="err">No se ha podido guardar. Inténtalo más tarde.</div><?php endif; ?>
    <div class="row"><button type="submit">Enviar</button></div>
  </form>
  <div class="note">🔒 Solo se guarda lo que escribes aquí, sin tu nombre ni tu dirección IP. Los datos de tu clase siguen solo en tu ordenador.</div>
<?php endif; ?>
</main></body></html>
