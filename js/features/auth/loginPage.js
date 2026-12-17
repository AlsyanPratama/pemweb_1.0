import { $ } from '../../core/utils.js';
import { flash, toast } from '../../core/layout.js';
import { LocalStorageAdapter } from '../../core/LocalStorageAdapter.js';
import { UserRepository } from './UserRepository.js';
import { UserService } from './UserService.js';

// Sudah login? langsung ke dashboard.
if (localStorage.getItem('moneykos:user')) location.replace('dashboard.html');

// Storage GLOBAL (prefix 'moneykos:'), karena tabel User dipakai semua pengguna
const userService = new UserService(new UserRepository(new LocalStorageAdapter('moneykos:')));

$('#loginForm').addEventListener('submit', (e) => {
    e.preventDefault();

    try {
        // Cari atau buat user, hasilnya objek User
        const user = userService.masuk($('#namaUser').value);

        // Simpan nama dari DATABASE (bukan dari input) supaya penulisan huruf selalu konsisten
        localStorage.setItem('moneykos:user', user.getNama());
        flash(`Selamat datang, ${user.getNama()}!`);
        location.href = 'dashboard.html';
    } catch (err) {
        toast(err.message, true); // nama kosong / lebih dari 20 karakter
    }
});