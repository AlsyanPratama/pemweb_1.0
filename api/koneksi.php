<?php
// Sambungkan PHP ke database moneykos (user 'root', password kosong = bawaan XAMPP)
$pdo = new PDO('mysql:host=localhost;dbname=moneykos;charset=utf8mb4', 'root', '', [
    PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,       // error SQL langsung kelihatan
    PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,  // hasil berupa array nama kolom
]);