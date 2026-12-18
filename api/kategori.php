<?php
session_start();
require 'koneksi.php';

// Balas dengan JSON atau pesan error, lalu berhenti
function balas($data, $status = 200) {
    http_response_code($status);
    echo is_string($data) ? $data : json_encode($data);
    exit;
}

// Harus sudah login
$uid = $_SESSION['user_id'] ?? null;
if (!$uid) balas('Silakan login ulang', 401);

$method = $_SERVER['REQUEST_METHOD'];
$data   = json_decode(file_get_contents('php://input'), true) ?? [];
$id     = (int) ($_GET['id'] ?? 0);

// Ambil semua kategori milik user, isi bawaan kalau masih kosong
if ($method === 'GET') {
    $cek = $pdo->prepare('SELECT COUNT(*) FROM kategori WHERE user_id = ?');
    $cek->execute([$uid]);

    if ($cek->fetchColumn() == 0) {
        $bawaan = [
            'PENGELUARAN' => ['Makan', 'Bayar Kos', 'Transportasi', 'Nongkrong', 'Rokok', 'Kopi & Minum', 'Laundry',
                'Pulsa & Internet', 'Listrik & Air', 'Belanja Kebutuhan', 'Kuliah & Tugas', 'Kesehatan', 'Hiburan', 'Lainnya'],
            'PEMASUKAN'   => ['Uang Kiriman', 'Gaji / Part-time', 'Beasiswa', 'Lainnya'],
        ];
        $isi = $pdo->prepare('INSERT INTO kategori (user_id, nama, tipe) VALUES (?, ?, ?)');
        foreach ($bawaan as $tipe => $daftar) {
            foreach ($daftar as $nama) $isi->execute([$uid, $nama, $tipe]);
        }
    }

    $q = $pdo->prepare('SELECT id, nama, tipe, deskripsi, created_at AS createdAt, updated_at AS updatedAt
                        FROM kategori WHERE user_id = ? ORDER BY id');
    $q->execute([$uid]);
    balas($q->fetchAll());
}

try {
    // Hapus kategori
    if ($method === 'DELETE') {
        $pdo->prepare('DELETE FROM kategori WHERE id = ? AND user_id = ?')->execute([$id, $uid]);
        balas(['ok' => true]);
    }

    // Validasi untuk tambah dan ubah
    $nama      = trim($data['nama'] ?? '');
    $tipe      = $data['tipe'] ?? '';
    $deskripsi = trim($data['deskripsi'] ?? '');
    if ($nama === '' || strlen($nama) > 50 || !in_array($tipe, ['PEMASUKAN', 'PENGELUARAN'])) {
        balas('Data tidak valid', 400);
    }

    // Tambah kategori baru
    if ($method === 'POST') {
        $pdo->prepare('INSERT INTO kategori (user_id, nama, tipe, deskripsi) VALUES (?, ?, ?, ?)')
            ->execute([$uid, $nama, $tipe, $deskripsi]);
        balas(['ok' => true]);
    }

    // Ubah kategori
    if ($method === 'PUT') {
        $pdo->prepare('UPDATE kategori SET nama = ?, tipe = ?, deskripsi = ? WHERE id = ? AND user_id = ?')
            ->execute([$nama, $tipe, $deskripsi, $id, $uid]);
        balas(['ok' => true]);
    }

    balas('Method tidak didukung', 405);
} catch (PDOException $e) {
    if ($e->getCode() !== '23000') throw $e;
    balas($method === 'DELETE' ? 'Kategori masih dipakai transaksi' : 'Nama kategori sudah ada', 409);
}