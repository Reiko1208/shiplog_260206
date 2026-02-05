<?php
session_start();
$_SESSION = [];
session_destroy();

// トップページへ
header('Location: index.php');
exit();
