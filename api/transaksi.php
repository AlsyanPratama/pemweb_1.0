<?php
session_start();
require 'koneksi.php';

// Balas dengan JSON atau pesan error, lalu berhenti
function balas($data, $status = 200) {
    http_response_code($status);
    echo is_string($data) ? $data : json_encode($data);
    exit;
}

$uid = $_SESSION['user_id'] ?? null;
if (!$uid) balas('Silakan login ulang', 401);

$method = $_SERVER['REQUEST_METHOD'];
$data   = json_decode(file_get_contents('php://input'), true) ?? [];
$id     = (int) ($_GET['id'] ?? 0);

// Ambil semua transaksi milik user
if ($method === 'GET') {
    $q = $pdo->prepare('SELECT id, tipe, jumlah + 0E0 AS jumlah, tanggal, keterangan, kategori_id AS kategoriId,
                        jenis, created_at AS createdAt, updated_at AS updatedAt
                        FROM transaksi WHERE user_id = ? ORDER BY id');
    $q->execute([$uid]);
    balas($q->fetchAll());
}

// Hapus transaksi
if ($method === 'DELETE') {
    $pdo->prepare('DELETE FROM transaksi WHERE id = ? AND user_id = ?')->execute([$id, $uid]);
    balas(['ok' => true]);
}

// Kategori harus milik user yang login, tipe transaksi ikut tipe kategori
$cari = $pdo->prepare('SELECT id, tipe FROM kategori WHERE id = ? AND user_id = ?');
$cari->execute([(int) ($data['kategoriId'] ?? 0), $uid]);
$kategori = $cari->fetch();

$jumlah     = (float) ($data['jumlah'] ?? 0);
$tanggal    = $data['tanggal'] ?? '';
$keterangan = trim($data['keterangan'] ?? '');

if (!$kategori || $jumlah <= 0 || !preg_match('/^\d{4}-\d{2}-\d{2}$/', $tanggal) || strlen($keterangan) > 255) {
    balas('Data tidak valid', 400);
}

// Jenis hanya dipakai pengeluaran
$jenis = null;
if ($kategori['tipe'] === 'PENGELUARAN') {
    $jenis = ($data['jenis'] ?? '') === 'KEINGINAN' ? 'KEINGINAN' : 'KEBUTUHAN';
}

$isi = [$kategori['id'], $kategori['tipe'], $jenis, $jumlah, $tanggal, $keterangan];

// Tambah transaksi baru
if ($method === 'POST') {
    $pdo->prepare('INSERT INTO transaksi (kategori_id, tipe, jenis, jumlah, tanggal, keterangan, user_id)
                   VALUES (?, ?, ?, ?, ?, ?, ?)')
        ->execute([...$isi, $uid]);
    balas(['ok' => true]);
}

// Ubah transaksi
if ($method === 'PUT') {
    $pdo->prepare('UPDATE transaksi SET kategori_id = ?, tipe = ?, jenis = ?, jumlah = ?, tanggal = ?, keterangan = ?
                   WHERE id = ? AND user_id = ?')
        ->execute([...$isi, $id, $uid]);
    balas(['ok' => true]);
}

balas('Method tidak didukung', 405);