<?php
/* Contador por imagen, para apps que son solo HTML (sin PHP).
   En el HTML de la app:  <img src="/apps/stats/visita.php?app=nombre-de-la-app" alt="" width="1" height="1" style="position:absolute;opacity:0">
   Devuelve un GIF transparente de 1×1. No guarda IP ni cookies. */
declare(strict_types=1);
require __DIR__ . '/contador.php';
$app = (string)($_GET['app'] ?? '');
if (strlen($app) <= 40) contar($app, isset($_GET['instalada']) ? 'app' : 'web');
header('Content-Type: image/gif');
header('Cache-Control: no-store');
header('Referrer-Policy: no-referrer');
echo base64_decode('R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7');
