import { IRepository } from '../../core/IRepository.js';
import { User } from './User.js';

export class UserRepository extends IRepository {
    constructor(storage) {
        // 'daftarUser' = nama "tabel" di localStorage
        super(storage, 'daftarUser');
    }

    _fromJSON(o) {
        return new User(o.nama)._muat(o);
    }
 
    cariByNama(nama) {
        const namaCari = nama.trim().toLowerCase();
        return (
            this.ambilSemua().find((u) => u.getNama().toLowerCase() === namaCari) || null
        );
    }
}