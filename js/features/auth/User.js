import { BaseEntity } from '../../core/BaseEntity.js';

// User mewarisi BaseEntity, jadi otomatis punya id, createdAt, updatedAt
export class User extends BaseEntity {
    #nama; 

    constructor(nama) {
        super();
        this.#nama = nama;
    }

    getNama() { return this.#nama; }
    setNama(nama) { this.#nama = nama; }

    // Aturan valid: nama tidak boleh kosong dan maksimal 20 karakter
    validate() {
        const nama = this.#nama.trim();
        return nama !== '' && nama.length <= 20;
    }

    // Bentuk data yang disimpan ke localStorage
    toJSON() {
        return {
            ...this._base(),
            nama: this.#nama,
        };
    }
}