API PRODUCT REQUIREMENT DOCUMENT

(PRD)

SYSTEM INTEGRATION &amp; DATA CONSUMPTION SPECS
Website Portofolio Personal Statis Modern (Tanpa CMS)

Versi Dokumen: 1.0
Target Lingkungan: Client-Side (React JS + Vite) &amp; Third-Party Edge Services
Tanggal Pembuatan: 3 Juni 2026

1. Arsitektur Komunikasi Data (Overview)
   Aplikasi ini berjalan di atas arsitektur Serverless Static Delivery. Tidak ada server API
   internal mandiri yang perlu dibangun menggunakan Laravel atau Express.js secara terpisah
   di sisi infrastruktur sendiri. Komunikasi data pada aplikasi ini secara tegas dibagi menjadi 2
   layer utama:
    Internal Local Data Reading (Mock API Layer): Komponen React JS membaca
   arsitektur struktur berkas JSON lokal secara asinkronus menggunakan standard modular
   call, memformat keluaran seolah-olah melakukan fetch ke RESTful server API riil.
   Metode ini menjamin kompatibilitas penuh dan skalabilitas tinggi jika di masa mendatang
   project bermigrasi ke database dinamis.
    External Transactional API Layer: Menggunakan layanan API pihak ketiga eksternal
   yang terpercaya berbasis enkripsi HTTPS POST untuk menangani siklus pengiriman
   pesan dari formulir kontak publik secara aman.
2. Spesifikasi Endpoint Konten Lokal (Local Mock API)
   Komponen utama aplikasi React akan mengonsumsi berkas data lokal (data.json) secara
   terpusat melalui fungsi hook internal atau mekanisme import asset file.
   2.1 Endpoint Simulasi: Ambil Seluruh Data Konten Portofolio
   · Resource Location: /public/data/portfolioData.json (atau local asset module)
   · Method Simulative: GET
   · Content-Type: application/json

{
&quot;status&quot;: &quot;success&quot;,
&quot;code&quot;: 200,
&quot;data&quot;: {
&quot;profile&quot;: {

&quot;name&quot;: &quot;string&quot;,
&quot;role&quot;: &quot;string&quot;,
&quot;bio&quot;: &quot;string&quot;,
&quot;cv_file_path&quot;: &quot;string (Relative URL path)&quot;,
&quot;socials&quot;: {
&quot;github&quot;: &quot;string (URL)&quot;,
&quot;linkedin&quot;: &quot;string (URL)&quot;,
&quot;email&quot;: &quot;string (Email Address)&quot;
}
},
&quot;skills&quot;: [
{
&quot;name&quot;: &quot;string&quot;,
&quot;category&quot;: &quot;string (Frontend | Backend | Database | Tools)&quot;
}
],
&quot;experiences&quot;: [
{
&quot;company&quot;: &quot;string&quot;,
&quot;role&quot;: &quot;string&quot;,
&quot;period&quot;: &quot;string&quot;,
&quot;achievements&quot;: [
&quot;string&quot;
]
}
],
&quot;projects&quot;: [
{
&quot;title&quot;: &quot;string&quot;,
&quot;description&quot;: &quot;string&quot;,
&quot;category&quot;: &quot;string (Web | Mobile | UI/UX)&quot;,
&quot;image&quot;: &quot;string (Relative URL path to WebP/AVIF file)&quot;,
&quot;tech_stack&quot;: [&quot;string&quot;],
&quot;github_url&quot;: &quot;string (URL | null)&quot;,
&quot;demo_url&quot;: &quot;string (URL | null)&quot;
}
]
}
}

3. Spesifikasi Integrasi API Pihak Ketiga (Third-Party Form
   API)
   Untuk memproses entri data dari formulir kontak tanpa memerlukan manajemen backend
   server internal, sistem memanfaatkan integrasi API Endpoint pihak ketiga eksternal seperti
   Formspree, FormSubmit, atau Web3Forms.
   3.1 Endpoint Kirim Pesan Kontak (Contact Form Submission)
   · API Gateway Endpoint: https://formspree.io/f/{your_form_id} ATAU
   https://api.web3forms.com/submit

· HTTP Method: POST
· Content-Type: application/json

Field Tipe Data Aturan Validasi Keterangan
access_key String Required (khusus
Web3Forms)

Token kredensial API
unik yang diberikan
oleh penyedia layanan.

name String Required, Min 3
karakter, No HTML

Nama lengkap
pengirim pesan.

email String Required, Valid Email

Format

Alamat email aktif
pengirim untuk
keperluan
korespondensi
lanjutan.

message String Required, Min 10
karakter, Max 1000

Konten isi pesan atau
penawaran kerja yang
diajukan pengunjung.

3.2 Contoh Payload Request (JSON)
{
&quot;access_key&quot;: &quot;YOUR_WEB3FORMS_ACCESS_KEY&quot;,
&quot;name&quot;: &quot;Alexander&quot;,
&quot;email&quot;: &quot;alexander@example.com&quot;,
&quot;message&quot;: &quot;Halo Andika, saya tertarik dengan portofolio Anda dan ingin
mendiskusikan proyek pengembangan aplikasi Android.&quot;
}

3.3 Spesifikasi Penanganan Respon API (Response Handling)
Aplikasi Frontend React diwajibkan untuk mengelola status penanganan respon guna
menjaga interaktivitas antarmuka (User Experience):
 Skenario Sukses (HTTP 200/201 OK): Menampilkan notifikasi UI berupa Toast/Modal
Alert berisi pesan sukses (&#39;Pesan Berhasil Dikirim!&#39;), serta memicu fungsi pembersihan
input form (reset form state).
 Skenario Gagal (HTTP 400/500 Series): Menangkap error log, membatalkan animasi
loading, dan menyajikan baris teks peringatan merah di bawah form kontak (&#39;Gagal
mengirim pesan, silakan periksa kembali data Anda&#39;).

4. Integrasi Deep Link &amp; URI Scheme (WhatsApp Direct
   Link)
   Selain formulir berbasis API, tautan komunikasi instan langsung diintegrasikan
   menggunakan standardisasi URI Link Scheme dari WhatsApp Enterprise API dengan
   spesifikasi teknis sebagai berikut:
    Format URL Scheme: https://wa.me/{nomor_telepon_anda}?text={encoded_string}
    Mekanisme Trigger: Dijalankan menggunakan anchor tag HTML (&lt;a href=&#39;...&#39;&gt;) dengan
   properti target=&#39;\_blank&#39; pada React.
    Aturan Encoding Teks: Karakter spasi wajib dikonversi menjadi %20 melalui built-in
   JavaScript function encodeURIComponent().
    Template Pesan Default: &quot;Halo Andika, saya telah melihat website portofolio Anda dan
   ingin berbicara mengenai peluang kerja sama.&quot;
5. Kebutuhan Non-Fungsional API Statis &amp; Keamanan
    Zero Payload Latency: Seluruh pemuatan aset berkas data.json lokal wajib dikompilasi
   pada saat proses bundling build time oleh perkakas Vite, sehingga menghasilkan
   kecepatan respon pembacaan data 0 ms (instantaneous).
    CORS Policy Protection: Pada dashboard penyedia layanan form pihak ketiga,
   whitelist domain wajib dikonfigurasikan secara ketat agar hanya menerima request origin
   dari URL hosting produksi (seperti Vercel atau Netlify Anda).
    Client-Side Input Sanitization API: Sebelum data payload POST dikirimkan ke server
   API pihak ketiga, fungsi handler JavaScript wajib melakukan sanitasi preventif (XSS
   Filter) untuk membersihkan string dari karakter spesial injeksi seperti &lt;, &gt;, /, dan &amp;.
