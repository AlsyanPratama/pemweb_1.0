<?php
require 'koneksi.php';

// Ambil data yang dikirim fetch()
$data     = json_decode(file_get_contents('php://input'), true);
$nama     = trim($data['nama'] ?? '');
$email    = strtolower(trim($data['email'] ?? ''));
$password = $data['password'] ?? '';

// Validasi isian
if ($nama === '' || strlen($nama) > 20 || !str_ends_with($email, '@gmail.com') || strlen($password) < 8) {
    http_response_code(400);
    exit('Nama maks. 20 huruf, email harus Gmail, password min. 8 karakter');
}

// Simpan user baru, password disimpan sebagai hash
try {
    $pdo->prepare('INSERT INTO users (nama, email, password_hash) VALUES (?, ?, ?)')
        ->execute([$nama, $email, password_hash($password, PASSWORD_DEFAULT)]);
    echo 'Daftar berhasil';
} catch (PDOException $e) {
    if ($e->getCode() !== '23000') throw $e;
    http_response_code(409);
    echo 'Nama atau email sudah dipakai';
}