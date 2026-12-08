const video = document.getElementById('video');
const tombol = document.getElementById('mulai');
const pilihFilter = document.getElementById('filter');
const hitung = document.getElementById('hitung');
const pesan = document.getElementById('pesan');
const hasil = document.getElementById('hasil');
const unduh = document.getElementById('unduh');

const JUMLAH_FOTO = 3;
const LEBAR = 640;
const TINGGI = 480;
const JARAK = 20;

const pilihBingkai = document.getElementById('pilihBingkai');

// Muat semua bingkai yang ada di menu
const daftarBingkai = {};
for (const opsi of pilihBingkai.options) {
  daftarBingkai[opsi.value] = new Image();
  daftarBingkai[opsi.value].src = opsi.value;
}
let fotoTerakhir = [];

const tunggu = (ms) => new Promise((selesai) => setTimeout(selesai, ms));

// 1. Nyalakan kamera
async function nyalakanKamera() {
  try {
    const stream = await navigator.mediaDevices.getUserMedia({
      video: true,
      audio: false
    });
    video.srcObject = stream;
    video.onloadedmetadata = () => { tombol.disabled = false; };
  } catch (error) {
    pesan.textContent = 'Kamera tidak bisa dibuka: ' + error.message;
  }
}

// 2. Ganti filter pada tampilan kamera
pilihFilter.addEventListener('change', () => {
  video.style.filter = pilihFilter.value;
});

// 3. Ambil satu foto ke canvas
function jepret() {
  const foto = document.createElement('canvas');
  foto.width = LEBAR;
  foto.height = TINGGI;
  const ctx = foto.getContext('2d');

  // Potong bagian tengah video agar rasionya 4:3
  const skala = Math.max(LEBAR / video.videoWidth, TINGGI / video.videoHeight);
  const sw = LEBAR / skala;
  const sh = TINGGI / skala;
  const sx = (video.videoWidth - sw) / 2;
  const sy = (video.videoHeight - sh) / 2;

  ctx.filter = pilihFilter.value;
  ctx.translate(LEBAR, 0); // balik seperti cermin
  ctx.scale(-1, 1);
  ctx.drawImage(video, sx, sy, sw, sh, 0, 0, LEBAR, TINGGI);
  return foto;
}

// 4. Susun semua foto menjadi satu strip
function buatStrip(daftarFoto) {
  hasil.width = LEBAR + JARAK * 2;
  hasil.height = daftarFoto.length * (TINGGI + JARAK) + JARAK + 80;
  const ctx = hasil.getContext('2d');

  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, hasil.width, hasil.height);

  daftarFoto.forEach((foto, i) => {
    ctx.drawImage(foto, JARAK, JARAK + i * (TINGGI + JARAK));
  });

  const bingkai = daftarBingkai[pilihBingkai.value];

  // Bingkai digambar terakhir agar berada di atas foto
  if (bingkai.naturalWidth > 0) {
    ctx.drawImage(bingkai, 0, 0, hasil.width, hasil.height);
  }

  hasil.hidden = false;
  unduh.href = hasil.toDataURL('image/png');
  unduh.hidden = false;
}

// 5. Hitung mundur lalu jepret berulang
tombol.addEventListener('click', async () => {
  tombol.disabled = true;
  pilihFilter.disabled = true;
  const daftarFoto = [];

  for (let i = 0; i < JUMLAH_FOTO; i++) {
    pesan.textContent = `Foto ${i + 1} dari ${JUMLAH_FOTO}`;
    for (let detik = 3; detik > 0; detik--) {
      hitung.textContent = detik;
      await tunggu(1000);
    }
    hitung.textContent = '';
    daftarFoto.push(jepret());
    await tunggu(500);
  }

  fotoTerakhir = daftarFoto;
  buatStrip(daftarFoto);
  pesan.textContent = daftarBingkai[pilihBingkai.value].naturalWidth > 0
    ? 'Selesai! 🎉'
    : 'Foto jadi, tapi file bingkai tidak ditemukan';
  tombol.disabled = false;
  pilihFilter.disabled = false;
});

// 6. Ganti bingkai tanpa foto ulang
pilihBingkai.addEventListener('change', () => {
  if (fotoTerakhir.length > 0 && !tombol.disabled) buatStrip(fotoTerakhir);
});

nyalakanKamera();
