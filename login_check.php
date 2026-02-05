<?php
session_start();
require_once('db.php'); // 既存のDB接続を使う前提（shiplog_dbに繋がってること）

$user_id  = $_POST['user_id'] ?? '';
$password = $_POST['password'] ?? '';

if ($user_id === '' || $password === '') {
  header('Location: login.php?error=1');
  exit();
}

// usersから取得
$stmt = $pdo->prepare('SELECT * FROM users WHERE user_id = :user_id LIMIT 1');
$stmt->execute([':user_id' => $user_id]);
$user = $stmt->fetch(PDO::FETCH_ASSOC);

// 照合（ハッシュ）
if ($user && password_verify($password, $user['password_hash'])) {
  $_SESSION['login'] = true;
  $_SESSION['user_id'] = $user['user_id'];

  // 元のURLへ戻す（なければindexへ）
  $to = $_SESSION['redirect_to'] ?? 'index.php';
  unset($_SESSION['redirect_to']);
  header('Location: ' . $to);
  exit();
}

header('Location: login.php?error=1');
exit();