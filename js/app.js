
// Menyimpan nama data dan session pengguna
const KEY = "buskita_upgris_data";
const SESSION = "buskita_upgris_user";


// Mengambil data dari localStorage
function getData() {
    let d = JSON.parse(localStorage.getItem(KEY) || "null");

    // Jika data belum ada, membuat data awal
    if (!d) {
        let dt = n => {
            let x = new Date();
            x.setDate(x.getDate() + n);
            return x.toISOString().slice(0, 10);
        };

        d = {
            users: [
                {
                    id: "admin",
                    nama: "Admin BusKita",
                    email: "admin@buskita.id",
                    password: "admin123",
                    role: "admin"
                },
                {
                    id: "user",
                    nama: "Pengguna Demo",
                    email: "user@buskita.id",
                    password: "user123",
                    role: "user"
                }
            ],

            buses: [
                {
                    id: 1,
                    nama: "Bus Nanda Putra",
                    asal: "Semarang",
                    tujuan: "Jakarta",
                    tanggal: dt(1),
                    jam: "08:00",
                    harga: 250000,
                    kursi: 20
                },
                {
                    id: 2,
                    nama: "Bus Nanda Putra",
                    asal: "Semarang",
                    tujuan: "Yogyakarta",
                    tanggal: dt(1),
                    jam: "09:30",
                    harga: 95000,
                    kursi: 20
                },
                {
                    id: 3,
                    nama: "Bus Nanda Putra",
                    asal: "Jakarta",
                    tujuan: "Bandung",
                    tanggal: dt(2),
                    jam: "07:00",
                    harga: 125000,
                    kursi: 20
                }
            ],

            orders: []
        };

        saveData(d);
    }

    // Mengganti nama bus lama tanpa menghapus pesanan
    if (d && d.buses) {
        d.buses.forEach(function(bus) {
            bus.nama = "Bus Nanda Putra";
        });

        if (d.orders) {
            d.orders.forEach(function(order) {
                order.bus = "Bus Nanda Putra";
            });
        }

        saveData(d);
    }

    return d;
}


// Menyimpan data ke localStorage
function saveData(d) {
    localStorage.setItem(KEY, JSON.stringify(d));
}


// Mengecek pengguna yang sedang login
function currentUser() {
    return JSON.parse(sessionStorage.getItem(SESSION) || "null");
}


// Mengubah angka menjadi format rupiah
function rupiah(n) {
    return new Intl.NumberFormat("id-ID", {
        style: "currency",
        currency: "IDR",
        maximumFractionDigits: 0
    }).format(n);
}


// Mengamankan teks sebelum ditampilkan
function safe(s) {
    return String(s).replace(/[&<>"']/g, c => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    }[c]));
}


// Mengatur tombol navigasi
function updateNav() {
    let box = document.getElementById("navActions");
    let u = currentUser();

    if (box) {
        if (u) {
            box.innerHTML = `
                <span class="muted">Halo, ${safe(u.nama)}</span>
                <button class="btn btn-light" onclick="keluar()">
                    Keluar
                </button>
            `;
        } else {
            box.innerHTML = `
                <a class="btn btn-light" href="login.html">Masuk</a>
                <a class="btn btn-green" href="daftar.html">Daftar</a>
            `;
        }
    }
}


// Fungsi untuk keluar dari akun
function keluar() {
    sessionStorage.removeItem(SESSION);
    location.href = "beranda.html";
}


// Menampilkan jumlah jadwal di halaman utama
function renderHome() {
    let el = document.getElementById("totalJadwal");

    if (el) {
        el.textContent = getData().buses.length;
    }
}


// Mengatur pencarian jadwal bus
function initSearch() {
    let form = document.getElementById("searchForm");

    if (!form) {
        return;
    }

    let d = getData();

    // Mengambil daftar kota dari jadwal bus
    let cities = [
        ...new Set(d.buses.flatMap(b => [b.asal, b.tujuan]))
    ].sort();

    let a = document.getElementById("asal");
    let t = document.getElementById("tujuan");

    // Membuat pilihan kota pada dropdown
    let opts = '<option value="">Pilih kota</option>' +
        cities.map(c => `<option>${safe(c)}</option>`).join("");

    a.innerHTML = opts;
    t.innerHTML = opts;

    if (cities.includes("Semarang")) {
        a.value = "Semarang";
    }

    // Mengatur tanggal keberangkatan
    let date = document.getElementById("tanggal");

    date.min = new Date().toISOString().slice(0, 10);
    date.value = date.min;

    showBuses(d.buses);

    // Menjalankan pencarian ketika tombol ditekan
    form.addEventListener("submit", e => {
        e.preventDefault();

        if (a.value === t.value) {
            alert("Kota asal dan tujuan harus berbeda.");
            return;
        }

        let list = getData().buses.filter(b =>
            b.asal === a.value &&
            b.tujuan === t.value &&
            b.tanggal === date.value
        );

        showBuses(list);
    });
}


// Menampilkan hasil pencarian bus
function showBuses(list) {
    let wrap = document.getElementById("hasilBus");

    if (!wrap) {
        return;
    }

    document.getElementById("jumlahHasil").textContent =
        list.length + " jadwal ditemukan";

    if (list.length) {
        wrap.innerHTML = list.map(b => {

            // Menghitung kursi yang sudah dipesan
            let taken = getData().orders
                .filter(o => o.busId === b.id && o.status !== "Dibatalkan")
                .flatMap(o => o.seats);

            return `
                <article class="card bus-card">
                    <h3>${safe(b.nama)}</h3>

                    <span class="muted">Bus antarkota · AC</span>

                    <div class="bus-route">
                        <div>
                            <strong>${safe(b.asal)}</strong>
                            <small>${safe(b.tanggal)}</small>
                        </div>

                        <span class="route-arrow">→</span>

                        <div>
                            <strong>${safe(b.tujuan)}</strong>
                            <small>${safe(b.jam)} WIB</small>
                        </div>
                    </div>

                    <div class="bus-bottom">
                        <div>
                            <span class="price">${rupiah(b.harga)}</span>
                            <div class="muted">
                                ${b.kursi - taken.length} kursi tersedia
                            </div>
                        </div>

                        <button class="btn btn-green"
                            onclick="bookBus(${b.id})">
                            Pesan
                        </button>
                    </div>
                </article>
            `;
        }).join("");

    } else {
        wrap.innerHTML = `
            <div class="empty">
                Jadwal tidak ditemukan. Silakan coba rute atau tanggal lain.
            </div>
        `;
    }
}


// Memesan tiket bus
function bookBus(id) {
    let u = currentUser();

    if (!u) {
        alert("Silakan login terlebih dahulu.");
        location.href = "login.html";
        return;
    }

    let d = getData();
    let b = d.buses.find(x => x.id === id);

    // Mengambil kursi yang sudah dipesan
    let taken = d.orders
        .filter(o => o.busId === id && o.status !== "Dibatalkan")
        .flatMap(o => o.seats);

    // Membuat daftar kursi yang masih tersedia
    let available = Array.from(
        { length: b.kursi },
        (_, i) => "A" + (i + 1)
    ).filter(s => !taken.includes(s));

    if (!available.length) {
        alert("Kursi sudah penuh.");
        return;
    }

    // Memilih nomor kursi
    let chosen = prompt(
        "Kursi tersedia: " + available.join(", ") +
        "\nKetik nomor kursi, contoh A1"
    );

    if (!chosen) {
        return;
    }

    chosen = chosen.trim().toUpperCase();

    if (!available.includes(chosen)) {
        alert("Nomor kursi tidak tersedia atau salah.");
        return;
    }

    // Membuat data pesanan baru
    let order = {
        id: "BK" + Date.now().toString().slice(-7),
        userId: u.id,
        nama: u.nama,
        busId: b.id,
        bus: b.nama,
        asal: b.asal,
        tujuan: b.tujuan,
        tanggal: b.tanggal,
        jam: b.jam,
        seats: [chosen],
        total: b.harga,
        status: "Menunggu konfirmasi"
    };

    d.orders.push(order);
    saveData(d);

    alert("Pesanan berhasil dibuat. Kode pesanan: " + order.id);

    location.href = "pesanan-saya.html";
}


// Menampilkan pesanan milik pengguna
function renderOrders() {
    let el = document.getElementById("daftarPesanan");

    if (!el) {
        return;
    }

    let u = currentUser();

    if (!u) {
        el.innerHTML = `
            <div class="empty">
                Kamu belum login.
                <a href="login.html" style="color:#176b4a;font-weight:bold">
                    Masuk terlebih dahulu
                </a>
                untuk melihat pesanan.
            </div>
        `;

        return;
    }

    let orders = getData().orders.filter(o => o.userId === u.id);

    if (orders.length) {
        el.innerHTML = orders.map(o => `
            <div class="card booking-card">
                <div>
                    <h3>${safe(o.asal)} → ${safe(o.tujuan)}</h3>

                    <p>
                        ${safe(o.bus)} · ${safe(o.tanggal)} ·
                        ${safe(o.jam)} WIB
                    </p>

                    <p>
                        Kode: ${safe(o.id)} ·
                        Kursi: ${safe(o.seats.join(", "))}
                    </p>
                </div>

                <div class="booking-right">
                    <strong>${rupiah(o.total)}</strong>
                    <span class="status">${safe(o.status)}</span>
                </div>
            </div>
        `).join("");

    } else {
        el.innerHTML = `
            <div class="empty">
                Belum ada pesanan tiket.
            </div>
        `;
    }
}


// Menjalankan fungsi setelah halaman selesai dimuat
document.addEventListener("DOMContentLoaded", () => {

    getData();
    updateNav();
    renderHome();
    initSearch();
    renderOrders();


    // Proses login pengguna
    let lf = document.getElementById("loginForm");

    if (lf) {
        lf.addEventListener("submit", e => {
            e.preventDefault();

            let d = getData();

            let u = d.users.find(x =>
                x.email === document.getElementById("email").value
                    .trim()
                    .toLowerCase() &&
                x.password === document.getElementById("password").value
            );

            if (!u) {
                alert("Email atau password salah.");
                return;
            }

            sessionStorage.setItem(SESSION, JSON.stringify(u));

            location.href = u.role === "admin"
                ? "admin.html"
                : "beranda.html";
        });
    }


    // Proses pendaftaran akun baru
    let rf = document.getElementById("registerForm");

    if (rf) {
        rf.addEventListener("submit", e => {
            e.preventDefault();

            let d = getData();

            let email = document.getElementById("email")
                .value.trim().toLowerCase();

            if (d.users.some(x => x.email === email)) {
                alert("Email sudah terdaftar.");
                return;
            }

            let u = {
                id: "u" + Date.now(),
                nama: document.getElementById("nama").value.trim(),
                email: email,
                password: document.getElementById("password").value,
                role: "user"
            };

            d.users.push(u);

            saveData(d);

            sessionStorage.setItem(SESSION, JSON.stringify(u));

            alert("Pendaftaran berhasil.");

            location.href = "beranda.html";
        });
    }
});
