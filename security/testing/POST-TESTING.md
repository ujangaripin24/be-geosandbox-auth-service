Berikut daftar perintah `sqlmap` dari **level 1 sampai 5** untuk menguji `login.req` (parameter `email`), penjelasan fungsi tiap flag, serta tanda output saat parameter **rentan** vs **kuat / tidak terindikasi rentan**.

### 1. Kode `sqlmap` Level 1 sampai Level 5 (`login.req`)

* **Level 1 (Cek dasar cepat):**
```bash
sqlmap -r login.req -p email --ignore-code=401 --level=1 --risk=1 --technique=BE --threads=1 --batch

```


* **Level 2 (Variasi boundary & payload lebih luas):**
```bash
sqlmap -r login.req -p email --ignore-code=401 --level=2 --risk=1 --technique=BET --delay=0.5 --threads=1 --batch

```


* **Level 3 (Menambah boundary & risk 2 untuk kondisi OR):**
```bash
sqlmap -r login.req -p email --ignore-code=401 --level=3 --risk=2 --technique=BET --delay=0.5 --threads=1 --batch

```


* **Level 4 (Eksplorasi boundary lebih dalam & time-based terukur):**
```bash
sqlmap -r login.req -p email --ignore-code=401 --level=4 --risk=2 --technique=BET --time-sec=3 --delay=0.8 --threads=1 --batch

```


* **Level 5 (Pengujian paling menyeluruh / berat):**
```bash
sqlmap -r login.req -p email --ignore-code=401 --level=5 --risk=3 --technique=BET --time-sec=3 --delay=1 --threads=1 --batch

```



---

### 2. Fungsi Tiap Flag / Opsi di `sqlmap`

| Flag / Opsi | Fungsi Singkat |
| --- | --- |
| `-r login.req` | Membaca request HTTP mentah (method, path, header, body JSON) dari file. |
| `-p email` | Menentukan parameter spesifik yang diuji (`email` saja, atau pisahkan koma seperti `"email,password"`). |
| `--ignore-code=401` | Mencegah `sqlmap` berhenti otomatis ketika server mengembalikan HTTP `401 Unauthorized`. |
| `--level=1..5` | Mengatur kedalaman pengujian (jumlah *payload* dan variasi karakter *boundary* seperti tanda kutip/kurung; default `1`, maks `5`). |
| `--risk=1..3` | Mengatur tingkat risiko *payload* (risk lebih tinggi menguji ekspresi yang lebih agresif seperti `OR` atau *heavy query*; default `1`, maks `3`). |
| `--technique=...` | Memilih teknik injeksi: `B` (Boolean-based blind), `E` (Error-based), `T` (Time-based blind), `U` (UNION query), `S` (Stacked queries). |
| `--time-sec=3` | Menetapkan target waktu jeda (detik) untuk mendeteksi *time-based blind SQLi*. |
| `--delay=0.5` | Memberi jeda antar-request agar tidak membanjiri API Gateway, service, atau *message broker*. |
| `--threads=1` | Membatasi jumlah *thread* paralel (1 *thread* paling aman untuk menjaga stabilitas lingkungan lokal). |
| `--batch` | Menjalankan `sqlmap` tanpa berhenti menunggu konfirmasi interaktif (`[Y/n]`), memakai jawaban default. |
| `--tamper=...` | Mengubah bentuk *payload* (misalnya `--tamper=space2comment`) untuk menguji respons terhadap filter karakter/WAF. |
| `--random-agent` | Mengacak *header* `User-Agent` pada tiap request. |

---

### 3. Cara Membaca Output: Tanda Rentan vs. Kuat

| Kondisi Backend | Ciri Output di `sqlmap` | Makna Praktis |
| --- | --- | --- |
| **Kuat / Aman (pada cakupan tes)** | Muncul `heuristic (basic) test shows that ... might not be injectable`, `does not seem to be injectable`, dan diakhiri `all tested parameters do not appear to be injectable`. | Tidak ditemukan indikasi SQL injection pada parameter dan teknik yang diuji (umumnya karena *parameterized query* / ORM yang aman atau validasi input sebelum query). |
| **Perlu Waspada / Ambigu** | Banyak muncul HTTP `429 (Too Many Requests)`, *timeout* acak, atau pesan statistik *time-based* yang tidak konsisten. | Bisa berarti *rate limiter* membatasi request atau server lokal sedang sibuk—bukan berarti ada SQLi; pastikan delay/stabilitas sebelum menyimpulkan. |
| **Rentan (Injectable)** | Muncul pesan seperti `parameter 'JSON email' is vulnerable` atau `appears to be 'Boolean-based blind' injectable` / `'... error-based' injectable` / `'Time-based blind' injectable`, disertai *payload* spesifik dan tipe DBMS. | Input berhasil memengaruhi struktur/logika/waktu query database; perlu segera diperbaiki dengan *parameterized query* / validasi ketat dan dicek alurnya di kode Express.js. |

Untuk endpoint `POST /api/v1/auth/login`, perintah-perintah tersebut **sudah cukup** sebagai pengujian SQL injection otomatis standar dengan `sqlmap`—apalagi Anda sudah menguji hingga `--level=3 --risk=2` dan hasilnya konsisten bersih. Menjalankan level 4–5 pada endpoint login sebenarnya opsional, karena dampaknya ke log dan antrean `user_login_history` di RabbitMQ cukup ramai sementara peluang menemukan SQLi baru di `email`/`password` setelah level 3 teruji aman relatif kecil.

Untuk pertanyaan kedua: **tidak semua endpoint metode `POST` di `swagger.yaml` cocok atau efektif diuji langsung dengan pola perintah yang sama.**

### 1. Endpoint `POST` yang Cocok Pakai Pola Request JSON (`-r`)

Endpoint `POST` yang menerima *body* JSON dan memproses field-nya ke query/validasi bisa memakai pola serupa (dengan menyesuaikan nama parameter `-p` dan menambahkan header `Authorization: Bearer <token>` jika endpoint-nya terproteksi):

* **Auth Service:** `/api/v1/auth/register`, `/api/v1/auth/resend-activation`, `/api/v1/auth/forgot-password`, `/api/v1/auth/reset-password` (dan `/api/v1/auth/refresh-token` jika memakai body `refreshToken`).
* **User & Company:** `/api/v1/user/create-address`, `/api/v1/users/company/create`.
* **GIS (PostGIS):** `/api/v1/gis/point/add`, `/api/v1/gis/folder-project/create`, `/api/v1/gis/project-geo/create`, `/api/v1/gis/geometry-project/add`, `/api/v1/gis/multi-geom/create`, serta `/api/v1/gis/point/direction-multiple-point` (POST).

### 2. Endpoint `POST` yang Perlu Penyesuaian atau Kurang Cocok untuk `sqlmap` Standar

* **Upload File (`multipart/form-data`):** Seperti `/api/v1/gis/provinsi/import`, `/api/v1/gis/kabupaten/import`, dan `/api/v1/gis/point/upload-csv` tidak memakai body JSON biasa, melainkan upload file (GeoJSON/CSV). `sqlmap` standar kurang pas untuk menguji isi file secara otomatis; pengujiannya lebih cocok lewat payload uji di file/CSV/GeoJSON atau analisis kode *parser*-nya.
* **Logout / Endpoint Tanpa Input Database:** Seperti `/api/v1/auth/logout` (lebih fokus ke penghapusan refresh token di Redis & cookie) tidak punya parameter input SQL yang signifikan untuk di-fuzz dengan `sqlmap`.

### 3. Hal yang Perlu Diubah Saat Pindah ke `POST` Lain

* **Ganti `-p` sesuai field JSON** pada endpoint tersebut (misalnya `-p name,address` pada `/api/v1/users/company/create` atau `-p name_place,kode_kabupaten` pada `/api/v1/gis/point/add`).
* **Sertakan `Authorization: Bearer <token>**` di dalam file `.req` jika endpoint mewajibkan login.
* **Sesuaikan `--ignore-code**` jika endpoint mengembalikan status validasi/otorisasi tertentu (misalnya `400` atau `403`) saat pengujian.