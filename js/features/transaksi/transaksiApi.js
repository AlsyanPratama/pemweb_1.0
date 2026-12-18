// Kirim permintaan ke PHP, lempar error kalau gagal
export async function kirimTransaksi(method, data = null, id = 0) {
    const res = await fetch(`../api/transaksi.php?id=${id}`, {
        method,
        body: data ? JSON.stringify(data) : null,
    });
    if (!res.ok) throw new Error(await res.text());
    return res.json();
}

// Salin transaksi dari database ke localStorage
export async function sinkronTransaksi(prefix) {
    const items = await kirimTransaksi('GET');
    const next = Math.max(0, ...items.map((t) => t.id)) + 1;
    localStorage.setItem(prefix + 'transaksi', JSON.stringify({ next, items }));
}