// 1. Siapkan wadah kosong untuk menampung data dari menu.json
let daftarMenu = [];

// Ambil data dari menu.json saat halaman dimuat
fetch("menu.json")
    .then((response) => response.json())
    .then((data) => {
        daftarMenu = data;
        segarkanTampilanMenu();
    })
    .catch((error) => {
        console.error("Gagal memuat menu.json:", error);
    });

// 2. Tangkap wadah menu dari HTML
const wadahMenu = document.getElementById("wadah-menu");
let kategoriSaatIni = "semua";
let keranjang = [];

// 3. Fungsi untuk mencetak menu ke HTML
function tampilkanMenu(dataYangDitampilkan) {
    wadahMenu.innerHTML = "";

    dataYangDitampilkan.forEach((menu) => {
        const kartu = document.createElement("div");
        kartu.classList.add("kartu-menu");

        let tombolAksiHTML = "";
        if (menu.varian) {
            tombolAksiHTML = `
                <button type="button" onclick="bukaModalVarian(${menu.id})">Pilih Varian & Pesan</button>
            `;
        } else {
            const kodeItem = `${menu.id}-default`;
            const itemDiKeranjang = keranjang.find((item) => item.kodeItem === kodeItem);

            if (itemDiKeranjang) {
                tombolAksiHTML = `
                    <div class="kontrol-jumlah-menu">
                        <button type="button" onclick="ubahJumlah('${kodeItem}', -1)">-</button>
                        <span>${itemDiKeranjang.jumlah}</span>
                        <button type="button" onclick="ubahJumlah('${kodeItem}', 1)">+</button>
                    </div>
                `;
            } else {
                tombolAksiHTML = `
                    <button type="button" onclick="tambahKeKeranjang(${menu.id}, null, ${menu.harga})">Tambah ke Keranjang</button>
                `;
            }
        }

        const labelHarga = menu.varian
            ? `Mulai Rp ${(menu.harga * 1000).toLocaleString("id-ID")}`
            : `Rp ${(menu.harga * 1000).toLocaleString("id-ID")}`;

        kartu.innerHTML = `
            <h3>${menu.nama}</h3>
            <p>${menu.deskripsi}</p>
            <p>Harga: ${labelHarga}</p>
            <div id="aksi-menu-${menu.id}">
                ${tombolAksiHTML}
            </div>
        `;

        wadahMenu.appendChild(kartu);
    });
}

function segarkanTampilanMenu() {
    if (kategoriSaatIni === "semua") {
        tampilkanMenu(daftarMenu);
    } else {
        const menuTersaring = daftarMenu.filter((menu) => menu.kategori === kategoriSaatIni);
        tampilkanMenu(menuTersaring);
    }
}

// 4. Fitur Filter Kategori Menu
const tombolKategori = document.querySelectorAll(".kategori-filter button");

tombolKategori.forEach((tombol) => {
    tombol.addEventListener("click", () => {
        kategoriSaatIni = tombol.getAttribute("data-filter");
        segarkanTampilanMenu();
    });
});

// Fitur Popup Modal Pilihan Hot / Ice
function bukaModalVarian(idMenu) {
    const menu = daftarMenu.find((item) => item.id === idMenu);
    if (!menu || !menu.varian) return;

    document.getElementById("modal-nama-menu").textContent = menu.nama;
    const wadahPilihan = document.getElementById("wadah-pilihan-varian");
    wadahPilihan.innerHTML = "";

    const daftarHarga = Object.values(menu.varian);
    const hargaDasar = Math.min(...daftarHarga);

    for (const [namaVarian, hargaVarian] of Object.entries(menu.varian)) {
        const selisih = hargaVarian - hargaDasar;
        const teksSelisih = selisih > 0 ? ` (+Rp ${(selisih * 1000).toLocaleString("id-ID")})` : "";

        const btn = document.createElement("button");
        btn.type = "button";
        btn.classList.add("btn-opsi-varian");
        btn.innerHTML = `
            <span>${namaVarian}${teksSelisih}</span>
            <strong>Rp ${(hargaVarian * 1000).toLocaleString("id-ID")}</strong>
        `;
        btn.onclick = () => {
            tambahKeKeranjang(menu.id, namaVarian, hargaVarian);
            tutupModalVarian();
        };
        wadahPilihan.appendChild(btn);
    }

    document.getElementById("modal-varian").classList.remove("hidden");
}

function tutupModalVarian() {
    document.getElementById("modal-varian").classList.add("hidden");
}

// 5. Logika Keranjang Pesanan, Catatan Per Item, & Kalkulator Total
function tambahKeKeranjang(idMenu, namaVarian, hargaFinal) {
    const menuDipilih = daftarMenu.find((item) => item.id === idMenu);
    const kodeItem = namaVarian ? `${idMenu}-${namaVarian}` : `${idMenu}-default`;
    const namaTampil = namaVarian ? `${menuDipilih.nama} (${namaVarian})` : menuDipilih.nama;

    const itemDiKeranjang = keranjang.find((item) => item.kodeItem === kodeItem);

    if (itemDiKeranjang) {
        itemDiKeranjang.jumlah += 1;
    } else {
        keranjang.push({
            kodeItem: kodeItem,
            id: idMenu,
            nama: namaTampil,
            harga: hargaFinal,
            jumlah: 1,
            catatanItem: ""
        });
    }

    perbaruiTampilanKeranjang();
    if (!namaVarian) segarkanTampilanMenu();
}

function ubahJumlah(kodeItem, perubahan) {
    const index = keranjang.findIndex((item) => item.kodeItem === kodeItem);
    if (index === -1) return;

    const adalahMenuTanpaVarian = kodeItem.endsWith("-default");

    if (keranjang[index].jumlah + perubahan > 0) {
        keranjang[index].jumlah += perubahan;
    } else {
        keranjang.splice(index, 1);
    }

    perbaruiTampilanKeranjang();
    if (adalahMenuTanpaVarian) segarkanTampilanMenu();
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
        const subtotal = (item.harga * 1000) * item.jumlah;
        totalBayar += subtotal;

        const li = document.createElement("li");
        li.classList.add("item-keranjang");
        li.innerHTML = `
            <div class="baris-atas-keranjang">
                <span><strong>${item.nama}</strong> - Rp ${subtotal.toLocaleString("id-ID")}</span>
                <div class="kontrol-jumlah">
                    <button type="button" onclick="ubahJumlah('${item.kodeItem}', -1)">-</button>
                    <span>${item.jumlah}</span>
                    <button type="button" onclick="ubahJumlah('${item.kodeItem}', 1)">+</button>
                </div>
            </div>
            <input
                type="text"
                class="input-catatan-item"
                placeholder="Catatan menu ini (misal: less sugar / es sedikit)..."
                value="${item.catatanItem}"
                oninput="simpanCatatanItem(${index}, this.value)"
            >
        `;
        daftarKeranjangEl.appendChild(li);
    });

    totalHargaEl.textContent = totalBayar.toLocaleString("id-ID");
}

// 6. Fitur Kirim Rincian Pesanan ke WhatsApp
const btnWhatsapp = document.getElementById("btn-whatsapp");

btnWhatsapp.addEventListener("click", () => {
    if (keranjang.length === 0) {
        alert("Keranjang masih kosong! Pilih menu terlebih dahulu.");
        return;
    }

    const namaPemesan = document.getElementById("nama-pemesan").value || "Pelanggan";
    const catatan = document.getElementById("catatan-pesanan").value || "-";

    let teksPesan = `Halo *20 Kopi Kaliurang*, saya mau pesan:\n\n`;
    let totalBayar = 0;

    keranjang.forEach((item, i) => {
        const subtotal = (item.harga * 1000) * item.jumlah;
        totalBayar += subtotal;
        teksPesan += `${i + 1}. ${item.nama} (${item.jumlah}x) = Rp ${subtotal.toLocaleString("id-ID")}\n`;

        if (item.catatanItem.trim() !== "") {
            teksPesan += `   _Catatan: ${item.catatanItem}_\n`;
        }
    });

    teksPesan += `\n*Total Bayar: Rp ${totalBayar.toLocaleString("id-ID")}*\n`;
    teksPesan += `Nama Pemesan: ${namaPemesan}\n`;
    teksPesan += `No. Meja / Tipe: ${catatan}`;

    const nomorTujuan = "/6281355350583";
    const urlWhatsApp = "https://wa.me" + nomorTujuan + "?text=" + encodeURIComponent(teksPesan);

    window.open(urlWhatsApp, "_blank");
});

// 7. Cek Status Jam Buka Otomatis (07.00 - 23.00)
function cekStatusBuka() {
    const statusEl = document.getElementById("status-toko");
    if (!statusEl) return;

    const jamSekarang = new Date().getHours();
    const jamBuka = 7;   // 07.00 pagi
    const jamTutup = 23; // 23.00 malam

    if (jamSekarang >= jamBuka && jamSekarang < jamTutup) {
        statusEl.textContent = "● Sedang Buka";
        statusEl.classList.add("status-buka");
    } else {
        statusEl.textContent = "● Tutup";
        statusEl.classList.add("status-tutup");
    }
}

cekStatusBuka();
