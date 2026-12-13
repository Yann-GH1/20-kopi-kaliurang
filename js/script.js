// 1. Siapkan wadah kosong untuk menampung data dari menu.json
let daftarMenu = [];

// Ambil data dari menu.json saat halaman dimuat
fetch("menu.json")
    .then((respone) => respone.json())
    .then((data) => {
        daftarMenu = data;
        segarkanTampilanMenu(); // Cetak kartu menu setelah data JSON selesai dibaca
    })
    .catch((error) => {
        console.error("Gagal memuat menu.json:", error)
    });

//2. Tangkap wadah menu dari HTML
const wadahMenu = document.getElementById("wadah-menu");
let kategoriSaatIni = "semua";
let keranjang = [];

//3. Fungsi untuk mencetak menu ke HTML
function tampilkanMenu(dataYangDitampilkan) {
    wadahMenu.innerHTML ="";

    // Looping setiap item menu
    dataYangDitampilkan.forEach((menu) => {
        const kartu = document.createElement("div");
        kartu.classList.add("kartu-menu");

        // Cek apakah menu ini sudah ada di keranjang
        const itemDiKeranjang = keranjang.find((item) => item.id === menu.id);

        //Jika sudah ada di keranjang, tampilakn tombol [- jumlah +], jika belum
        let tombolAksiHTML = "";
        if (itemDiKeranjang) {
            tombolAksiHTML = `
                <div class="kontrol-jumlah-menu">
                    <button type="button" onclick="ubahJumlahById(${menu.id}, -1)">-</button>
                    <span>${itemDiKeranjang.jumlah}</span>
                    <button type="button" onclick="ubahJumlahById(${menu.id}, 1)">+</button>
                </div>
            `;
        } else {
            tombolAksiHTML = `
                <button type="button" onclick="tambahKeKeranjang(${menu.id})">Tambah Ke Keranjang</button>
            `;
        }

        //Isi struktur dalam kartu
        kartu.innerHTML = `
            <h3>${menu.nama}</h3>
            <p>${menu.deskripsi}</p>
            <p>Harga: Rp ${(menu.harga * 1000).toLocaleString("id-ID")}</p>
            ${tombolAksiHTML}
        `;

        wadahMenu.appendChild(kartu);
    }); 
}

// Fungsi bantu untuk memperbarui tampilan menu sesuai filter kategori yang sedang aktif
function segarkanTampilanMenu() {
    if (kategoriSaatIni === "semua") {
        tampilkanMenu(daftarMenu);
    } else {
        const menuTersaring = daftarMenu.filter((menu) => menu.kategori === kategoriSaatIni);
        tampilkanMenu(menuTersaring);
    }
}

    // Jalankan fuingsi pertama kali saat halaman dibuka
    segarkanTampilanMenu(daftarMenu);

//4. Fitur FIlter Kategori Menu
const tombolKategori = document.querySelectorAll(".kategori-filter button");

tombolKategori.forEach((tombol) => {
    tombol.addEventListener("click", () => {
        kategoriSaatIni = tombol.getAttribute("data-filter");
        segarkanTampilanMenu();
    });
});
    

//5. Logika Keranjang Pesanan, Catatan Per Item, & Kalkulator Total
function tambahKeKeranjang(idMenu) {
    const menuDipilih = daftarMenu.find((item) => item.id === idMenu);
    const itemDiKeranjang = keranjang.find((item) => item.id === idMenu);

    if (itemDiKeranjang) {
        itemDiKeranjang.jumlah += 1;
    } else {
        // Tambahkan properti catatan kosong untuk tiap item
        keranjang.push({ ...menuDipilih, jumlah: 1, catatanItem: "" });
    }

    perbaruiTampilanKeranjang();
    segarkanTampilanMenu();
}

function ubahJumlahById(idMenu, perubahan) {
    const index = keranjang.findIndex((item) => item.id === idMenu);
    if (index === -1) return;

    if (keranjang[index].jumlah + perubahan >0) {
        keranjang[index].jumlah += perubahan;
    } else {
        keranjang.splice(index, 1);
    }

    perbaruiTampilanKeranjang();
    segarkanTampilanMenu();
}

function simpanCatatanItem(index, teksCatatan) {
    keranjang[index].catatanItem = teksCatatan;
}

function perbaruiTampilanKeranjang() {
    const daftarKeranjangEl = document.getElementById("daftar-keranjang");
    const totalHargaEl = document.getElementById("total-harga");

    daftarKeranjangEl.innerHTML = "";
    let totalBayar = 0;

    if (keranjang.length === 0) {
        daftarKeranjangEl.innerHTML = "<li>Belum ada pesanan yang dipilih</li>";
        totalHargaEl.textContent = "0";
        return;
    }
    keranjang.forEach((item, index) => {
        const subtotal = (item.harga *1000) * item.jumlah;
        totalBayar += subtotal;

        const li = document.createElement("li");
        li.classList.add("item-keranjang");
        li.innerHTML = `
            <div class="baris-atas-keranjang">
                <span><strong>${item.nama}</strong> - Rp ${subtotal.toLocaleString("id-ID")}</span>
                <div class="kontrol-jumlah">
                    <button type="button" onclick="ubahJumlahById(${item.id}, -1)">-</button>
                    <span>${item.jumlah}</span>
                    <button type="button" onclick="ubahJumlahById(${item.id}, 1)">+</button>
                </div>
            </div>
            <input
                type="text"
                class="input-catatan-item"
                placeholder="catatan menu ini... (misal: less sugar / es sedikit)..."
                value="${item.catatanItem}"
                oninput="simpanCatatanItem(${index}, this.value)"
            >
         `;
        daftarKeranjangEl.appendChild(li);
    });

    totalHargaEl.textContent = totalBayar.toLocaleString("id-ID");
}

//6. Fitur Kirim Rincian pesanan ke WhatsApp
const btnWhatsapp = document.getElementById("btn-whatsapp");

btnWhatsapp.addEventListener("click", () => {
    if (keranjang.length === 0) {
        alert("keranjang masih kosong! pilih menu terlebih dahulu.");
        return;
    }

    const namaPemesan = document.getElementById("nama-pemesan").value || "pelanggan";
    const catatan = document.getElementById("catatan-pesanan").value || "-";

    let teksPesan = `halo *20 Kopi Kaliurang*, saya mau pesan:\n\n`;
    let totalBayar = 0;

    keranjang.forEach((item, i) => {
        const subtotal = (item.harga * 1000) * item.jumlah;
        totalBayar += subtotal;
        teksPesan += `${i + 1}. ${item.nama} (${item.jumlah}x) = Rp${subtotal.toLocaleString("id-ID")}\n`;
        
        if (item.catatanItem.trim() !== "") {
            teksPesan += `  _Catatan: ${item.catatanItem}_\n`;
        }
    });

    teksPesan += `\n*Total Bayar: Rp ${totalBayar.toLocaleString("id-ID")}*\n`;
    teksPesan += `Nama Pemesan: ${namaPemesan}\n`;
    teksPesan += `No. Meja / catatan: ${catatan}`;

    const nomorTujuan = "/no wa";
    const urlWhatsApp = "https://wa.me" + nomorTujuan + "?text=" + encodeURIComponent(teksPesan);

    window.open(urlWhatsApp, "_blank");
});