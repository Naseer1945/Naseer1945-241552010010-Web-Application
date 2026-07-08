// Skrip penguji otomatis untuk API Catatan Keuangan.
// Jalankan: node test-api.js  (server harus sudah jalan: npm run dev)
// Tidak butuh tool lain, hasilnya tampil sebagai teks LULUS / GAGAL.

const BASE = 'http://localhost:3000'

let lulus = 0
let gagal = 0

function cek(nama, kondisi, detail = '') {
  if (kondisi) {
    console.log(`  LULUS  | ${nama}`)
    lulus++
  } else {
    console.log(`  GAGAL  | ${nama}  ${detail}`)
    gagal++
  }
}

async function req(method, path, { token, body } = {}) {
  const headers = {}
  if (body) headers['Content-Type'] = 'application/json'
  if (token) headers['Authorization'] = 'Bearer ' + token
  const res = await fetch(BASE + path, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  })
  let data = null
  try { data = await res.json() } catch { /* kosong */ }
  return { status: res.status, data }
}

async function main() {
  console.log('=== Menguji API Catatan Keuangan ===\n')

  // pakai email unik tiap run supaya tidak bentrok
  const email = `uji_${Date.now()}@email.com`

  // --- Soal 3: Register ---
  console.log('[Register & Login]')
  let r = await req('POST', '/api/auth/register', {
    body: { email, nama: 'User Uji', password: 'rahasia123' },
  })
  cek('Register user baru -> 201', r.status === 201, `(dapat ${r.status})`)
  cek('Response tidak membocorkan password', r.data?.user && r.data.user.password === undefined)

  r = await req('POST', '/api/auth/register', {
    body: { email, nama: 'X', password: 'rahasia123' },
  })
  cek('Register email dobel -> 409', r.status === 409, `(dapat ${r.status})`)

  r = await req('POST', '/api/auth/register', {
    body: { email: 'a@a.com', nama: 'A', password: '123' },
  })
  cek('Register password < 8 -> 400', r.status === 400, `(dapat ${r.status})`)

  // --- Login ---
  r = await req('POST', '/api/auth/login', { body: { email, password: 'rahasia123' } })
  cek('Login benar -> 200', r.status === 200, `(dapat ${r.status})`)
  cek('Login mengembalikan token', typeof r.data?.token === 'string')
  const token = r.data?.token

  r = await req('POST', '/api/auth/login', { body: { email, password: 'salah' } })
  cek('Login password salah -> 401', r.status === 401, `(dapat ${r.status})`)

  // --- Soal 1: proteksi token ---
  console.log('\n[Middleware authGuard]')
  r = await req('GET', '/api/transaksi')
  cek('Akses transaksi tanpa token -> 401', r.status === 401, `(dapat ${r.status})`)

  // --- Soal 4: Transaksi ---
  console.log('\n[CRUD Transaksi]')
  r = await req('POST', '/api/transaksi', {
    token,
    body: { judul: 'Gaji', jumlah: 5000000, jenis: 'pemasukan', kategori: 'Gaji' },
  })
  cek('Tambah transaksi pemasukan -> 201', r.status === 201, `(dapat ${r.status})`)
  const idPemasukan = r.data?.transaksi?.id

  r = await req('POST', '/api/transaksi', {
    token,
    body: { judul: 'Belanja', jumlah: 1500000, jenis: 'pengeluaran', kategori: 'Makan' },
  })
  cek('Tambah transaksi pengeluaran -> 201', r.status === 201, `(dapat ${r.status})`)
  const idPengeluaran = r.data?.transaksi?.id

  r = await req('POST', '/api/transaksi', {
    token,
    body: { judul: 'X', jumlah: 100, jenis: 'transfer', kategori: 'Y' },
  })
  cek('Jenis tidak valid -> 400', r.status === 400, `(dapat ${r.status})`)

  r = await req('POST', '/api/transaksi', {
    token,
    body: { judul: 'X', jumlah: -50, jenis: 'pemasukan', kategori: 'Y' },
  })
  cek('Jumlah negatif -> 400', r.status === 400, `(dapat ${r.status})`)

  r = await req('GET', '/api/transaksi', { token })
  cek('Lihat semua transaksi -> 200', r.status === 200, `(dapat ${r.status})`)
  cek('List berupa array & ada data user', Array.isArray(r.data) && r.data[0]?.user?.email)

  r = await req('GET', '/api/transaksi/ringkasan', { token })
  cek('Ringkasan -> 200', r.status === 200, `(dapat ${r.status})`)
  cek('Ringkasan: saldo = pemasukan - pengeluaran',
    r.data?.totalPemasukan === 5000000 && r.data?.totalPengeluaran === 1500000 && r.data?.saldo === 3500000,
    `(${JSON.stringify(r.data)})`)

  r = await req('GET', `/api/transaksi/${idPemasukan}`, { token })
  cek('Detail transaksi -> 200', r.status === 200, `(dapat ${r.status})`)

  r = await req('GET', '/api/transaksi/999999', { token })
  cek('Detail id tidak ada -> 404', r.status === 404, `(dapat ${r.status})`)

  r = await req('PUT', `/api/transaksi/${idPemasukan}`, { token, body: { jumlah: 5500000 } })
  cek('Update partial -> 200', r.status === 200, `(dapat ${r.status})`)

  r = await req('DELETE', `/api/transaksi/${idPengeluaran}`, { token })
  cek('Hapus transaksi sendiri -> 200', r.status === 200, `(dapat ${r.status})`)

  // --- uji akses antar user (403) ---
  console.log('\n[Aturan akses antar user]')
  const email2 = `uji2_${Date.now()}@email.com`
  await req('POST', '/api/auth/register', { body: { email: email2, nama: 'User2', password: 'rahasia123' } })
  const r2 = await req('POST', '/api/auth/login', { body: { email: email2, password: 'rahasia123' } })
  const token2 = r2.data?.token

  r = await req('GET', `/api/transaksi/${idPemasukan}`, { token: token2 })
  cek('User lain akses transaksi -> 403', r.status === 403, `(dapat ${r.status})`)

  r = await req('DELETE', `/api/transaksi/${idPemasukan}`, { token: token2 })
  cek('User lain hapus transaksi -> 403', r.status === 403, `(dapat ${r.status})`)

  // --- ringkasan ---
  console.log('\n=== HASIL ===')
  console.log(`  LULUS: ${lulus}`)
  console.log(`  GAGAL: ${gagal}`)
  console.log(gagal === 0 ? '\n  SEMUA UJI LULUS. API sudah sesuai README.' : '\n  Ada uji yang gagal, cek baris GAGAL di atas.')
}

main().catch((e) => {
  console.error('\nGagal terhubung ke server. Pastikan "npm run dev" sedang jalan di port 3000.')
  console.error(String(e))
})
