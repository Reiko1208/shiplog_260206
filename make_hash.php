<?php
// 使い捨て：パスワードハッシュを生成するだけ
$password = '1234';
echo password_hash($password, PASSWORD_DEFAULT);