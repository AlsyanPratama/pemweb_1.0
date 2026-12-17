<?php
session_start();
require 'koneksi.php';

// Ambil data yang dikirim fetch()
$data  = json_decode(file_get_contents('php://input'), true);
$email = strtolower(trim($data['email'] ?? ''));

// Cari user berdasarkan email
$cari = $pdo->prepare('SELECT * FROM users WHERE email = ?');
$cari->execute([$email]);
$user = $cari->fetch();

// Cocokkan password dengan hash di database
if (!$user || !password_verify($data['password'] ?? '', $user['password_hash'])) {
    http_response_code(401);
    exit('Email atau password salah');
}

// Simpan status login di session
session_regenerate_id(true);
$_SESSION['user_id'] = $user['id'];
echo json_encode(['nama' => $user['nama']]);