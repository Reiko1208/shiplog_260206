<?php
session_start();

if (!empty($_SESSION['login'])) {
  $to = $_SESSION['redirect_to'] ?? 'index.php';
  header('Location: ' . $to);
  exit();
}

$error = !empty($_GET['error']);
?>
<!DOCTYPE html>
<html lang="ja">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>ログイン | ShipLog</title>
  <style>
    :root{
      --bg1:#0b1220;
      --bg2:#0b2a3a;
      --card: rgba(255,255,255,.10);
      --card2: rgba(255,255,255,.06);
      --border: rgba(255,255,255,.20);
      --text: rgba(255,255,255,.92);
      --muted: rgba(255,255,255,.70);
      --danger: #ff5a6b;
      --accent: #38bdf8;
      --shadow: 0 18px 60px rgba(0,0,0,.35);
      --radius: 18px;
    }
    *{ box-sizing:border-box; }
    body{
      margin:0;
      min-height:100vh;
      font-family: system-ui, -apple-system, "Hiragino Sans", "Noto Sans JP", "Segoe UI", sans-serif;
      color: var(--text);

      /* 背景：画像がない場合でも雰囲気が出るようにグラデ */
      background:
        radial-gradient(1100px 700px at 15% 10%, rgba(56,189,248,.35), transparent 60%),
        radial-gradient(900px 600px at 85% 30%, rgba(16,185,129,.20), transparent 55%),
        linear-gradient(160deg, var(--bg1), var(--bg2));
      display:flex;
      align-items:center;
      justify-content:center;
      padding: 28px 16px;
    }
    .wrap{
      width:min(420px, 100%);
    }
    .brand{
      display:flex;
      align-items:center;
      gap:10px;
      margin-bottom:14px;
    }
    .logo{
      width:40px; height:40px;
      border-radius: 14px;
      background: linear-gradient(135deg, rgba(56,189,248,.95), rgba(16,185,129,.75));
      box-shadow: 0 10px 30px rgba(56,189,248,.25);
      display:grid;
      place-items:center;
      font-weight:800;
      color:#061018;
    }
    .brand h1{
      font-size:20px;
      margin:0;
      letter-spacing:.2px;
    }
    .brand p{
      margin:2px 0 0;
      font-size:12px;
      color: var(--muted);
    }

    .card{
      background: linear-gradient(180deg, var(--card), var(--card2));
      border: 1px solid var(--border);
      border-radius: var(--radius);
      box-shadow: var(--shadow);
      backdrop-filter: blur(10px);
      padding: 18px;
    }
    .title{
      font-size:16px;
      margin: 0 0 14px;
      color: var(--text);
    }
    .alert{
      display:flex;
      gap:10px;
      align-items:flex-start;
      border: 1px solid rgba(255,90,107,.45);
      background: rgba(255,90,107,.12);
      padding: 10px 12px;
      border-radius: 12px;
      margin-bottom: 12px;
      color: rgba(255,255,255,.92);
      font-size: 13px;
      line-height:1.45;
    }
    .field{
      display:flex;
      flex-direction:column;
      gap:8px;
      margin-bottom: 12px;
    }
    label{
      font-size:12px;
      color: var(--muted);
    }
    input{
      width:100%;
      padding: 12px 12px;
      border-radius: 12px;
      border: 1px solid rgba(255,255,255,.22);
      background: rgba(255,255,255,.10);
      color: var(--text);
      outline: none;
    }
    input::placeholder{ color: rgba(255,255,255,.55); }
    input:focus{
      border-color: rgba(56,189,248,.65);
      box-shadow: 0 0 0 4px rgba(56,189,248,.15);
    }
    .row{
      display:flex;
      align-items:center;
      justify-content:space-between;
      margin: 10px 0 14px;
      color: var(--muted);
      font-size:12px;
    }
    .btn{
      width:100%;
      border:none;
      cursor:pointer;
      padding: 12px 14px;
      border-radius: 14px;
      color: #071018;
      font-weight: 800;
      letter-spacing:.2px;
      background: linear-gradient(135deg, rgba(56,189,248,1), rgba(16,185,129,1));
      box-shadow: 0 12px 35px rgba(56,189,248,.18);
      transition: transform .04s ease, filter .15s ease;
    }
    .btn:active{ transform: translateY(1px); }
    .btn:hover{ filter: brightness(1.03); }
    .footer{
      margin-top: 12px;
      font-size: 11px;
      color: rgba(255,255,255,.55);
      text-align:center;
    }
    .link{
      color: rgba(56,189,248,.95);
      text-decoration:none;
    }
    .link:hover{ text-decoration:underline; }
  </style>
</head>
<body>
  <div class="wrap">
    <div class="brand">
      <div class="logo">S</div>
      <div>
        <h1>ShipLog</h1>
        <p>口コミ閲覧にはログインが必要です</p>
      </div>
    </div>

    <div class="card">
      <h2 class="title">ログイン</h2>

      <?php if ($error): ?>
        <div class="alert">
          <div>⚠️</div>
          <div>IDまたはパスワードが違います。もう一度入力してください。</div>
        </div>
      <?php endif; ?>

      <form action="login_check.php" method="post" autocomplete="on">
        <div class="field">
          <label for="user_id">ID</label>
          <input id="user_id" name="user_id" type="text" placeholder="例：abcde" required autofocus>
        </div>

        <div class="field">
          <label for="password">パスワード</label>
          <input id="password" name="password" type="password" placeholder="••••" required>
        </div>

        <div class="row">
          <span>ログイン後、元の口コミページに戻ります</span>
          <a class="link" href="index.php">トップへ</a>
        </div>

        <button class="btn" type="submit">ログインする</button>
      </form>
    </div>

    <div class="footer">
      © ShipLog
    </div>
  </div>
</body>
</html>