// pindahan.js: menerima simpanan warga dari alamat web yang lama. Alamatnya berakhiran #pindah=TIKET.

const KUNCI_RUMAH = 'desa-hijrah-tetangga-v1';
const KUNCI_PROGRES = 'desa-hijrah-progres-v1';

export async function terimaPindahan() {
  const tiket = /^#pindah=([\w-]{32})$/.exec(location.hash)?.[1];
  if (!tiket) return;
  history.replaceState(null, '', location.pathname + location.search); // tiketnya tidak tertinggal di alamat
  try {
    // Rumah yang sudah ada di alamat ini tidak pernah ditimpa.
    if (localStorage.getItem(KUNCI_RUMAH)) return;
    const { alamatServer = '' } = await fetch('data/konfigurasi.json').then((r) => r.json());
    const lokal = ['localhost', '127.0.0.1'].includes(location.hostname);
    const dasar = lokal || !alamatServer ? '' : `${alamatServer.replace(/\/$/, '')}/`;
    const jawaban = await fetch(`${dasar}api/pindahan/ambil`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ tiket }), signal: AbortSignal.timeout(12000),
    });
    if (!jawaban.ok) return;
    const { isi } = await jawaban.json();
    if (!isi[KUNCI_RUMAH] && localStorage.getItem(KUNCI_PROGRES)) return;
    for (const [k, v] of Object.entries(isi)) if (/^desa-hijrah-[a-z-]+-v1$/.test(k) && typeof v === 'string') localStorage.setItem(k, v);
  } catch { /* simpanan di alamat lama tidak dihapus, jadi bisa dicoba lagi dari sana */ }
}
