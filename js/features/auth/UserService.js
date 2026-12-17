import { User } from './User.js';

export class UserService {
    constructor(userRepo) {
        this.userRepo = userRepo;
    }

    // Login: pakai user lama jika namanya sudah ada, kalau belum buat user baru
    masuk(nama) {
        const namaBersih = nama.trim();
        const userLama = this.userRepo.cariByNama(namaBersih);

        if (userLama) return userLama;

        return this.userRepo.simpan(new User(namaBersih));
    }
}