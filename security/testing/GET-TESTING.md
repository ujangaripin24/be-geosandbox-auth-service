Untuk menguji parameter `?search=` (misalnya pada `GET /api/v1/users/get-all?page=1&size=10&search=john` atau `GET /api/v1/users/company/get-all?page=1&size=10&search=geo`), siapkan dulu file request `search.req` lalu jalankan `sqlmap` dengan menargetkan `-p search` dari level 1 sampai level 5. Pada dokumentasi `swagger.yaml` Anda, beberapa endpoint `?search=` lain (seperti pada GIS provinsi/kabupaten/point) memakai Elasticsearch/Redis, sehingga hasil *sqlmap* paling relevan pada endpoint yang query pencariannya menyentuh database SQL.

### 1. Siapkan File `search.req`

```http
GET /api/v1/users/get-all?page=1&size=10&search=john HTTP/1.1
Host: localhost:8000
Authorization: Bearer <TOKEN_JWT_ANDA>
Accept: application/json

```

*(Hapus baris `Authorization` jika endpoint yang Anda uji tidak memerlukan token.)*

### 2. Kode `sqlmap` Level 1 sampai 5 untuk Parameter `search`

* **Level 1 (Cek dasar cepat):**
```bash
sqlmap -r search.req -p search --level=1 --risk=1 --technique=BE --threads=1 --batch

```


* **Level 2 (Variasi boundary & payload lebih luas):**
```bash
sqlmap -r search.req -p search --level=2 --risk=1 --technique=BET --delay=0.5 --threads=1 --batch

```


* **Level 3 (Menambah boundary & risk 2 untuk kondisi OR):**
```bash
sqlmap -r search.req -p search --level=3 --risk=2 --technique=BET --delay=0.5 --threads=1 --batch

```


* **Level 4 (Eksplorasi boundary lebih dalam & time-based terukur):**
```bash
sqlmap -r search.req -p search --level=4 --risk=2 --technique=BET --time-sec=3 --delay=0.8 --threads=1 --batch

```


* **Level 5 (Pengujian paling menyeluruh / berat):**
```bash
sqlmap -r search.req -p search --level=5 --risk=3 --technique=BET --time-sec=3 --delay=1 --threads=1 --batch

```



### 3. Fungsi Tiap Flag / Opsi di `sqlmap`

| Flag / Opsi | Fungsi Singkat |
| --- | --- |
| `-r search.req` | Membaca request HTTP mentah (URL, query `?search=`, header) dari file. |
| `-p search` | Menentukan hanya parameter `search` yang diuji (mengabaikan `page` dan `size`). |
| `--level=1..5` | Mengatur kedalaman pengujian dan jumlah variasi *boundary* karakter (kutip, kurung, wildcard `%'`). |
| `--risk=1..3` | Mengatur tingkat risiko ekspresi *payload* (seperti kondisi `OR` atau *heavy query*). |
| `--technique=...` | Memilih teknik injeksi: `B` (Boolean-based blind), `E` (Error-based), `T` (Time-based blind), `U` (UNION), `S` (Stacked). |
| `--time-sec=3` | Menentukan durasi jeda (detik) saat menguji *time-based blind SQLi*. |
| `--delay=0.5` | Memberi jeda antar-request agar API Gateway, service, dan database lokal tidak terbebani. |
| `--threads=1` | Menjalankan 1 request paralel agar hasil lebih stabil dan mudah dipantau di log. |
| `--batch` | Menjalankan otomatis dengan jawaban default tanpa berhenti menunggu prompt interaktif. |
| `--ignore-code=...` | Mencegah `sqlmap` berhenti saat menerima kode status tertentu (misalnya `--ignore-code=401,403`). |
| `--tamper=...` | Memodifikasi bentuk *payload* (contoh `--tamper=space2comment`) untuk menguji respons terhadap filter karakter. |
| `--random-agent` | Mengacak header `User-Agent` pada tiap request. |

### 4. Cara Membaca Output: Tanda Rentan vs. Kuat

| Kondisi Backend | Ciri Output di `sqlmap` | Makna Praktis |
| --- | --- | --- |
| **Kuat / Aman (pada cakupan tes)** | Muncul `might not be injectable`, `does not seem to be injectable`, dan diakhiri `all tested parameters do not appear to be injectable`. | Tidak terindikasi SQLi pada `search` untuk teknik/level yang diuji (umumnya memakai *parameterized query* / ORM aman atau query diarahkan ke search engine/cache). |
| **Perlu Waspada / Ambigu** | Banyak muncul HTTP `429 (Too Many Requests)`, timeout acak, atau hasil *time-based* yang tidak stabil. | Kemungkinan *rate limiter* aktif atau beban lokal sedang tinggi; periksa log service sebelum menyimpulkan. |
| **Rentan (Injectable)** | Muncul pesan `parameter 'search' is vulnerable` atau `appears to be '... injectable'` (Boolean, Error-based, Time-based, atau UNION) beserta *payload* dan jenis DBMS. | Input `search` berhasil memengaruhi query/logika/waktu database; perlu diperbaiki memakai *parameterized query* dan validasi input. |