// Kirim permintaan ke PHP, lempar error kalau gagal
export async function kirimKategori(method, data = null, id = 0) {
    const res = await fetch(`../api/kategori.php?id=${id}`, {
        method,
        body: data ? JSON.stringify(data) : null,
    });
    if (!res.ok) throw new Error(await res.text());
    return res.json();
}

// Salin kategori dari database ke localStorage
export async function sinkronKategori(prefix) {
    const items = await kirimKategori('GET');
    const next = Math.max(0, ...items.map((k) => k.id)) + 1;
    localStorage.setItem(prefix + 'kategori', JSON.stringify({ next, items }));
    localStorage.setItem(prefix + 'seed2', '1');
}