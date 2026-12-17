/**
 * MODUL ADMIN: admin-backgrounds.js
 * Pengaturan Background Halaman TV (Khusus Super Admin)
 * Mendukung konversi otomatis URL Google Drive & sinkronisasi realtime ke seluruh slide TV
 */

const BACKGROUND_SLIDE_PAGES = [
    { slug: 'all', title: 'Background Global Default (Semua Halaman)', icon: 'fa-globe', badge: 'GLOBAL FALLBACK', desc: 'Jika diisi, berlaku untuk semua halaman TV yang belum diatur background khususnya.' },
    { slug: 'utama', title: 'Halaman Utama (Jadwal Sholat)', icon: 'fa-mosque', badge: 'slides/utama.html', desc: 'Default: BG1.webp' },
    { slug: 'infaq', title: 'Program Infaq & Wakaf', icon: 'fa-hand-holding-usd', badge: 'slides/infaq.html', desc: 'Default: Rotasi BGR-0 s/d BGR-5' },
    { slug: 'keuangan', title: 'Laporan Keuangan Kas Utama', icon: 'fa-coins', badge: 'slides/keuangan.html', desc: 'Default: Rotasi BGR-0 s/d BGR-5' },
    { slug: 'keuangan-summary', title: 'Ringkasan Grafik Keuangan', icon: 'fa-chart-pie', badge: 'slides/keuangan-summary.html', desc: 'Default: Rotasi BGR-0 s/d BGR-5' },
    { slug: 'jumat', title: 'Petugas Sholat Jum\'at', icon: 'fa-pray', badge: 'slides/jumat.html', desc: 'Default: bg_jumat.webp' },
    { slug: 'kas-jumat', title: 'Laporan Kas Jum\'at', icon: 'fa-file-invoice-dollar', badge: 'slides/kas-jumat.html', desc: 'Default: bg_jumat.webp' },
    { slug: 'kajian', title: 'Jadwal Kajian Rutin', icon: 'fa-book-open', badge: 'slides/kajian.html', desc: 'Default: Tema Gelap Emerald' },
    { slug: 'agenda-rutin', title: 'Agenda Rutin Masjid', icon: 'fa-calendar-check', badge: 'slides/agenda-rutin.html', desc: 'Default: Rotasi BGR-0 s/d BGR-5' },
    { slug: 'pengumuman', title: 'Pengumuman & Warta Masjid', icon: 'fa-bullhorn', badge: 'slides/pengumuman.html', desc: 'Default: Rotasi BGR-0 s/d BGR-5' },
    { slug: 'ambulance', title: 'Layanan Mobil Ambulance', icon: 'fa-ambulance', badge: 'slides/ambulance.html', desc: 'Default: Rotasi BGR-0 s/d BGR-5' },
    { slug: 'qris', title: 'QRIS Donasi & Infaq', icon: 'fa-qrcode', badge: 'slides/qris.html', desc: 'Default: Rotasi BGR-0 s/d BGR-5' },
    { slug: 'slide', title: 'Galeri Informasi & Dokumentasi', icon: 'fa-images', badge: 'slides/slide.html', desc: 'Default: Rotasi BGR-0 s/d BGR-5' },
    { slug: 'undangan', title: 'Undangan Eksternal', icon: 'fa-envelope-open-text', badge: 'slides/undangan.html', desc: 'Default: Rotasi BGR-0 s/d BGR-5' },
    { slug: 'hikmah', title: 'Mutiara Hikmah & Hadits', icon: 'fa-star-and-crescent', badge: 'slides/hikmah.html', desc: 'Default: Rotasi BGR-0 s/d BGR-5' },
    { slug: 'yasin', title: 'Surat Yaasiin (Malam Jum\'at)', icon: 'fa-book-quran', badge: 'slides/yasin.html', desc: 'Default: Tema Gelap Malam Jum\'at' },
    { slug: 'ramadhan', title: 'Jadwal & Info Ramadhan', icon: 'fa-moon', badge: 'slides/ramadhan.html', desc: 'Default: Tema Ramadhan' },
    { slug: 'qurban', title: 'Laporan Hewan Qurban', icon: 'fa-kaaba', badge: 'slides/qurban.html', desc: 'Default: Tema Qurban' },
    { slug: 'idul-fitri', title: 'Sholat Idul Fitri', icon: 'fa-mosque', badge: 'slides/idul-fitri.html', desc: 'Default: bg_idul_fitri.webp' },
    { slug: 'idul-adha', title: 'Sholat Idul Adha', icon: 'fa-mosque', badge: 'slides/idul-adha.html', desc: 'Default: bg_idul_adha.webp' },
    { slug: 'live-mekah', title: 'Siaran Langsung Makkah', icon: 'fa-video', badge: 'slides/live-mekah.html', desc: 'Default: kaabah.webp' },
    { slug: 'live-madinah', title: 'Siaran Langsung Madinah', icon: 'fa-video', badge: 'slides/live-madinah.html', desc: 'Default: Nabawi.webp' },
    { slug: 'live-mimbar', title: 'Siaran Langsung Mimbar', icon: 'fa-broadcast-tower', badge: 'slides/live-mimbar.html', desc: 'Default: Tema Mimbar' }
];

let cachedSlideBackgroundsMap = {};

function convertBackgroundDriveUrl(url) {
    if (window.SupabaseDB && typeof SupabaseDB.convertGoogleDriveImageUrl === 'function') {
        return SupabaseDB.convertGoogleDriveImageUrl(url);
    }
    if (!url || typeof url !== 'string') return '';
    const trimmed = url.trim();
    const match = trimmed.match(/\/file\/d\/([a-zA-Z0-9_-]+)/) || trimmed.match(/[?&]id=([a-zA-Z0-9_-]+)/);
    if (match && match[1]) return `https://lh3.googleusercontent.com/d/${match[1]}`;
    return trimmed;
}

function parseBackgroundUrlsText(rawText) {
    if (!rawText || typeof rawText !== 'string') return [];
    return rawText
        .split(/[\n,]+/)
        .map(s => convertBackgroundDriveUrl(s))
        .filter(Boolean);
}

function updateBackgroundPreviewItem(slug) {
    const inputEl = document.getElementById(`bgInput_${slug}`);
    const previewWrap = document.getElementById(`bgPreview_${slug}`);
    if (!inputEl || !previewWrap) return;

    const urls = parseBackgroundUrlsText(inputEl.value);
    if (urls.length === 0) {
        previewWrap.innerHTML = `<div class="d-flex align-items-center justify-content-center h-100 text-muted" style="font-size:11px; text-align:center; padding:6px;">Menggunakan<br>Background Bawaan</div>`;
        return;
    }

    const firstUrl = urls[0].replace(/"/g, '&quot;').replace(/'/g, '&#039;');
    const countBadge = urls.length > 1
        ? `<span class="badge badge-info position-absolute" style="bottom:4px; right:4px; font-size:10px;">+${urls.length - 1} rotasi</span>`
        : '';

    previewWrap.innerHTML = `
        <img src="${firstUrl}" alt="Preview ${slug}" style="width:100%; height:100%; object-fit:cover; border-radius:6px;"
             onerror="this.parentElement.innerHTML='<div class=\\'text-danger p-1 text-center\\' style=\\'font-size:10.5px; line-height:1.2;\\'><i class=\\'fas fa-exclamation-triangle\\'></i><br>Gagal muat.<br>Pastikan akses Drive Publik!</div>';">
        ${countBadge}
    `;
}

function normalizeBackgroundInputField(slug) {
    const inputEl = document.getElementById(`bgInput_${slug}`);
    if (!inputEl) return;
    const urls = parseBackgroundUrlsText(inputEl.value);
    inputEl.value = urls.join('\n');
    updateBackgroundPreviewItem(slug);
}

function resetSingleBackgroundPage(slug) {
    const inputEl = document.getElementById(`bgInput_${slug}`);
    if (inputEl) {
        inputEl.value = '';
        updateBackgroundPreviewItem(slug);
    }
}

async function renderBackgroundSettingsView(forceRefresh = false) {
    const currentUser = (typeof AdminAuth !== 'undefined') ? AdminAuth.getCurrentUser() : null;
    if (!currentUser || currentUser.role !== 'admin') return;

    const container = document.getElementById('backgroundsListContainer');
    if (!container) return;

    try {
        if (window.SupabaseDB && typeof SupabaseDB.getSlideBackgrounds === 'function') {
            cachedSlideBackgroundsMap = await SupabaseDB.getSlideBackgrounds(forceRefresh);
        }
    } catch (e) {
        console.warn('Gagal memuat konfigurasi background:', e);
    }

    const html = BACKGROUND_SLIDE_PAGES.map(page => {
        const savedList = Array.isArray(cachedSlideBackgroundsMap[page.slug]) ? cachedSlideBackgroundsMap[page.slug] : [];
        const textVal = savedList.join('\n');
        const isGlobal = page.slug === 'all';
        const borderStyle = isGlobal ? 'border: 2px solid #f59e0b; background: #fffbeb;' : 'border: 1px solid #e2e8f0; background: #ffffff;';

        return `
            <div class="col-12 col-lg-6 mb-3">
                <div class="p-3 rounded shadow-sm h-100" style="${borderStyle} border-radius: 12px;">
                    <div class="d-flex justify-content-between align-items-start mb-2">
                        <div>
                            <div class="font-weight-bold text-dark" style="font-size: 14px;">
                                <i class="fas ${page.icon} ${isGlobal ? 'text-warning' : 'text-success'} mr-1"></i>
                                ${page.title}
                            </div>
                            <div class="text-muted" style="font-size: 11px;">
                                <span class="badge ${isGlobal ? 'badge-warning text-dark' : 'badge-light border'} mr-1">${page.badge}</span>
                                ${page.desc}
                            </div>
                        </div>
                        <button type="button" class="btn btn-xs btn-outline-secondary" onclick="resetSingleBackgroundPage('${page.slug}')" title="Kosongkan & Pakai Default" style="font-size: 11px; padding: 2px 8px;">
                            <i class="fas fa-undo mr-1"></i>Reset
                        </button>
                    </div>
                    <div class="d-flex align-items-stretch" style="gap: 10px;">
                        <div class="flex-grow-1">
                            <textarea id="bgInput_${page.slug}" class="form-control form-control-sm" rows="2"
                                placeholder="Tempel link Google Drive (atau beberapa link dipisah baris baru untuk rotasi)..."
                                onblur="normalizeBackgroundInputField('${page.slug}')"
                                oninput="updateBackgroundPreviewItem('${page.slug}')"
                                style="font-size: 12px; font-family: monospace; resize: vertical;">${textVal}</textarea>
                        </div>
                        <div id="bgPreview_${page.slug}" class="position-relative border rounded bg-light flex-shrink-0"
                             style="width: 112px; height: 64px; overflow: hidden;">
                        </div>
                    </div>
                </div>
            </div>
        `;
    }).join('');

    container.innerHTML = `<div class="row">${html}</div>`;
    BACKGROUND_SLIDE_PAGES.forEach(page => updateBackgroundPreviewItem(page.slug));
}

async function simpanPengaturanBackground() {
    const currentUser = (typeof AdminAuth !== 'undefined') ? AdminAuth.getCurrentUser() : null;
    if (!currentUser || currentUser.role !== 'admin') {
        if (typeof Swal !== 'undefined') {
            Swal.fire('Akses Ditolak', 'Menu Pengaturan Background hanya untuk Super Admin.', 'error');
        }
        return;
    }

    const newConfig = {};
    BACKGROUND_SLIDE_PAGES.forEach(page => {
        const inputEl = document.getElementById(`bgInput_${page.slug}`);
        if (!inputEl) return;
        const urls = parseBackgroundUrlsText(inputEl.value);
        inputEl.value = urls.join('\n');
        updateBackgroundPreviewItem(page.slug);
        if (urls.length > 0) {
            newConfig[page.slug] = urls;
        }
    });

    const btn = document.getElementById('btnSaveBackgrounds');
    const origHtml = btn ? btn.innerHTML : '';
    if (btn) {
        btn.disabled = true;
        btn.innerHTML = '<i class="fas fa-spinner fa-spin mr-1"></i> Menyimpan...';
    }

    try {
        let ok = false;
        if (window.SupabaseDB && typeof SupabaseDB.saveSlideBackgrounds === 'function') {
            ok = await SupabaseDB.saveSlideBackgrounds(newConfig);
        }
        cachedSlideBackgroundsMap = newConfig;

        if (typeof Swal !== 'undefined') {
            Swal.fire({
                icon: ok ? 'success' : 'warning',
                title: ok ? 'Background Tersimpan & Tersinkron!' : 'Tersimpan di Lokal (Cloud Tertunda)',
                text: ok
                    ? 'Background halaman TV berhasil diperbarui dan langsung disinkronkan secara realtime ke Smart TV.'
                    : 'Pengaturan disimpan lokal, namun sinkronisasi ke Supabase Cloud tertunda. Periksa koneksi internet.',
                timer: 2600,
                showConfirmButton: false
            });
        }
    } catch (err) {
        console.error('Gagal menyimpan background:', err);
        if (typeof Swal !== 'undefined') {
            Swal.fire('Gagal Menyimpan', err.message || 'Terjadi kesalahan saat menyimpan background.', 'error');
        }
    } finally {
        if (btn) {
            btn.disabled = false;
            btn.innerHTML = origHtml;
        }
    }
}

window.renderBackgroundSettingsView = renderBackgroundSettingsView;
window.simpanPengaturanBackground = simpanPengaturanBackground;
window.normalizeBackgroundInputField = normalizeBackgroundInputField;
window.updateBackgroundPreviewItem = updateBackgroundPreviewItem;
window.resetSingleBackgroundPage = resetSingleBackgroundPage;
