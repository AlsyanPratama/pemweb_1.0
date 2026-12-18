import { $ } from '../../core/utils.js';
import { flash, toast } from '../../core/layout.js';
import { LocalStorageAdapter } from '../../core/LocalStorageAdapter.js';
import { UserRepository } from './UserRepository.js';
import { UserService } from './UserService.js';
import { sinkronKategori } from '../kategori/kategoriApi.js';
import { sinkronTransaksi } from '../transaksi/transaksiApi.js';

if (localStorage.getItem('moneykos:user')) location.replace('dashboard.html');

const userService = new UserService(new UserRepository(new LocalStorageAdapter('moneykos:')));
let modeDaftar = false;

// Pindah antara form masuk dan form daftar
$('#tombolGanti').addEventListener('click', () => {
    modeDaftar = !modeDaftar;
    $('#grupNama').classList.toggle('hidden', !modeDaftar);
    $('#namaUser').required = modeDaftar;
    $('#tombolUtama').textContent = modeDaftar ? 'Daftar' : 'Masuk';
    $('#tombolGanti').textContent = modeDaftar ? 'Sudah punya akun? Masuk' : 'Belum punya akun? Daftar';
});

$('#loginForm').addEventListener('submit', async (e) => {
    e.preventDefault();

    // Kirim isian form ke PHP
    const res = await fetch(modeDaftar ? '../api/daftar.php' : '../api/login.php', {
        method: 'POST',
        body: JSON.stringify({
            nama: $('#namaUser').value,
            email: $('#email').value,
            password: $('#password').value,
        }),
    });

    if (!res.ok) {
        toast(await res.text(), true);
        return;
    }

    if (modeDaftar) {
        $('#tombolGanti').click();
        toast('Daftar berhasil, silakan masuk');
        return;
    }

    // Halaman lain masih membaca user dari localStorage
    const user = userService.masuk((await res.json()).nama);
    localStorage.setItem('moneykos:user', user.getNama());
    await sinkronKategori(`moneykos:${user.getNama()}:`);
    await sinkronTransaksi(`moneykos:${user.getNama()}:`);
    flash(`Selamat datang, ${user.getNama()}!`);
    location.href = 'dashboard.html';
});