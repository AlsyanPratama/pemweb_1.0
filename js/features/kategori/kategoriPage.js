import { $, esc } from '../../core/utils.js';
import { initLayout, toast, flash } from '../../core/layout.js';
import { KATEGORI_BAWAAN } from './kategoriBawaan.js';
import { kirimKategori, sinkronKategori } from './kategoriApi.js';

const ctx = initLayout('kategori');
const editId = +new URLSearchParams(location.search).get('edit') || null;

if (ctx) {
    // Ambil data terbaru dari database sebelum ditampilkan
    try {
        await sinkronKategori(ctx.prefix);
    } catch (err) {
        toast(err.message, true);
    }

    const edit = editId ? ctx.svc.kRepo.cariById(editId) : null;
    if (editId && !edit) location.replace('kategori.html');
    else {
        isiForm(edit);
        renderDaftar();
        pasangEvent(edit);
    }
}

function isiForm(edit) {
    const f = $('#fKat');

    $('#judulForm').textContent = (edit ? 'Ubah' : 'Tambah') + ' Kategori';
    $('#btnSimpan').textContent = edit ? 'Simpan Perubahan' : 'Tambah';
    $('#btnBatal').classList.toggle('hidden', !edit);

    f.elements.nama.value = edit?.getNama() ?? '';
    f.elements.tipe.value = edit?.getTipe() ?? 'PENGELUARAN';
    f.elements.deskripsi.value = edit?.getDeskripsi() ?? '';
}

function renderDaftar() {
    $('#daftar').innerHTML = ctx.svc.kSvc
        .ambilSemuaKategori()
        .map((k) => {
            const masuk = k.getTipe() === 'PEMASUKAN';
            return `
                <tr>
                    <td>${esc(k.getNama())}</td>
                    <td><span class="badge ${masuk ? 'b-in' : 'b-want'}">${masuk ? 'Pemasukan' : 'Pengeluaran'}</span></td>
                    <td class="muted">${esc(k.getDeskripsi())}</td>
                    <td class="n">
                        <button class="btn sm ghost" data-edit-kat="${k.getId()}">Ubah</button>
                        <button class="btn sm del" data-del-kat="${k.getId()}">Hapus</button>
                    </td>
                </tr>`;
        })
        .join('');
}

function pasangEvent(edit) {
    $('#btnBatal').addEventListener('click', () => (location.href = 'kategori.html'));

    // Pulihkan kategori bawaan, yang sudah ada dilewati
    $('#btnSeed').addEventListener('click', async () => {
        for (const [nama, tipe] of KATEGORI_BAWAAN) {
            try {
                await kirimKategori('POST', { nama, tipe });
            } catch (err) {}
        }
        await sinkronKategori(ctx.prefix);
        renderDaftar();
        toast('Kategori bawaan dipulihkan');
    });

    $('#fKat').addEventListener('submit', async (e) => {
        e.preventDefault();
        const d = Object.fromEntries(new FormData(e.target));

        try {
            if (edit) await kirimKategori('PUT', d, editId);
            else await kirimKategori('POST', d);
            await sinkronKategori(ctx.prefix);
        } catch (err) {
            toast(err.message, true);
            return;
        }

        if (edit) {
            flash('Kategori disimpan');
            location.href = 'kategori.html';
            return;
        }

        toast('Kategori disimpan');
        isiForm(null);
        renderDaftar();
    });

    $('#daftar').addEventListener('click', async (e) => {
        const d = e.target.dataset;

        if (d.editKat) {
            location.href = `kategori.html?edit=${d.editKat}`;
        } else if (d.delKat && confirm('Hapus kategori ini?')) {
            try {
                // Transaksi masih di localStorage, jadi dicek di sini
                if (ctx.svc.tRepo.cariByKategori(+d.delKat).length) {
                    throw new Error('Kategori masih dipakai transaksi');
                }
                await kirimKategori('DELETE', null, +d.delKat);
                await sinkronKategori(ctx.prefix);
            } catch (err) {
                toast(err.message, true);
                return;
            }
            renderDaftar();
        }
    });
}