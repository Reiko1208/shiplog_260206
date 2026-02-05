<?php
declare(strict_types=1);

// db.php（ローカル/さくら自動切替）
$host = $_SERVER['HTTP_HOST'] ?? '';
$is_local = ($host === 'localhost' || $host === '127.0.0.1');

if ($is_local) {
  // ===== ローカル（XAMPP） =====
  $db_name = 'shiplog_db';
  $db_host = '127.0.0.1';   // ← localhostより安全
  $db_user = 'root';
  $db_pass = '';
} else {
  // ===== さくら（本番） =====
  $db_name = 'knc1212_shiplog';                 // ←あなたのDB名
  $db_host = 'mysql80.knc1212.sakura.ne.jp';    // ←あなたのホスト名
  $db_user = 'knc1212_shiplog';                 // ←あなたのユーザー
  $db_pass = 'r29912991';            // ←あなたのパス
}

$dsn = "mysql:host={$db_host};port=3306;dbname={$db_name};charset=utf8mb4";

try {
  $pdo = new PDO($dsn, $db_user, $db_pass, [
    PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
    PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
    PDO::ATTR_EMULATE_PREPARES => false,
  ]);
} catch (PDOException $e) {
  exit('DB connection failed: ' . htmlspecialchars($e->getMessage(), ENT_QUOTES, 'UTF-8'));
}