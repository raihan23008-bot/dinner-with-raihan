# An Evening with Raihan Adani

Website undangan dinner untuk Lovy (React + Vite + Tailwind + Framer Motion).

## Edit cepat
Semua info ada di bagian atas `src/App.jsx`:
- `CONFIG` — tanggal, jam, tempat, dress code, nomor WhatsApp RSVP, musik
- `STORY` — isi 4 chapter storyboard
- `GALLERY` — foto & caption (file di `public/images/us-1.jpg` … `us-4.jpg`)
- Surat ada di komponen `Letter`

Musik: ganti `public/audio/song.mp3`.

## Jalankan
```
npm install
npm run dev
npm run build   # hasil di folder dist/, siap di-deploy ke Vercel/Netlify
```

## Deploy ke Vercel
1. Push folder ini ke repo GitHub.
2. vercel.com → Add New → Project → pilih repo → Deploy (Vite terdeteksi otomatis).
