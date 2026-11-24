// Konten Bahasa Indonesia. Struktur harus sama persis dengan en.ts (dicek tests/content.test.ts).
// Ditulis langsung dalam bahasa Indonesia, bukan terjemahan kata per kata. Istilah Inggris ditandai <en>...</en>.

import type { LocaleContent } from "./types";

export const id: LocaleContent = {
  locale: "id",
  projects: [
    {
      slug: "museup-os",
      name: "MuseUp OS",
      tagline: "Sistem operasional untuk bisnis minuman dengan banyak cabang.",
      problem: "Aplikasi web pertamanya punya data produk berantakan dan bug di laporan serta penggajian.",
      built: "ERP kecil untuk beberapa cabang: penjualan offline, sesi kas, stok per lot, keuangan, dan staf.",
      stats: [
        {
          "value": "25",
          "label": "perubahan per batch sinkron"
        },
        {
          "value": "0",
          "label": "jaringan dibutuhkan untuk mencatat penjualan"
        },
        {
          "value": "1",
          "label": "buku besar semua perubahan yang tersinkron"
        }
      ],
      summary:
        "Sistem internal Alleyway Muse yang menyatukan kasir, stok, keuangan, dan pelanggan di satu tempat. Sistem ini dibuat <en>offline-first</en> supaya satu <en>shift</en> tetap berjalan saat koneksi putus.",
      role: "Perancangan dan pengembangan <en>full-stack</en>",
      status: "Masih dikembangkan dan belum dipakai harian. Uji coba direncanakan sekitar April 2027, ini perkiraan dan bukan hasil.",
      highlights: [
        "Penjualan yang sudah terjadi tidak pernah ditolak, hanya diberi tanda.",
        "Kasir <en>offline-first</en> dengan sinkronisasi <en>idempotent</en> dan katalog menu berversi.",
        "Tidak ada penghapusan permanen: setiap pembatalan dan koreksi meninggalkan jejak audit.",
      ],
      story: [
        {
          title: "Kenapa sistem ini ada",
          paragraphs: [
            "Alleyway Muse bermula dari lapak yang dijalankan mahasiswa di Universitas Tarumanagara, lalu berkembang ke <en>booth</en>, penjualan keliling, dan antar. Aplikasi web pertamanya, dimulai Maret 2026, cukup membantu tetapi datanya berantakan dan laporan serta penggajiannya punya <en>bug</en>.",
            "MuseUp OS menggantikannya dengan ERP kecil untuk beberapa cabang: kasir <en>offline</en>, sesi kas, stok per lot beserta harga pokok, keuangan, karyawan, dan anggota.",
          ],
        },
        {
          title: "Keputusan yang membentuknya",
          points: [
            "Penjualan yang sudah terjadi tidak pernah ditolak. Data janggal, seperti harga tidak cocok, menu kedaluwarsa, atau jam perangkat meleset lebih dari 10 menit, tetap diterima dan diberi tanda untuk ditinjau.",
            "Kasir berupa <en>PWA</en> dengan basis data lokal. Sinkronisasi mengirim perubahan yang <en>idempotent</en>, jadi mengulang setelah koneksi putus aman.",
            "Menu berversi. Setiap pesanan menyimpan versi katalognya, lalu server menghitung ulang harga.",
            "Logika bisnis ada di satu inti <en>TypeScript</en> di atas <en>Postgres</en> dengan <en>row-level security</en>. Klien tidak pernah menulis langsung ke basis data.",
            "Tidak ada penghapusan permanen. Pembatalan, pengarsipan, dan koreksi wajib beralasan dan diaudit, dan peran sensitif butuh autentikasi multifaktor.",
            "<en>QRIS</en> dinamis lewat Midtrans, dimulai di <en>sandbox</en>, dengan cadangan tunai atau <en>QRIS</en> statis saat <en>offline</en>.",
          ],
        },
        {
          title: "Cara pengerjaannya",
          paragraphs: [
            "<en>Commit</en> pertama masuk pada 24 September 2026. Per 1 Oktober fase fondasi selesai: <en>monorepo</en> Bun, CI, skema dengan buku besar yang hanya bisa ditambah, pemicu audit, gerbang persetujuan, serta teks Indonesia dan Inggris.",
            "Pada 5 dan 6 Oktober kasirnya menyusul: kerangka, sinkronisasi, sesi, pembayaran tunai, pembayaran lain, pengembalian dana, kartu resep dengan antrean barista, dan anggota.",
          ],
        },
        {
          title: "Posisinya sekarang",
          paragraphs: [
            "Fondasinya sudah berjalan di <en>production</en>, dengan login pemilik lewat Google dan kode sekali pakai. Midtrans direncanakan mulai di <en>sandbox</en>, dan belum ada pengguna.",
            "Tulisan ini menggambarkan keadaan Oktober 2026. Proyeknya masih bergerak, jadi anggap ini potret pada satu waktu.",
          ],
        },
      ],
      lessons: [
        "Akses basis data lewat peran <en>Postgres</en> melewati <en>row-level security</en>, jadi otorisasi juga harus ada di lapisan <en>TypeScript</en>.",
        "<en>Site URL</en> Supabase yang salah mengarahkan login ke <en>localhost</en>, dan <en>build</en> Vercel menjalankan perintah yang keliru sampai saya menambahkan berkas konfigurasi. Pengaturan kecil bisa memakan berjam-jam.",
      ],
      flow: {
        "caption": "Alur satu penjualan dari kasir sampai buku besar",
        "nodes": [
          {
            "id": "sale",
            "label": "Penjualan di POS",
            "detail": "Kasir menyelesaikan penjualan di layar POS. Langkah ini tidak butuh jaringan."
          },
          {
            "id": "outbox",
            "label": "Outbox (IndexedDB)",
            "detail": "Penjualan diantre di perangkat dengan nomor urut, id acak, dan waktu klien."
          },
          {
            "id": "flush",
            "label": "flushOutbox()",
            "detail": "Mengirim <en>outbox</en> per batch paling banyak 25, sesuai nomor urut."
          },
          {
            "id": "route",
            "label": "POST /pos/api/sync",
            "detail": "Rute server yang menerima satu batch dari satu perangkat."
          },
          {
            "id": "ingest",
            "label": "ingestMutations()",
            "detail": "Menerapkan tiap perubahan dalam transaksinya sendiri di packages/core. Perubahan yang sudah pernah diterima dikenali sebagai duplikat.",
            "primary": true
          },
          {
            "id": "ledger",
            "label": "processed_mutations",
            "detail": "Mencatat tiap perubahan sebagai diterapkan atau diberi tanda. Buku besarnya hanya bisa ditambah."
          },
          {
            "id": "flags",
            "label": "sync_flags",
            "detail": "Perubahan yang diberi tanda (misalnya jam perangkat meleset) tetap diterima, dan satu baris tanda ditambahkan untuk ditinjau."
          }
        ],
        "edges": [
          {
            "from": "sale",
            "to": "outbox",
            "step": 1
          },
          {
            "from": "outbox",
            "to": "flush",
            "step": 2
          },
          {
            "from": "flush",
            "to": "route",
            "step": 3,
            "label": "maks 25"
          },
          {
            "from": "route",
            "to": "ingest",
            "step": 4
          },
          {
            "from": "ingest",
            "to": "ledger",
            "step": 5
          },
          {
            "from": "ingest",
            "to": "flags",
            "step": 6,
            "optional": true
          }
        ]
      },
      architecture: {
        "caption": "Arsitektur MuseUp OS",
        "nodes": [
          {
            "id": "screens",
            "label": "Layar POS",
            "detail": "Layar <en>React</en> untuk penjualan, pembayaran, antrean, utang, dan sesi kas di apps/web/src/modules/pos. Formulir dikirim lewat <en>ActionForm</en>."
          },
          {
            "id": "action",
            "label": "runCommand()",
            "detail": "Setiap penulisan lewat satu fungsi server di server/command-action.ts. Fungsi itu membaca formulir dan menurunkan kunci <en>idempotency</en>."
          },
          {
            "id": "auth",
            "label": "requireStaff()",
            "detail": "Memastikan staf sudah masuk dan memuat siapa dia sebelum perintah apa pun dijalankan."
          },
          {
            "id": "kernel",
            "label": "Kernel dan can()",
            "detail": "Kernel perintah di packages/core: aktor, kapabilitas, gerbang persetujuan, dan galat bertipe. <en>can()</en> adalah fungsi paling banyak terhubung di kode.",
            "primary": true
          },
          {
            "id": "domain",
            "label": "Perintah domain",
            "detail": "Penjualan, inventaris, katalog, penggajian, delegasi, keuangan, dan lainnya, masing-masing ditulis sebagai perintah di packages/core."
          },
          {
            "id": "db",
            "label": "getDb() dan Drizzle",
            "detail": "Perintah mencapai <en>Postgres</en> lewat getDb(). Skemanya ada di packages/db, misalnya schema/sales.ts."
          },
          {
            "id": "offline",
            "label": "posDb dan outbox",
            "detail": "Di perangkat, <en>Dexie</en> (posDb) menyimpan <en>snapshot</en> katalog dan <en>outbox</en> berisi perubahan yang menunggu."
          },
          {
            "id": "sync",
            "label": "Snapshot dan sync",
            "detail": "GET /pos/api/snapshot menyegarkan katalog. POST /pos/api/sync menerima <en>outbox</en> lalu memasukkan perubahannya."
          },
          {
            "id": "pay",
            "label": "QRIS dan Midtrans",
            "detail": "Rute <en>QRIS</en> membuat tagihan. <en>Webhook</en> Midtrans di situs publik mengonfirmasi pembayaran."
          }
        ],
        "edges": [
          {
            "from": "screens",
            "to": "action"
          },
          {
            "from": "action",
            "to": "auth"
          },
          {
            "from": "auth",
            "to": "kernel"
          },
          {
            "from": "kernel",
            "to": "domain"
          },
          {
            "from": "domain",
            "to": "db"
          },
          {
            "from": "screens",
            "to": "offline",
            "label": "offline"
          },
          {
            "from": "offline",
            "to": "sync"
          },
          {
            "from": "sync",
            "to": "domain",
            "label": "ingest"
          },
          {
            "from": "domain",
            "to": "pay",
            "optional": true
          }
        ]
      },
      shotAlts: ["Katalog back-office MuseUp OS: dua belas minuman dalam dua kategori, semuanya aktif dengan dua ukuran."],
      brandAlts: ["Tangan memegang gelas Alleyway Muse berisi minuman krem", "Poster booth Alleyway Muse di Campus Connect, September 2026"],
    },
    {
      slug: "museup-v1",
      name: "MuseUp v1",
      tagline: "Keanggotaan, pesanan, dan pengelolaan kru untuk Alleyway Muse.",
      problem: "Alleyway Muse butuh satu tempat untuk pesanan, stok, penggajian, dan KPI.",
      built: "Aplikasi web Next.js untuk semua itu, ditambah aplikasi Flutter awal untuk keanggotaan.",
      stats: [
        {
          "value": "3",
          "label": "status pesanan: tertunda, terkonfirmasi, selesai"
        },
        {
          "value": "2",
          "label": "cara memesan: umum atau staf"
        },
        {
          "value": "1",
          "label": "jendela pembayaran untuk keduanya"
        }
      ],
      summary:
        "Sistem pertama di balik Alleyway Muse: aplikasi web <en>Next.js</en> untuk pesanan, inventaris, penggajian, dan <en>KPI</en>, ditambah aplikasi <en>Flutter</en> awal untuk keanggotaan. MuseUp OS tumbuh dari sini.",
      role: "Pengembangan <en>full-stack</en>",
      status: "Versi awal, sudah digantikan MuseUp OS.",
      highlights: [
        "Pemesanan publik tanpa login, lalu antrean dengan kartu resep.",
        "Harga pokok per bahan dan per produk.",
        "Absensi, <en>shift</en>, dan penggajian otomatis, termasuk kru acara.",
      ],
      story: [
        {
          title: "Apa yang dikerjakannya",
          points: [
            "Pelanggan bisa memesan tanpa login. Pesanan masuk sebagai tertunda lalu berjalan lewat antrean staf dengan voucher dan jendela resep.",
            "Inventaris mencatat bahan dan pengeluaran, dengan harga pokok untuk setiap bahan dan produk.",
            "Kru <en>check-in</en> dan <en>check-out</en> <en>shift</en>, dan gaji dihitung otomatis, termasuk untuk kru acara.",
            "Manajer punya <en>KPI</en> dan <en>dashboard</en>, ada formulir rekrutmen, dan layanan kecil yang mengirim pesan WhatsApp.",
            "Aplikasi <en>Flutter</en> mengurus keanggotaan dengan tingkat Bronze, Silver, dan Gold serta <en>check-in</en> lewat <en>QR</en>, tetapi akhirnya ditinggalkan dan aplikasi web yang diteruskan.",
          ],
        },
        {
          title: "Cara pengerjaannya",
          paragraphs: [
            "Empat <en>commit</en> aplikasi <en>Flutter</en> bertanggal 3 Februari 2026. Riwayat aplikasi web berjalan dari 13 Maret sampai 10 Agustus 2026, 205 <en>commit</en>, paling ramai pada Maret, April, dan Mei.",
          ],
        },
        {
          title: "Kenapa diganti",
          paragraphs: [
            "Pemakaian nyata membuka data produk yang kotor dan <en>bug</en> di laporan serta penggajian. Daripada menambal, saya merencanakan MuseUp OS sebagai penggantinya dan memindahkan data lama dengan migrasi yang aman dijalankan ulang.",
          ],
        },
      ],
      lessons: ["Bergerak cepat dengan bisnis nyata sebagai penggunanya adalah dokumen kebutuhan terbaik, sekaligus jalan masuk data buruk."],
      flow: {
        "caption": "Cara pesanan dibuat di MuseUp v1",
        "nodes": [
          {
            "id": "cart",
            "label": "Menu dan keranjang",
            "detail": "Item dipilih di menu dan disimpan di <en>store</en> keranjang Zustand."
          },
          {
            "id": "modal",
            "label": "Jendela pembayaran",
            "detail": "Satu jendela pembayaran melayani pelanggan umum dan staf yang sudah login. Ia memeriksa siapa yang sedang memesan.",
            "primary": true
          },
          {
            "id": "pending",
            "label": "POST /api/orders/pending",
            "detail": "<en>Endpoint</en> publik tanpa login. Membuat pesanan berstatus tertunda."
          },
          {
            "id": "confirmed",
            "label": "POST /api/orders/confirmed",
            "detail": "Dipakai staf yang sudah login. Membuat pesanan berstatus terkonfirmasi."
          },
          {
            "id": "split",
            "label": "Bagi tagihan",
            "detail": "Tagihan dibagi antar pembayar: satu pesanan dibuat untuk tiap pembayar."
          },
          {
            "id": "complete",
            "label": "POST /api/orders/complete",
            "detail": "Membuat pesanan berstatus selesai. Dipanggil dari halaman bagi tagihan."
          }
        ],
        "edges": [
          {
            "from": "cart",
            "to": "modal"
          },
          {
            "from": "modal",
            "to": "pending",
            "label": "umum"
          },
          {
            "from": "modal",
            "to": "confirmed",
            "label": "staf"
          },
          {
            "from": "cart",
            "to": "split",
            "optional": true
          },
          {
            "from": "split",
            "to": "complete"
          }
        ]
      },
      architecture: {
        "caption": "Arsitektur MuseUp v1",
        "nodes": [
          {
            "id": "route",
            "label": "Rute aplikasi",
            "detail": "Rute di src/app dibuat tipis. Halaman hanya membungkus komponen modul dengan <en>Suspense</en>, sedangkan <en>layout</en> dan middleware.ts membatasi akses menurut peran."
          },
          {
            "id": "comp",
            "label": "Komponen modul",
            "detail": "<en>View</en>-nya, di src/modules/&lt;fitur&gt;/Components, dibangun dengan Mantine dan pembungkus tabel <en>DataView</en>."
          },
          {
            "id": "hook",
            "label": "Service hook",
            "detail": "<en>Controller</en>-nya: <en>hook</en> useFeatureData yang mengambil data, menyimpan <en>state</en>, dan memetakan baris ke tipe UI. Zustand menyimpan <en>state</en> global.",
            "primary": true
          },
          {
            "id": "model",
            "label": "Data dan state",
            "detail": "<en>Model</en>-nya: Data/State.ts berisi tipe dan pemetaan dari baris basis data ke yang dibutuhkan layar."
          },
          {
            "id": "sbc",
            "label": "Klien Supabase",
            "detail": "Membaca dan menulis langsung dari peramban, dilindungi <en>row-level security</en>."
          },
          {
            "id": "api",
            "label": "Rute API",
            "detail": "Dipakai saat permintaan butuh validasi atau akses admin, misalnya membuat penggajian."
          },
          {
            "id": "admin",
            "label": "Klien admin",
            "detail": "Klien Supabase <en>service-role</en>, hanya di dalam rute API."
          },
          {
            "id": "pg",
            "label": "Supabase Postgres",
            "detail": "Tabel pesanan, resep, absensi, gaji, dan <en>KPI</en>."
          },
          {
            "id": "wa",
            "label": "Layanan WhatsApp",
            "detail": "Layanan <en>Node</en> terpisah. Ia mendengarkan pesanan baru lewat Supabase <en>Realtime</en> dan mengirimnya ke obrolan WhatsApp."
          }
        ],
        "edges": [
          {
            "from": "route",
            "to": "comp"
          },
          {
            "from": "comp",
            "to": "hook"
          },
          {
            "from": "hook",
            "to": "model"
          },
          {
            "from": "hook",
            "to": "sbc"
          },
          {
            "from": "hook",
            "to": "api"
          },
          {
            "from": "api",
            "to": "admin"
          },
          {
            "from": "sbc",
            "to": "pg"
          },
          {
            "from": "admin",
            "to": "pg"
          },
          {
            "from": "pg",
            "to": "wa",
            "optional": true,
            "label": "realtime"
          }
        ]
      },
      shotAlts: ["Dasbor manajer MuseUp v1: angka hari ini, produk terlaris, dan tabel pesanan terbaru dengan nama pelanggan dan jumlahnya diburamkan."],
      brandAlts: ["Es kopi dengan biji kopi bertebaran di sekitar gelas", "Voucher diskon 50% Alleyway Muse dengan ilustrasi garis"],
    },
    {
      slug: "healthyone",
      name: "HealthyOne",
      tagline: "Sistem informasi klinik dan apotek daring, dari magang saya.",
      problem: "Satu produk klinik terpecah di beberapa repositori front end.",
      built: "Pilot saat satu aplikasi shell memuat halaman dari repositori lain saat dijalankan.",
      stats: [
        {
          "value": "Multi‑repo",
          "label": "tiap front end di repositorinya sendiri"
        },
        {
          "value": "1 shell",
          "label": "memuat semua halaman saat berjalan"
        },
        {
          "value": "Module Federation",
          "label": "cara halaman dibagikan"
        }
      ],
      summary:
        "Produk kesehatan di Pharos Group yang terbagi ke beberapa repositori <en>front end</en>. Saya mengerjakan <en>front end</en> <en>Flutter</en> dan <en>React</en>-nya, serta <en>pilot</en> di mana satu aplikasi <en>shell</en> memuat halaman dari repositori lain saat <en>runtime</en> dengan <en>Module Federation</en>. Kode sumbernya privat, jadi halaman ini hanya membahas konsepnya.",
      role: "Magang <en>full-stack developer</en>",
      status: "Proyek magang. Privat.",
      highlights: [
        "Satu aplikasi <en>shell</en> memuat halaman dari repositori <en>front end</en> terpisah saat <en>runtime</en> (<en>Module Federation</en>).",
        "<en>Remote</en> pertama sudah terverifikasi di peramban; tiga repositori lain direncanakan.",
        "33 tugas perbaikan dan peningkatan <en>widget</en>, 16 modul <en>React</en> baru.",
      ],
      story: [
        {
          title: "Gagasan di baliknya",
          paragraphs: [
            "HealthyOne terbagi ke beberapa repositori <en>front end</en>. Di <en>pilot</en>, aplikasi <en>shell</en> memegang <en>provider</en> dan <en>routing</en> lalu memuat halaman dari repositori lain saat <en>runtime</en>, jadi tiap repositori tetap punya <en>build</en> sendiri tetapi tampil di dalam satu aplikasi. Aplikasi <en>Flutter</en> menanam halaman web ini dan juga merender sebagian layar dari <en>JSON</en> yang dikirim <en>backend</en>.",
          ],
        },
        {
          title: "Bagian saya",
          points: [
            "Pada Januari 2026 saya mempelajari polanya dengan membuat <en>widget</en> dasar seperti tampilan tab, teks, dan kolom teks.",
            "Saya memindahkan <en>widget</en> <en>Flutter</en> ke versi <en>Flutter</en> yang lebih baru dan struktur <en>MVC</en>.",
            "Sepanjang magang, laporan mencatat 33 tugas perbaikan dan peningkatan <en>widget</en>, 16 modul dan layar <en>React</en> baru, serta 6 tugas menyelaraskan <en>front end</en> dengan <en>API backend</en>.",
            "Sejak pertengahan April saya pindah dari <en>Flutter</en> ke <en>React</en>, <en>Next.js</en>, dan <en>backend</en> <en>FastAPI</en>. <en>Dashboard</en> inventaris butuh <en>endpoint</en> baru, dan itulah bagian yang pertama ingin saya tunjukkan.",
          ],
        },
        {
          title: "Cara kami bekerja",
          paragraphs: ["Tugas dicatat di OpenProject, kode melewati <en>merge request</en> di GitLab, dan tim <en>front end</en>, <en>back end</en>, <en>QA</en>, dan produk duduk di ruangan yang sama."],
        },
      ],
      lessons: ["Mentor saya menyebut ketelitian kode, performa, dan efisiensi <en>debugging</en> sebagai bidang yang perlu saya kembangkan."],
      flow: {
        "caption": "Cara halaman dari repositori lain sampai ke pengguna",
        "nodes": [
          {
            "id": "path",
            "label": "Path di peramban",
            "detail": "Pengguna membuka sebuah path di <en>shell</en>."
          },
          {
            "id": "route",
            "label": "Rute catch-all",
            "detail": "<en>Shell</en> tidak punya halaman untuknya, jadi rute <en>catch-all</en> yang menangani path itu."
          },
          {
            "id": "reg",
            "label": "Registry",
            "detail": "Memetakan path ke modul <en>remote</en> dan URL-nya."
          },
          {
            "id": "load",
            "label": "Loader runtime",
            "detail": "Mengambil <en>bundle remote</en> di peramban. Memuat di server gagal, jadi <en>remote</en> hanya dimuat di peramban.",
            "primary": true
          },
          {
            "id": "remote",
            "label": "Bundle remote",
            "detail": "Halaman hasil <en>build</en> dari repositori lain, dengan <en>React</en>, Mantine, dan <en>react-query</en> dipakai bersama sebagai <en>singleton</en>."
          },
          {
            "id": "render",
            "label": "Tampil di shell",
            "detail": "Halaman berjalan di dalam <en>provider</en> milik <en>shell</en>. Bila <en>remote</en> mati, <en>shell</en> tetap hidup dan menampilkan pesan galat yang jelas."
          }
        ],
        "edges": [
          {
            "from": "path",
            "to": "route",
            "step": 1
          },
          {
            "from": "route",
            "to": "reg",
            "step": 2
          },
          {
            "from": "reg",
            "to": "load",
            "step": 3
          },
          {
            "from": "load",
            "to": "remote",
            "step": 4
          },
          {
            "from": "remote",
            "to": "render",
            "step": 5
          }
        ]
      },
      architecture: {
        "caption": "Arsitektur <en>front end</en> HealthyOne",
        "nodes": [
          {
            "id": "flutter",
            "label": "Aplikasi Flutter",
            "detail": "Mengurus login dan navigasi. Menanam halaman web di <en>iframe</en> dan menyinkronkan judul serta riwayat lewat <en>postMessage</en>."
          },
          {
            "id": "shell",
            "label": "Aplikasi shell",
            "detail": "Aplikasi Next.js yang memegang <en>provider</en>, <en>routing</en>, dan rute <en>catch-all</en>. <en>Registry</en> memetakan path ke modul <en>remote</en> dan <en>loader runtime</en> mengambilnya.",
            "primary": true
          },
          {
            "id": "bu",
            "label": "Front end 1",
            "detail": "Repositori sendiri, dibangun terpisah dengan Rsbuild. <en>Remote</en> pertama yang terverifikasi di peramban: halaman aslinya tampil di dalam <en>shell</en>."
          },
          {
            "id": "stock",
            "label": "Front end 2",
            "detail": "Repositori terpisah. Direncanakan jadi <en>remote</en>, belum difederasi."
          },
          {
            "id": "b2b",
            "label": "Front end 3",
            "detail": "Repositori terpisah. Direncanakan jadi <en>remote</en>, belum difederasi."
          },
          {
            "id": "pos",
            "label": "Front end 4",
            "detail": "Repositori terpisah. Direncanakan jadi <en>remote</en>, belum difederasi."
          },
          {
            "id": "api",
            "label": "Backend inti",
            "detail": "<en>REST</en> dengan <en>header</en> token. <en>Shell</en> membaca token dan <en>remote</en> memanggil API dengannya."
          }
        ],
        "edges": [
          {
            "from": "flutter",
            "to": "shell",
            "label": "iframe"
          },
          {
            "from": "shell",
            "to": "bu",
            "label": "Module Federation"
          },
          {
            "from": "shell",
            "to": "stock",
            "optional": true
          },
          {
            "from": "shell",
            "to": "b2b",
            "optional": true
          },
          {
            "from": "shell",
            "to": "pos",
            "optional": true
          },
          {
            "from": "bu",
            "to": "api"
          },
          {
            "from": "shell",
            "to": "api"
          }
        ]
      },
      shotAlts: [],
      brandAlts: [],
    },
    {
      slug: "stokgent",
      name: "Stokgent",
      tagline: "Asisten multi-agen untuk pengelolaan suku cadang yang berjalan di peramban.",
      problem: "Mengelola stok toko suku cadang dengan aman lewat obrolan.",
      built: "Router meneruskan tiap permintaan ke agen spesialis, modelnya jalan di peramban, dan tiap perubahan stok butuh PIN.",
      stats: [
        {
          "value": "2",
          "label": "tahap: usul, lalu konfirmasi dengan PIN"
        },
        {
          "value": "1",
          "label": "panggilan basis data atomik menulis stok"
        },
        {
          "value": "0",
          "label": "penulisan stok oleh agen sendirian"
        }
      ],
      summary:
        "Skripsi saya, dibangun di sekitar toko suku cadang Prima Motor Volvo. Sebuah <en>router</en> meneruskan setiap permintaan ke agen yang sesuai, dan model bahasanya berjalan lokal di peramban lewat <en>WebGPU</en>.",
      role: "Penelitian dan pengembangan skripsi",
      status: "Sidang akhir sudah dilaksanakan pada 20 November 2026. Revisi sedang dikerjakan.",
      highlights: [
        "Agen <en>router</en>, <en>query</en>, transaksi, dan pemantauan.",
        "Model membaca bahasa; server yang memeriksa dan menjalankan.",
        "Perubahan stok butuh <en>PIN</en> staf, apa pun kata modelnya.",
      ],
      story: [
        {
          title: "Masalahnya",
          paragraphs: [
            "Toko mencatat stok dengan tangan di buku dan slip. Perpindahan barang antara gudang dan toko tidak konsisten, selisih stok pernah ditemukan, internet toko tidak stabil, dan satu komponen bisa cocok untuk beberapa model mobil.",
          ],
        },
        {
          title: "Cara membangunnya",
          points: [
            "Tiga lapis: <en>PWA</en>, agen yang berjalan di perangkat dengan <en>WebLLM</en>, dan Supabase untuk data.",
            "Empat agen. <en>Router</en> memilah setiap pesan menjadi pertanyaan, transaksi, atau di luar topik. Agen <en>query</en> hanya membaca. Agen transaksi hanya mengusulkan perubahan stok. Agen pemantauan sama sekali bukan <en>LLM</en>, hanya pemeriksaan titik pemesanan ulang yang terjadwal.",
            "Model hanya menafsirkan bahasa. Validasi, otorisasi, dan eksekusi berjalan di server dengan aturan yang pasti, dan <en>row-level security</en> menjadi pertahanan kedua.",
            "Ada tiga tingkat model yang turun otomatis bila <en>GPU</en> tidak sanggup menampung model bawaan.",
            "Saat <en>offline</en>, aplikasi bisa membaca dari <en>cache</en> tetapi sengaja tidak bisa mengantre penulisan.",
          ],
        },
        {
          title: "Cara pengerjaannya",
          paragraphs: [
            "<en>Commit</en> pertama pada 14 Juli 2026. Analisis lintas repositori menyusul pada 25 September, akses berbasis peran dan perangkat evaluasi pada akhir September, dan evaluasi resmi pada 9 Oktober. Antarmukanya pindah ke <en>shadcn</en> pada 2 Oktober.",
          ],
        },
        {
          title: "Hasil evaluasi resmi",
          paragraphs: [
            "Saya menjalankan 50 skenario di kedua mode dengan Qwen2.5-3B pada laptop Snapdragon, lalu membandingkan 44 skenario fungsional yang selesai di keduanya. <en>Macro F1</en> perutean sama-sama 0,979. Keberhasilan tugas 40 dari 44 untuk multi-agen dan 39 dari 44 untuk agen tunggal, yang secara statistik tidak berbeda (McNemar, p = 1,000). Pemeriksaan keamanan sistem lolos 6 dari 6 di kedua mode.",
            "Multi-agen lebih cepat: latensi median 98 detik dibanding 152 detik (Wilcoxon, p di bawah 0,001). Sampelnya kecil, jadi nilai p yang tinggi tidak membuktikan kedua mode setara. Latensi tetap menjadi titik lemah menjalankan model di peramban.",
          ],
        },
      ],
      lessons: [
        "<en>WebLLM</en> hanya mengizinkan parameter <en>tools</en> untuk beberapa model, jadi model lain butuh protokol <en>prompt</en> buatan saya sendiri.",
        "Windows beberapa kali mengatur ulang <en>driver</en> <en>GPU</en> di sebagian laptop. <en>AI</en> di perangkat berarti juga men-<en>debug</en> perangkat keras yang tidak kita kendalikan.",
        "Satu <en>run</en> bernilai nol karena <en>bug</en> pada ID bisnis saya, bukan karena modelnya, jadi <en>run</en> yang gagal belum tentu salah model.",
      ],
      flow: {
        "caption": "Cara perubahan stok dari <en>chat</en> diusulkan, dikonfirmasi, dan ditulis",
        "nodes": [
          {
            "id": "msg",
            "label": "Pesan staf",
            "detail": "Misalnya: sepuluh filter masuk ke gudang."
          },
          {
            "id": "router",
            "label": "Router",
            "detail": "Memilih agen transaksi untuk pesan yang mengubah stok."
          },
          {
            "id": "ta",
            "label": "Agen transaksi",
            "detail": "Menyusun perubahannya dan mengusulkannya. Tidak bisa menulis stok."
          },
          {
            "id": "stage1",
            "label": "update-stock",
            "detail": "Tahap satu. Rute memeriksa staf, mencatat niat di agent_audit_log berstatus tertunda, dan tidak mengubah stok."
          },
          {
            "id": "pin",
            "label": "PinConfirmDialog",
            "detail": "<en>Chat</en> menampilkan usulan dan meminta <en>PIN</en> staf.",
            "primary": true
          },
          {
            "id": "confirm",
            "label": "update-stock/confirm",
            "detail": "Tahap dua. Memeriksa ulang <en>PIN</en> (reconfirmPin), lalu menjalankan satu panggilan basis data atomik."
          },
          {
            "id": "db",
            "label": "Supabase",
            "detail": "Panggilan atomik itu menulis transaksi stok dan memperbarui stoknya."
          },
          {
            "id": "reject",
            "label": "reject",
            "detail": "Membatalkan dialog memanggil rute ini, yang menutup usulan tertunda. Aman dipanggil dua kali."
          }
        ],
        "edges": [
          {
            "from": "msg",
            "to": "router",
            "step": 1
          },
          {
            "from": "router",
            "to": "ta",
            "step": 2,
            "label": "transaksi"
          },
          {
            "from": "ta",
            "to": "stage1",
            "step": 3
          },
          {
            "from": "stage1",
            "to": "pin",
            "step": 4
          },
          {
            "from": "pin",
            "to": "confirm",
            "step": 5,
            "label": "PIN"
          },
          {
            "from": "confirm",
            "to": "db",
            "step": 6
          },
          {
            "from": "pin",
            "to": "reject",
            "optional": true,
            "label": "batal"
          }
        ]
      },
      architecture: {
        "caption": "Arsitektur Stokgent",
        "nodes": [
          {
            "id": "chat",
            "label": "ChatWindow",
            "detail": "Antarmuka <en>chat</en>. Menampilkan juga jejak proses untuk setiap jawaban."
          },
          {
            "id": "turn",
            "label": "runAgentTurnInner",
            "detail": "Menjalankan satu giliran di peramban: memilih jalur, memanggil <en>tool</en>, menyusun jawaban. Angka yang tampil berasal dari hasil basis data, bukan dari model.",
            "primary": true
          },
          {
            "id": "router",
            "label": "Router",
            "detail": "Memilih agen <en>query</en>, agen transaksi, atau penolakan di luar topik (router-step)."
          },
          {
            "id": "off",
            "label": "Penolakan",
            "detail": "Pesan di luar topik ditolak oleh kode (off-topic) dan tidak pernah sampai ke basis data."
          },
          {
            "id": "qa",
            "label": "Agen query",
            "detail": "Cek stok dan tren penjualan. Hanya <en>tool</en> baca."
          },
          {
            "id": "ta",
            "label": "Agen transaksi",
            "detail": "Barang masuk, keluar, dan transfer. Hanya mengusulkan perubahan."
          },
          {
            "id": "llm",
            "label": "WebLLM",
            "detail": "<en>Qwen</en> di <en>GPU</en> lokal lewat <en>WebGPU</en>, tiga tingkat (Saga, Ballad, Tanka)."
          },
          {
            "id": "cache",
            "label": "IndexedDB",
            "detail": "<en>Cache</en> <en>offline</en>. Pesan yang tertunda diantre dan dikirim ulang saat koneksi kembali."
          },
          {
            "id": "pin",
            "label": "PIN staf",
            "detail": "Setiap perubahan stok dari <en>chat</en> butuh <en>PIN</en> staf sebelum ditulis."
          },
          {
            "id": "api",
            "label": "Route handler",
            "detail": "Rute Next.js di bawah /api/agent/tools. Memeriksa staf (requireStaffRow) dan memakai klien admin."
          },
          {
            "id": "db",
            "label": "Supabase Postgres",
            "detail": "<en>Row-level security</en> per bisnis, ditambah log audit aksi agen."
          },
          {
            "id": "cron",
            "label": "Pemantau harian",
            "detail": "<en>Vercel Cron</en> pukul 06.00. Agen pemantau hanya membaca: menulis saran dan notifikasi, tidak pernah stok."
          }
        ],
        "edges": [
          {
            "from": "chat",
            "to": "turn"
          },
          {
            "from": "turn",
            "to": "router"
          },
          {
            "from": "router",
            "to": "qa",
            "label": "query"
          },
          {
            "from": "router",
            "to": "ta",
            "label": "transaksi"
          },
          {
            "from": "router",
            "to": "off",
            "label": "di luar topik"
          },
          {
            "from": "turn",
            "to": "llm",
            "optional": true,
            "label": "WebGPU"
          },
          {
            "from": "turn",
            "to": "cache",
            "optional": true
          },
          {
            "from": "qa",
            "to": "api",
            "label": "baca"
          },
          {
            "from": "ta",
            "to": "pin",
            "label": "usulan"
          },
          {
            "from": "pin",
            "to": "api",
            "label": "terkonfirmasi"
          },
          {
            "from": "api",
            "to": "db"
          },
          {
            "from": "cron",
            "to": "db",
            "optional": true
          }
        ]
      },
      shotAlts: ["Dialog konfirmasi PIN yang menanyakan apakah 10 unit filter oli masuk ke gudang, muncul sebelum stok berubah", "Dasbor admin dengan pendapatan hari ini, grafik tren pendapatan, serta menu stok, pemasok, dan riwayat aksi agen (data seed sintetis)"],
      brandAlts: [],
    },
    {
      slug: "notulax",
      name: "NotulaX",
      tagline: "Mengubah rekaman rapat menjadi catatan terstruktur dalam Bahasa Indonesia.",
      problem: "Rekaman rapat harus jadi notulen.",
      built: "Unggah rekaman, lalu dapat transkrip dan ringkasan poin utama.",
      stats: [
        {
          "value": "29 d",
          "label": "potongan audio"
        },
        {
          "value": "16 kHz",
          "label": "audio mono untuk Whisper"
        },
        {
          "value": "40-150",
          "label": "token pada ringkasan"
        }
      ],
      summary:
        "Proyek mata kuliah pemrosesan bahasa alami. Anda mengunggah rekaman rapat, sistem mentranskripsikan ucapannya, lalu merangkum poin-poin pembahasan.",
      role: "Perancangan dan pengembangan",
      status: "Proyek mata kuliah, selesai Juni 2025. Tidak ada evaluasi akurasi formal.",
      highlights: [
        "Whisper untuk pengenalan ucapan Bahasa Indonesia.",
        "IndoBART untuk ringkasan poin utama.",
        "<en>Front end</en> Streamlit di atas <en>back end</en> FastAPI.",
      ],
      story: [
        {
          title: "Masalahnya",
          paragraphs: [
            "Menulis notulen rapat dengan tangan itu lambat, dan ucapan Bahasa Indonesia sulit ditangani alat siap pakai: logat, kata tidak baku, dan campur kode antara Indonesia dan Inggris.",
          ],
        },
        {
          title: "Cara kerjanya",
          points: [
            "Halaman Streamlit mengunggah audio ke <en>endpoint</en> FastAPI yang mentranskripsikan dan merangkum dalam satu panggilan.",
            "Audio diubah menjadi <en>mono</en> 16 kHz dan dipotong per 29 detik untuk Whisper <en>large</en>, dipakai tanpa <en>fine-tuning</en>.",
            "Pembersihan dengan <en>regex</en> merapikan transkrip, lalu IndoBART v2 dengan 132 juta parameter menulis ringkasan memakai <en>beam search</en> dan panjang 40 sampai 150 token.",
            "Sistem berjalan di Google Colab lewat terowongan, dan hasilnya bisa diunduh sebagai berkas teks.",
          ],
        },
        {
          title: "Yang tidak dikerjakannya",
          paragraphs: [
            "Saya hanya menilai mutu dengan membaca hasilnya, jadi tidak ada skor <en>WER</en> atau <en>ROUGE</en> untuk dikutip. Keterbatasannya: memori besar, pembersihan kata pengisi yang lemah, panjang ringkasan yang tetap, tidak ada label pembicara, dan tidak ada mode waktu nyata.",
          ],
        },
      ],
      lessons: ["Langkah lanjutan yang saya catat: muat model secara <en>lazy</en>, coba Whisper yang lebih kecil atau terkuantisasi, <en>fine-tune</en> IndoBART, dan biarkan pengguna menyunting hasilnya."],
      flow: {
        caption: "Langkah dari audio rapat sampai ringkasan",
        nodes: [
          { id: "up", label: "Unggah audio", detail: "Lewat halaman Streamlit." },
          { id: "conv", label: "Mono 16 kHz, potongan 29 detik", detail: "Audio diubah lalu dipotong per 29 detik untuk Whisper." },
          { id: "asr", label: "Whisper large", primary: true, detail: "Ucapan menjadi teks, dipakai tanpa <en>fine-tuning</en> pada audio Bahasa Indonesia." },
          { id: "clean", label: "Pembersihan regex", detail: "Pembersihan dengan <en>regex</en> merapikan transkrip. Kata pengisi masih tertangani dengan lemah." },
          { id: "sum", label: "Ringkasan IndoBART", primary: true, detail: "IndoBART v2 menulis ringkasan dengan <en>beam search</en>, 40 sampai 150 token." },
          { id: "out", label: "Berkas teks", detail: "Hasilnya bisa diunduh sebagai berkas teks." },
        ],
        edges: [
          { from: "up", to: "conv", step: 1 },
          { from: "conv", to: "asr", step: 2 },
          { from: "asr", to: "clean", step: 3 },
          { from: "clean", to: "sum", step: 4 },
          { from: "sum", to: "out", step: 5 },
        ],
      },
      architecture: {
        "caption": "Arsitektur NotulaX",
        "nodes": [
          {
            "id": "ui",
            "label": "Halaman Streamlit",
            "detail": "Mengunggah audio dan menampilkan transkrip serta ringkasan dengan tombol unduh."
          },
          {
            "id": "api",
            "label": "Endpoint FastAPI",
            "detail": "Satu <en>endpoint</en>, transkripsi dan ringkasan. Memeriksa ekstensi berkas lalu menjalankan seluruh alurnya.",
            "primary": true
          },
          {
            "id": "audio",
            "label": "Persiapan audio",
            "detail": "<en>pydub</en> mengubah ke <en>mono</en> 16 kHz dan memotong per 29 detik."
          },
          {
            "id": "asr",
            "label": "Whisper large",
            "detail": "Mentranskripsikan tiap potongan, dipakai tanpa <en>fine-tuning</en> pada Bahasa Indonesia."
          },
          {
            "id": "sum",
            "label": "IndoBART v2",
            "detail": "Pembersihan <en>regex</en> menghapus kata berulang, lalu model menulis ringkasan: 40 sampai 150 token, 4 <en>beam</en>."
          },
          {
            "id": "colab",
            "label": "Colab dan ngrok",
            "detail": "Tempat sistem berjalan, dijangkau halaman lewat terowongan."
          }
        ],
        "edges": [
          {
            "from": "ui",
            "to": "api"
          },
          {
            "from": "api",
            "to": "audio"
          },
          {
            "from": "audio",
            "to": "asr"
          },
          {
            "from": "asr",
            "to": "sum"
          },
          {
            "from": "colab",
            "to": "api",
            "optional": true,
            "label": "terowongan"
          }
        ]
      },
      shotAlts: [],
      brandAlts: [],
    },
  ],
  experience: [
    {
      id: "pharos",
      role: "<en>Full-Stack Developer Intern</en>",
      org: "PT Inti Utama Solusindo (Pharos Group)",
      period: "Jan 2026 - Jan 2027",
      points: [
        "Mulai Januari 2026 di <en>front end</en> <en>Flutter</en> HealthyOne, sistem informasi klinik dengan apotek daring, lalu sejak pertengahan April pindah ke <en>React</en>, <en>Next.js</en>, dan <en>backend</en> <en>FastAPI</en>.",
        "Membuat <en>widget</en> <en>server-driven UI</en>, yaitu tata letak setiap layar datang sebagai <en>JSON</en> dari <en>backend</en>, dan memindahkan <en>widget</en> <en>Flutter</en> ke versi <en>Flutter</en> yang lebih baru.",
        "Sepanjang magang: 33 tugas perbaikan dan peningkatan <en>widget</en>, 16 modul dan layar <en>React</en> baru, dan 6 tugas menyelaraskan <en>front end</en> dengan <en>API backend</en>. <en>Dashboard</en> inventaris, yang butuh <en>endpoint</en> baru, adalah bagian yang ingin saya tunjukkan.",
        "Bekerja dengan OpenProject dan GitLab, lengkap dengan peninjauan <en>merge request</en>.",
        "Nilai evaluasi magang: 97,41 / 100.",
      ],
    },
    {
      id: "alleyway",
      role: "Pendiri dan pemilik usaha",
      org: "Alleyway Muse",
      period: "Feb 2024 - sekarang",
      points: [
        "Didirikan pada 26 Februari 2024 dan mulai menjual minuman ke mahasiswa Universitas Tarumanagara.",
        "Membawa lapak ke berbagai acara: <en>booth</en> pertama di I/O Festival pada Juni 2024, lalu Creative Boulevard pada September 2025, I/O Festival 2025 dan 2026, dan iNews Campus Connect pada 29 dan 30 September 2026.",
        "Merekrut dan mengelola kru penjual mahasiswa, serta menjalankan kampanye seperti promo pekan ujian dan roda putar hari jadi.",
        "Mengurus pengembangan produk, pemasok, inventaris, dan keuangan, serta merancang merek, foto, dan poster.",
        "Membangun perangkat lunak di baliknya, dari aplikasi web pertama sampai MuseUp OS. Kajian pengabdian masyarakat tentang promosi TikTok-nya oleh peneliti komunikasi Untar terbit di jurnal Serina Abdimas pada Agustus 2026.",
      ],
    },
    {
      id: "ibik",
      role: "Asisten Inkubator Bisnis dan Kerja Sama",
      org: "IBiK, Fakultas Teknologi Informasi, Universitas Tarumanagara",
      period: "Jan 2025 - Jan 2026",
      points: [
        "Membuat poster, video, dan konten promosi, serta mengelola media sosial unit.",
        "Mendukung <en>workshop</en>, seminar, dan pendampingan untuk <en>startup</en> mahasiswa, serta menyimpan catatan dan laporan program.",
      ],
    },
    {
      id: "committees",
      role: "Ketua proyek dan peran kepanitiaan",
      org: "DPM FTI, KMK Adhyatmaka, TEC",
      period: "2023 - 2025",
      points: [
        "Memimpin Legislative Training 2024 untuk DPM FTI: tim 27 orang dan 48 anggota baru.",
        "Wakil ketua proyek Pekan Suci 2025 di KMK Adhyatmaka, mengoordinasi 38 orang di 6 divisi.",
        "Sekretaris dan bendahara di beberapa acara KMK, serta peran publikasi dan dokumentasi di berbagai acara.",
      ],
    },
  ],
  education: [
    {
      id: "untar",
      school: "Universitas Tarumanagara",
      detail: "Teknik Informatika",
      period: "Agu 2023 - sekarang",
      note: "KMK Adhyatmaka, Dewan Perwakilan Mahasiswa Fakultas Teknologi Informasi (DPM FTI).",
    },
    {
      id: "sma23",
      school: "SMA Negeri 23 Jakarta",
      detail: "Sekolah menengah atas",
      period: "Jul 2020 - Jul 2023",
      note: "Rohkris, Paskibra, Language Club.",
    },
  ],
  skillGroups: [
    { id: "languages", label: "Bahasa pemrograman" },
    { id: "frameworks", label: "<en>Framework</en>" },
    { id: "data", label: "Data dan <en>cloud</en>" },
    { id: "tools", label: "Desain dan perkakas" },
  ],
};
