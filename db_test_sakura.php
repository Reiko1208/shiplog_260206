<?php
declare(strict_types=1);
ini_set('display_errors','1');
error_reporting(E_ALL);

require_once __DIR__ . '/db.php';

echo "DB CONNECT OK<br>\n";

$stmt = $pdo->query("SELECT DATABASE() AS dbname, NOW() AS nowtime");
$row = $stmt->fetch(PDO::FETCH_ASSOC);

echo "DATABASE()=" . htmlspecialchars((string)$row['dbname'], ENT_QUOTES,'UTF-8') . "<br>\n";
echo "NOW()=" . htmlspecialchars((string)$row['nowtime'], ENT_QUOTES,'UTF-8') . "<br>\n";


echo "<hr>tables:<br>";
$tables = $pdo->query("SHOW TABLES")->fetchAll(PDO::FETCH_NUM);
foreach ($tables as $t) {
  echo htmlspecialchars($t[0], ENT_QUOTES,'UTF-8') . "<br>";
}