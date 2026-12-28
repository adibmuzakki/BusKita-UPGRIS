
// Mengecek apakah pengguna sudah login sebagai admin
function adminPage() {
    let u = currentUser();

    if (!u || u.role !== "admin") {
        alert("Login menggunakan akun admin.");
        location.href = "login.html";
        return;
    }

    drawAdmin();
}


// Menampilkan data statistik, jadwal bus, dan pesanan
function drawAdmin() {
    let d = getData();

    // Menampilkan statistik admin
    document.getElementById("stats").innerHTML = `
        <div class="card">
            <span class="muted">Jumlah jadwal</span>
            <strong>${d.buses.length}</strong>
        </div>

        <div class="card">
            <span class="muted">Jumlah pesanan</span>
            <strong>${d.orders.length}</strong>
        </div>

        <div class="card">
            <span class="muted">Total nilai pesanan</span>
            <strong>
                ${rupiah(
                    d.orders
                        .filter(o => o.status !== "Dibatalkan")
                        .reduce((a, o) => a + o.total, 0)
                )}
            </strong>
        </div>
    `;


    // Menampilkan daftar jadwal bus
    document.getElementById("busRows").innerHTML = d.buses
        .map(b => `
            <tr>
                <td>${safe(b.nama)}</td>
                <td>${safe(b.asal)} → ${safe(b.tujuan)}</td>
                <td>${safe(b.tanggal)}</td>
                <td>${safe(b.jam)}</td>
                <td>${rupiah(b.harga)}</td>
                <td>
                    <button class="btn danger" onclick="deleteBus(${b.id})">
                        Hapus
                    </button>
                </td>
            </tr>
        `)
        .join("");


    // Menampilkan daftar pesanan pelanggan
    document.getElementById("orderRows").innerHTML = d.orders
        .map(o => `
            <tr>
                <td>${safe(o.id)}</td>
                <td>${safe(o.nama)}</td>
                <td>${safe(o.asal)} → ${safe(o.tujuan)}</td>
                <td>${safe(o.seats.join(","))}</td>
                <td>${rupiah(o.total)}</td>
                <td>${safe(o.status)}</td>
                <td>
                    <button
                        class="btn btn-light"
                        onclick="changeStatus('${o.id}', 'Dikonfirmasi')">
                        Konfirmasi
                    </button>

                    <button
                        class="btn danger"
                        onclick="changeStatus('${o.id}', 'Dibatalkan')">
                        Batalkan
                    </button>
                </td>
            </tr>
        `)
        .join("") || `
            <tr>
                <td colspan="7">Belum ada pesanan.</td>
            </tr>
        `;
}


// Menghapus jadwal bus
function deleteBus(id) {
    if (!confirm("Hapus jadwal ini?")) {
        return;
    }

    let d = getData();

    // Memeriksa apakah jadwal sudah memiliki transaksi
    if (d.orders.some(o => o.busId === id)) {
        alert("Jadwal sudah memiliki transaksi, tidak bisa dihapus.");
        return;
    }

    d.buses = d.buses.filter(b => b.id !== id);

    saveData(d);
    drawAdmin();
}


// Mengubah status pesanan
function changeStatus(id, status) {
    let d = getData();

    let o = d.orders.find(x => x.id === id);

    if (o) {
        o.status = status;

        saveData(d);
        drawAdmin();
    }
}


// Menjalankan program setelah halaman selesai dimuat
document.addEventListener("DOMContentLoaded", () => {

    if (!document.getElementById("busForm")) {
        return;
    }

    adminPage();


    // Menambahkan jadwal bus baru
    document.getElementById("busForm").addEventListener("submit", e => {
        e.preventDefault();

        let d = getData();

        let b = {
            id: Date.now(),
            nama: namaBus.value.trim(),
            asal: kotaAsal.value.trim(),
            tujuan: kotaTujuan.value.trim(),
            tanggal: tglBus.value,
            jam: jamBus.value,
            harga: Number(hargaBus.value),
            kursi: Number(kursiBus.value)
        };


        // Memeriksa kota asal dan tujuan
        if (b.asal.toLowerCase() === b.tujuan.toLowerCase()) {
            alert("Kota asal dan tujuan harus berbeda.");
            return;
        }


        // Menyimpan jadwal baru
        d.buses.push(b);

        saveData(d);

        e.target.reset();

        drawAdmin();

        alert("Jadwal berhasil ditambahkan.");
    });
});
