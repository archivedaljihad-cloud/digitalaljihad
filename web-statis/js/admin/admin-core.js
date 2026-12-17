/**
 * MODUL ADMIN: admin-core.js
 * Digital Signage Masjid Jami' Al-Jihad
 * Versi: aljihad-signage-v5.8.46
 */

        // 1. Verifikasi Autentikasi Pengguna saat halaman dimuat
        var currentUser = null;
        var cachedKasData = [];
        var cachedAmbData = [];
        var cachedRotationPages = [];
        var cachedQurbanData = [];
        var cachedProgramInfaq = [];
        var cachedDonasiInfaq = [];
        var cachedPengeluaranInfaq = [];
        var selectedProgramInfaqId = null;
        var cachedQrisList = [];
        var uploadedQrisBase64 = null;

        // ==========================================
        // GLOBAL FORMATTER & VALIDASI JAM 24H (HH:MM)
        // ==========================================
        window.formatJam24H = function(input) {
            if (!input) return;
            let v = input.value.replace(/[^0-9]/g, '');
            if (v.length > 4) v = v.substring(0, 4);
            if (v.length >= 3) {
                let jam = parseInt(v.substring(0, 2), 10);
                let menit = parseInt(v.substring(2, 4), 10);
                if (jam > 23) jam = 23;
                let jamStr = jam < 10 ? '0' + jam : '' + jam;
                if (v.length === 3) {
                    input.value = jamStr + ':' + v.substring(2, 3);
                } else {
                    if (menit > 59) menit = 59;
                    let menitStr = menit < 10 ? '0' + menit : '' + menit;
                    input.value = jamStr + ':' + menitStr;
                }
            } else if (v.length === 2) {
                let jam = parseInt(v, 10);
                if (jam > 23) jam = 23;
                input.value = (jam < 10 ? '0' + jam : '' + jam);
            } else {
                input.value = v;
            }
        };

        window.validateJam24H = function(input, fallbackVal) {
            if (!input) return;
            let val = input.value.trim();
            const regex = /^([01]?[0-9]|2[0-3]):[0-5][0-9]$/;
            if (!regex.test(val)) {
                let digits = val.replace(/[^0-9]/g, '');
                if (digits.length === 4) {
                    let h = parseInt(digits.substring(0, 2), 10);
                    let m = parseInt(digits.substring(2, 4), 10);
                    if (h > 23) h = 23;
                    if (m > 59) m = 59;
                    input.value = (h < 10 ? '0' + h : '' + h) + ':' + (m < 10 ? '0' + m : '' + m);
                } else if (digits.length === 2) {
                    let h = parseInt(digits, 10);
                    if (h > 23) h = 23;
                    input.value = (h < 10 ? '0' + h : '' + h) + ':00';
                } else {
                    input.value = fallbackVal || input.getAttribute('placeholder') || input.defaultValue || '00:00';
                }
            }
            if (input._flatpickr) {
                try { input._flatpickr.setDate(input.value, false); } catch(e) {}
            }
        };

        window.bukaTimePicker = function(inputId) {
            const el = document.getElementById(inputId);
            if (!el) return;
            if (el._flatpickr) {
                el._flatpickr.open();
            } else {
                el.focus();
            }
        };

        window.init24HourTimepickers = function() {
            if (typeof flatpickr !== 'undefined') {
                flatpickr(".timepicker-24", {
                    enableTime: true,
                    noCalendar: true,
                    dateFormat: "H:i",
                    time_24hr: true,
                    allowInput: true,
                    minuteIncrement: 1,
                    onClose: function(selectedDates, dateStr, instance) {
                        if (dateStr && instance.input) {
                            window.validateJam24H(instance.input);
                        }
                    }
                });
            }
        };

        document.addEventListener('DOMContentLoaded', function() {
            setTimeout(function() {
                if (typeof window.init24HourTimepickers === 'function') {
                    window.init24HourTimepickers();
                }
            }, 100);
        });

        // Master List Resmi Seluruh 18 Halaman Layar Display TV Masjid Jami' Al-Jihad
        const MASTER_ROTATION_PAGES = [
            { order: 1, name: 'Jadwal Sholat 5 Waktu', path: 'slides/utama.html', url: 'slides/utama.html', page: '/utama-embed', category: 'Utama / Sholat', category_color: 'primary', active: true },
            { order: 2, name: 'Laporan Kas Masjid', path: 'slides/keuangan.html', url: 'slides/keuangan.html', page: '/keuangan-embed', category: 'Keuangan', category_color: 'success', active: true },
            { order: 3, name: 'Petugas Sholat Jum\'at', path: 'slides/jumat.html', url: 'slides/jumat.html', page: '/jumat-embed', category: 'Jum\'at', category_color: 'warning text-dark', active: true },
            { order: 4, name: 'Agenda Rutin', path: 'slides/pengumuman.html', url: 'slides/pengumuman.html', page: '/pengumuman-embed', category: 'Agenda Rutin', category_color: 'info', active: true },
            { order: 5, name: 'Grafik Arus Kas', path: 'slides/keuangan-summary.html', url: 'slides/keuangan-summary.html', page: '/keuangan-summary-embed', category: 'Keuangan', category_color: 'success', active: true },
            { order: 6, name: 'QRIS Donasi & Infaq', path: 'slides/qris.html', url: 'slides/qris.html', page: '/qris-embed', category: 'Donasi', category_color: 'danger', active: true },
            { order: 7, name: 'Galeri Informasi & Dokumentasi', path: 'slides/slide.html', url: 'slides/slide.html', page: '/slide-embed', category: 'Dokumentasi', category_color: 'info', active: true },
            { order: 8, name: 'Kas Layanan Ambulance', path: 'slides/ambulance.html', url: 'slides/ambulance.html', page: '/ambulance-embed', category: 'Ambulance', category_color: 'danger', active: true },
            { order: 9, name: 'Program Donasi Infaq', path: 'slides/infaq.html', url: 'slides/infaq.html', page: '/infaq-embed', category: 'Infaq', category_color: 'success', active: true },
            { order: 10, name: 'Mutiara Hadits & Hikmah', path: 'slides/hikmah.html', url: 'slides/hikmah.html', page: '/hikmah-embed', category: 'Dakwah AI', category_color: 'dark', active: true },
            { order: 11, name: 'Penerimaan Hewan Qurban', path: 'slides/qurban.html', url: 'slides/qurban.html', page: '/qurban-embed', category: 'Idul Adha', category_color: 'warning text-dark', active: true },
            { order: 12, name: 'Surat Yaasiin 83 Ayat', path: 'slides/yasin.html', url: 'slides/yasin.html', page: '/yasin-embed', category: 'Ibadah', category_color: 'primary', active: true },
            { order: 13, name: 'Live TV Makkah (Masjidil Haram)', path: 'slides/live-mekah.html', url: 'slides/live-mekah.html', page: '/live-mekah-embed', category: 'Live TV', category_color: 'danger', active: true },
            { order: 14, name: 'Live TV Madinah (Masjid Nabawi)', path: 'slides/live-madinah.html', url: 'slides/live-madinah.html', page: '/live-madinah-embed', category: 'Live TV', category_color: 'success', active: true },
            { order: 15, name: 'Live CCTV Mimbar Khutbah', path: 'slides/live-mimbar.html', url: 'slides/live-mimbar.html', page: '/live-mimbar-embed', category: 'CCTV Mimbar', category_color: 'warning text-dark', active: true },
            { order: 16, name: 'Petugas Sholat Idul Fitri', path: 'slides/idul-fitri.html', url: 'slides/idul-fitri.html', page: '/idul-fitri-embed', category: 'Hari Raya', category_color: 'info', active: false },
            { order: 17, name: 'Petugas Sholat Idul Adha', path: 'slides/idul-adha.html', url: 'slides/idul-adha.html', page: '/idul-adha-embed', category: 'Hari Raya', category_color: 'info', active: false },
            { order: 18, name: 'Semarak Ramadhan & Kas Tromol', path: 'slides/ramadhan.html', url: 'slides/ramadhan.html', page: '/ramadhan-embed', category: 'Ramadhan', category_color: 'warning text-dark', active: true },
            { order: 19, name: 'Pengajian Rutin Malam Ahad', path: 'slides/kajian.html', url: 'slides/kajian.html', page: '/kajian-embed', category: 'Kajian', category_color: 'success', active: true },
            { order: 20, name: "Maklumat & Kas Jum'at (Khusus Jum'at)", path: 'slides/kas-jumat.html', url: 'slides/kas-jumat.html', page: '/kas-jumat-embed', category: "Jum'at", category_color: 'warning text-dark', active: true }
        ];

        // Helper untuk ekstrak canonical key dari URL/Path/Page slide (contoh: 'slides/utama.html' -> 'utama')
        function getCanonicalSlideKey(str) {
            if (!str) return '';
            return str.toLowerCase()
                .replace(/^https?:\/\/[^\/]+/, '') // buang domain jika ada
                .replace(/^\//, '')                 // buang leading slash
                .replace(/^slides\//, '')           // buang folder slides/
                .replace(/-embed$/, '')             // buang akhiran -embed
                .replace(/\.html$/, '')             // buang akhiran .html
                .trim();
        }

        // Normalisasi array rotasi agar ke-19 halaman dijamin 100% selalu ada & TIDAK AKAN PERNAH DUPLIKAT
        function normalizeRotationPages(input) {
            let list = input;
            if (typeof list === 'string') {
                try { list = JSON.parse(list); } catch (e) { list = null; }
            }
            if (!Array.isArray(list) || list.length === 0) {
                return JSON.parse(JSON.stringify(MASTER_ROTATION_PAGES));
            }

            const result = [];
            const seenKeys = new Set();

            // 1. Masukkan item dari input yang cocok dengan master (Hanya 1x per slide unik)
            list.forEach(item => {
                if (!item) return;
                const rawKey = getCanonicalSlideKey(item.path || item.url || item.page || item.name || '');
                const master = MASTER_ROTATION_PAGES.find(m => {
                    return getCanonicalSlideKey(m.url) === rawKey || getCanonicalSlideKey(m.page) === rawKey;
                });

                if (master) {
                    const masterKey = getCanonicalSlideKey(master.url);
                    if (!seenKeys.has(masterKey)) {
                        seenKeys.add(masterKey);
                        result.push({
                            order: result.length + 1,
                            name: master.name,
                            title: master.name,
                            path: master.url,
                            url: master.url,
                            page: master.page,
                            category: master.category,
                            category_color: master.category_color,
                            active: (item.active !== false)
                        });
                    }
                }
            });

            // 2. Tambahkan sisa halaman master yang belum ada di input
            MASTER_ROTATION_PAGES.forEach(m => {
                const masterKey = getCanonicalSlideKey(m.url);
                if (!seenKeys.has(masterKey)) {
                    seenKeys.add(masterKey);
                    result.push({
                        order: result.length + 1,
                        name: m.name,
                        title: m.name,
                        path: m.url,
                        url: m.url,
                        page: m.page,
                        category: m.category,
                        category_color: m.category_color,
                        active: m.active
                    });
                }
            });

            // 3. Batasi dan beri nomor urut rapi tepat 1..18
            return result.slice(0, MASTER_ROTATION_PAGES.length).map((item, idx) => {
                item.order = idx + 1;
                return item;
            });
        }

        document.addEventListener('DOMContentLoaded', function() {
            if (typeof AdminAuth !== 'undefined') {
                currentUser = AdminAuth.requireAuth('login.html');
                if (currentUser) {
                    applyCurrentUserState(currentUser);
                }
            }

            // Inisialisasi Jam & Widget Topbar
            startTopbarClock();
            initDateInputs();
            initSidebarToggle();

            // Inisialisasi awal nilai interval rotasi TV dari cache / setting
            try {
                const savedInterval = localStorage.getItem('display_rotation_interval') || (localStorage.getItem('cached_app_settings') ? JSON.parse(localStorage.getItem('cached_app_settings')).rotation_interval : null);
                if (savedInterval) {
                    if (document.getElementById('cfgIntervalTV')) document.getElementById('cfgIntervalTV').value = savedInterval;
                    if (document.getElementById('cfgIntervalTVSystem')) document.getElementById('cfgIntervalTVSystem').value = savedInterval;
                }

                // Inisialisasi instan pengaturan durasi sholat & prayer mode dari cache lokal
                const cachedSettings = localStorage.getItem('cached_app_settings') ? JSON.parse(localStorage.getItem('cached_app_settings')) : {};
                const cdVal = localStorage.getItem('cfg_countdown_adzan') || cachedSettings.prayer_mode_before_adzan;
                if (cdVal && document.getElementById('cfgCountdownAdzan')) document.getElementById('cfgCountdownAdzan').value = cdVal;
                
                const adzVal = localStorage.getItem('cfg_durasi_adzan') || cachedSettings.prayer_mode_adzan_duration;
                if (adzVal && document.getElementById('cfgDurasiAdzan')) document.getElementById('cfgDurasiAdzan').value = adzVal;
                
                const iqmVal = localStorage.getItem('cfg_durasi_iqamah') || cachedSettings.prayer_mode_iqamah_duration;
                if (iqmVal && document.getElementById('cfgDurasiIqamah')) document.getElementById('cfgDurasiIqamah').value = iqmVal;
                
                const sholatVal = localStorage.getItem('cfg_durasi_sholat') || cachedSettings.prayer_mode_after_prayer || cachedSettings.prayer_mode_duration;
                if (sholatVal && document.getElementById('cfgDurasiSholat')) document.getElementById('cfgDurasiSholat').value = sholatVal;
                
                const tarhimVal = localStorage.getItem('cfg_audio_tarhim') ?? cachedSettings.audio_tarhim;
                if (tarhimVal !== null && tarhimVal !== undefined && document.getElementById('cfgAudioTarhim')) document.getElementById('cfgAudioTarhim').value = tarhimVal;
                
                const styleVal = localStorage.getItem('prayer_countdown_style') || cachedSettings.prayer_countdown_style;
                if (styleVal && document.getElementById('cfgCountdownStyle')) {
                    document.getElementById('cfgCountdownStyle').value = styleVal;
                    if (typeof updateAdminCountdownMiniPreview === 'function') updateAdminCountdownMiniPreview();
                }

                const jmVal = localStorage.getItem('cfg_durasi_jumat') || localStorage.getItem('display_prayer_mode_jumat_duration') || cachedSettings.prayer_mode_jumat_duration;
                if (jmVal && typeof syncDurasiJumat === 'function') syncDurasiJumat(parseInt(jmVal));
            } catch (e) {}

            // Inisialisasi awal tabel rotasi (langsung dari cache lokal atau master 18 halaman)
            try {
                const localRot = localStorage.getItem('cached_rotation_pages');
                if (localRot) {
                    cachedRotationPages = normalizeRotationPages(localRot);
                } else {
                    cachedRotationPages = JSON.parse(JSON.stringify(MASTER_ROTATION_PAGES));
                }
            } catch (e) {
                cachedRotationPages = JSON.parse(JSON.stringify(MASTER_ROTATION_PAGES));
            }
            // Simpan cache bersih kembali ke localStorage agar data kotor/duplikat langsung lenyap
            localStorage.setItem('cached_rotation_pages', JSON.stringify(cachedRotationPages));
            renderRotationTable(cachedRotationPages);
            renderUsersTable();
            renderAdminRamadhanView();
            // Inisialisasi awal panel running text 19 halaman rotasi
            try {
                const localRT = localStorage.getItem('cached_running_text_pages');
                if (localRT) {
                    cachedRunningTextPages = JSON.parse(localRT);
                }
            } catch (e) {}
            renderRunningTextPagesPanel(cachedRunningTextPages);

            // Inisialisasi awal form Yaasiin seketika dari localStorage (Mencegah input ter-reset ke 18:30 saat refresh)
            try {
                const localYTime = localStorage.getItem('yasin_start_time');
                if (localYTime) {
                    const formatted = localYTime.substring(0, 5);
                    if (document.getElementById('cfgYasinStartTime')) document.getElementById('cfgYasinStartTime').value = formatted;
                    if (document.getElementById('dashYasinStartTime')) document.getElementById('dashYasinStartTime').value = formatted;
                }
                const localYEnabled = localStorage.getItem('yasin_mode_enabled');
                if (localYEnabled !== null) {
                    const isEn = localYEnabled !== 'false';
                    if (document.getElementById('cfgYasinEnabled')) document.getElementById('cfgYasinEnabled').checked = isEn;
                    if (document.getElementById('dashYasinEnabled')) document.getElementById('dashYasinEnabled').checked = isEn;
                }
            } catch (e) {}

            // Muat Data Live dari Supabase
            loadAllSupabaseData();

            // Realtime Listener Lintas Perangkat (Multi-Device Auto-Sync Anti-Freeze)
            if (window.SupabaseDB && typeof window.SupabaseDB.onDataChange === 'function') {
                window.SupabaseDB.onDataChange((evt) => {
                    console.log('🔄 [Admin Realtime] Perubahan data terdeteksi:', evt);
                    // Sinkronisasi realtime daftar akun pengurus jika rbac_users_list diperbarui di Supabase
                    if (evt && (evt.key === 'rbac_users_list' || (evt.table === 'app_settings' && evt.payload && (evt.payload.key === 'rbac_users_list' || evt.payload.rbac_users_list)))) {
                        console.log('🔄 [Admin Realtime] Data rbac_users_list diperbarui dari Cloud. Memperbarui tabel user...');
                        if (typeof AdminAuth !== 'undefined' && typeof AdminAuth.syncUsersFromCloud === 'function') {
                            AdminAuth.syncUsersFromCloud().then(() => {
                                if (typeof renderUsersTable === 'function') renderUsersTable();
                                const activeU = AdminAuth.getCurrentUser();
                                if (activeU) applyCurrentUserState(activeU);
                            }).catch(() => {});
                        }
                    }

                    if (evt && (evt.table === 'app_settings' || evt.key === 'app_settings' || evt.table === 'yasin') && evt.payload) {
                        const s = evt.payload;
                        if (s.rotation_interval) {
                            if (document.getElementById('cfgIntervalTV')) document.getElementById('cfgIntervalTV').value = s.rotation_interval;
                            if (document.getElementById('cfgIntervalTVSystem')) document.getElementById('cfgIntervalTVSystem').value = s.rotation_interval;
                            localStorage.setItem('display_rotation_interval', s.rotation_interval);
                        }
                        if (s.prayer_mode_enabled !== undefined && document.getElementById('cfgPrayerModeEnabled')) {
                            document.getElementById('cfgPrayerModeEnabled').checked = (s.prayer_mode_enabled !== false && s.value != '0');
                        }
                        const cd = s.prayer_mode_before_adzan || s.countdown_adzan_duration;
                        if (document.getElementById('cfgCountdownAdzan') && cd) document.getElementById('cfgCountdownAdzan').value = cd;
                        const ad = s.prayer_mode_adzan_duration || s.adzan_duration;
                        if (document.getElementById('cfgDurasiAdzan') && ad) document.getElementById('cfgDurasiAdzan').value = ad;
                        const iq = s.prayer_mode_iqamah_duration || s.iqamah_duration;
                        if (document.getElementById('cfgDurasiIqamah') && iq) document.getElementById('cfgDurasiIqamah').value = iq;
                        const sh = s.prayer_mode_after_prayer || s.prayer_mode_duration;
                        if (document.getElementById('cfgDurasiSholat') && sh) document.getElementById('cfgDurasiSholat').value = sh;
                        if (s.audio_tarhim !== undefined && document.getElementById('cfgAudioTarhim')) {
                            document.getElementById('cfgAudioTarhim').value = s.audio_tarhim;
                        }
                        const jm = parseInt(s.prayer_mode_jumat_duration || s.jumat_durasi);
                        if (jm) syncDurasiJumat(jm);
                        if (s.prayer_countdown_style && document.getElementById('cfgCountdownStyle')) {
                            document.getElementById('cfgCountdownStyle').value = s.prayer_countdown_style;
                            if (typeof updateAdminCountdownMiniPreview === 'function') updateAdminCountdownMiniPreview();
                        }
                        if (s.yasin_start_time) {
                            const formatted = s.yasin_start_time.substring(0, 5);
                            if (document.getElementById('cfgYasinStartTime')) document.getElementById('cfgYasinStartTime').value = formatted;
                            if (document.getElementById('dashYasinStartTime')) document.getElementById('dashYasinStartTime').value = formatted;
                            localStorage.setItem('yasin_start_time', formatted);
                        }
                        if (s.yasin_mode_enabled !== undefined) {
                            const isEn = s.yasin_mode_enabled !== false && s.yasin_mode_enabled !== 'false';
                            if (document.getElementById('cfgYasinEnabled')) document.getElementById('cfgYasinEnabled').checked = isEn;
                            if (document.getElementById('dashYasinEnabled')) document.getElementById('dashYasinEnabled').checked = isEn;
                            localStorage.setItem('yasin_mode_enabled', isEn);
                        }
                    }
                    debouncedLoadAllSupabaseData(600);
                });
            }
            if (window.SupabaseDB && typeof window.SupabaseDB.onRemoteCommand === 'function') {
                window.SupabaseDB.onRemoteCommand((cmd, payload) => {
                    if (cmd === 'SYNC_AUTH_USERS') {
                        console.log('🔄 [Admin Realtime] Perintah remote SYNC_AUTH_USERS diterima. Memperbarui tabel akun...');
                        if (typeof AdminAuth !== 'undefined' && typeof AdminAuth.syncUsersFromCloud === 'function') {
                            AdminAuth.syncUsersFromCloud().then(() => {
                                if (typeof renderUsersTable === 'function') renderUsersTable();
                                const activeU = AdminAuth.getCurrentUser();
                                if (activeU) applyCurrentUserState(activeU);
                            }).catch(() => {});
                        }
                    }
                    if (cmd === 'SYNC_JADWAL_SHOLAT' || cmd === 'UPDATE_SETTINGS') {
                        if (payload) {
                            const s = payload;
                            if (s.rotation_interval) {
                                if (document.getElementById('cfgIntervalTV')) document.getElementById('cfgIntervalTV').value = s.rotation_interval;
                                if (document.getElementById('cfgIntervalTVSystem')) document.getElementById('cfgIntervalTVSystem').value = s.rotation_interval;
                                localStorage.setItem('display_rotation_interval', s.rotation_interval);
                            }
                            if (s.prayer_mode_enabled !== undefined && document.getElementById('cfgPrayerModeEnabled')) {
                                document.getElementById('cfgPrayerModeEnabled').checked = (s.prayer_mode_enabled !== false && s.value != '0');
                            }
                            const cd = s.prayer_mode_before_adzan || s.countdown_adzan_duration;
                            if (document.getElementById('cfgCountdownAdzan') && cd) document.getElementById('cfgCountdownAdzan').value = cd;
                            const ad = s.prayer_mode_adzan_duration || s.adzan_duration;
                            if (document.getElementById('cfgDurasiAdzan') && ad) document.getElementById('cfgDurasiAdzan').value = ad;
                            const iq = s.prayer_mode_iqamah_duration || s.iqamah_duration;
                            if (document.getElementById('cfgDurasiIqamah') && iq) document.getElementById('cfgDurasiIqamah').value = iq;
                            const sh = s.prayer_mode_after_prayer || s.prayer_mode_duration;
                            if (document.getElementById('cfgDurasiSholat') && sh) document.getElementById('cfgDurasiSholat').value = sh;
                            if (s.audio_tarhim !== undefined && document.getElementById('cfgAudioTarhim')) {
                                document.getElementById('cfgAudioTarhim').value = s.audio_tarhim;
                            }
                            const jm = parseInt(s.prayer_mode_jumat_duration || s.jumat_durasi);
                            if (jm) syncDurasiJumat(jm);
                            if (s.prayer_countdown_style && document.getElementById('cfgCountdownStyle')) {
                                document.getElementById('cfgCountdownStyle').value = s.prayer_countdown_style;
                            }
                        }
                        debouncedLoadAllSupabaseData(600);
                    }
                });
            }

            // PWA Service Worker Registration (Silent Background Update - Tanpa Reload Kasar yang Membekukan Browser)
            if ('serviceWorker' in navigator) {
                navigator.serviceWorker.addEventListener('controllerchange', () => {
                    console.log('🔄 [Admin PWA] Service Worker versi baru telah aktif di latar belakang (tanpa reload paksa).');
                });

                navigator.serviceWorker.register('sw.js').then((reg) => {
                    console.log('✅ [Admin PWA] Service Worker aktif:', reg.scope);
                }).catch((err) => {
                    console.log('ℹ️ [Admin PWA] SW info:', err);
                });
            }

            // Realtime Auto-Sync saat Admin Tab Aktif Kembali dari Background / Sleep
            const handleAdminTabWakeSync = () => {
                if (document.visibilityState === 'visible' || !document.hidden) {
                    if (typeof debouncedLoadAllSupabaseData === 'function') {
                        debouncedLoadAllSupabaseData(150);
                    }
                    if (typeof AdminAuth !== 'undefined' && typeof AdminAuth.syncUsersFromCloud === 'function') {
                        AdminAuth.syncUsersFromCloud().then(() => {
                            if (typeof renderUsersTable === 'function') renderUsersTable();
                        }).catch(() => {});
                    }
                }
            };
            document.addEventListener('visibilitychange', handleAdminTabWakeSync);
            window.addEventListener('focus', handleAdminTabWakeSync);
        });

        // =======================================================
        // HELPER SINKRONISASI PRAYER MODE & DURASI SHOLAT JUMAT
        // =======================================================
        function syncDurasiJumat(val) {
            const num = Math.max(10, parseInt(val) || 50);
            const cfgEl = document.getElementById('cfgDurasiJumat');
            const jumatEl = document.getElementById('jumatDurasiInput');
            const badgeEl = document.getElementById('prevJumatDurasiBadge');
            if (cfgEl && cfgEl.value != num) cfgEl.value = num;
            if (jumatEl && jumatEl.value != num) jumatEl.value = num;
            if (badgeEl) badgeEl.innerHTML = `<i class="fas fa-hourglass-half mr-1"></i> Durasi TV: ${num} Menit`;
            // Preview only; confirmed duration cache is updated by the save helper.
        }

        function handlePrayerModeSwitch(input) {
            const isChecked = input.checked;
            try { localStorage.setItem('cached_prayer_mode_enabled', isChecked); } catch (e) {}
        }

        // =======================================================
        // TOGGLE SIDEBAR UNIVERSAL (DESKTOP COLLAPSIBLE & MOBILE DRAWER)
        // =======================================================
        function toggleSidebarUniversal(e) {
            if (e) {
                if (typeof e.preventDefault === 'function') e.preventDefault();
                if (typeof e.stopPropagation === 'function') e.stopPropagation();
            }

            const sidebar = document.getElementById('accordionSidebar');
            const icon = document.getElementById('iconSidebarToggle');
            const btnTop = document.getElementById('sidebarToggleTop');
            const isMobile = window.innerWidth <= 768;

            if (isMobile) {
                // Mobile off-canvas drawer mode
                let backdrop = document.querySelector('.sidebar-backdrop');
                if (!backdrop) {
                    backdrop = document.createElement('div');
                    backdrop.className = 'sidebar-backdrop';
                    document.body.appendChild(backdrop);
                    backdrop.addEventListener('click', function() {
                        sidebar?.classList.remove('show-mobile');
                        backdrop.classList.remove('show');
                        document.body.style.overflow = '';
                    });
                }

                const isOpen = sidebar?.classList.toggle('show-mobile');
                if (isOpen) {
                    backdrop.classList.add('show');
                    document.body.style.overflow = 'hidden';
                } else {
                    backdrop.classList.remove('show');
                    document.body.style.overflow = '';
                }
            } else {
                // Desktop collapsible mode (Full Show / Hide)
                const isCollapsed = document.body.classList.toggle('sidebar-toggled');
                if (sidebar) {
                    sidebar.classList.toggle('toggled', isCollapsed);
                }
                localStorage.setItem('aljihad_sidebar_collapsed', isCollapsed ? '1' : '0');

                if (btnTop) {
                    btnTop.setAttribute('title', isCollapsed ? 'Tampilkan Menu Sidebar (Ctrl+B)' : 'Sembunyikan Menu Sidebar (Ctrl+B)');
                }
            }
        }
        window.toggleSidebarUniversal = toggleSidebarUniversal;

        // Inisialisasi Sidebar Show / Hide saat Halaman Dimuat
        function initSidebarToggle() {
            const sidebar = document.getElementById('accordionSidebar');
            const toggleTop = document.getElementById('sidebarToggleTop');
            const toggleBtn = document.getElementById('sidebarToggle');
            
            // Siapkan backdrop mobile jika belum ada
            let backdrop = document.querySelector('.sidebar-backdrop');
            if (!backdrop) {
                backdrop = document.createElement('div');
                backdrop.className = 'sidebar-backdrop';
                document.body.appendChild(backdrop);
                backdrop.addEventListener('click', function() {
                    sidebar?.classList.remove('show-mobile');
                    backdrop.classList.remove('show');
                    document.body.style.overflow = '';
                });
            }

            // 1. Pulihkan status sidebar Desktop dari localStorage
            const savedState = localStorage.getItem('aljihad_sidebar_collapsed');
            if (savedState === '1' && window.innerWidth > 768) {
                document.body.classList.add('sidebar-toggled');
                sidebar?.classList.add('toggled');
            } else if (savedState === '0' && window.innerWidth > 768) {
                document.body.classList.remove('sidebar-toggled');
                sidebar?.classList.remove('toggled');
            }

            // 2. Pasang event listener cadangan jika atribut inline tidak terpicu
            if (toggleTop) {
                toggleTop.onclick = toggleSidebarUniversal;
            }
            if (toggleBtn) {
                toggleBtn.onclick = toggleSidebarUniversal;
            }

            // 3. Shortcut Keyboard Universal Ctrl+B untuk Tampilkan / Sembunyikan Sidebar
            window.addEventListener('keydown', function(e) {
                if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'b') {
                    e.preventDefault();
                    toggleSidebarUniversal(e);
                }
            });

            // 4. Auto-close drawer saat item navigasi sidebar diklik di mobile
            document.querySelectorAll('#accordionSidebar .nav-item .nav-link').forEach(link => {
                link.addEventListener('click', function() {
                    if (window.innerWidth <= 768) {
                        sidebar?.classList.remove('show-mobile');
                        backdrop?.classList.remove('show');
                        document.body.style.overflow = '';
                    }
                });
            });
        }

        // 2. Terapkan Sesi Pengguna & RBAC
        function applyCurrentUserState(user) {
            currentUser = user;
            AdminAuth.applyRBAC(user);

            // Pasang data-role pada body untuk selektor styling
            document.body.setAttribute('data-role', user.role || 'petugas');
            document.body.classList.remove('role-admin', 'role-bendahara', 'role-petugas');
            document.body.classList.add('role-' + (user.role || 'petugas'));

            // Perbarui tombol role switch aktif di topbar
            document.querySelectorAll('.role-switch-btn').forEach(b => b.classList.remove('active'));
            const btnAdmin = document.getElementById('btnSwitchAdmin');
            const btnBendahara = document.getElementById('btnSwitchBendahara');
            const btnOperator = document.getElementById('btnSwitchOperator');

            // HILANGKAN TEKS / TOMBOL SUPER ADMIN PADA DASHBOARD BENDAHARA & PETUGAS
            if (btnAdmin) {
                if (user.role === 'admin') {
                    btnAdmin.style.display = 'inline-flex';
                    btnAdmin.classList.add('active');
                } else {
                    btnAdmin.style.display = 'none'; // Sembunyikan total di peran Bendahara & Petugas
                }
            }

            if (user.role === 'bendahara') {
                btnBendahara?.classList.add('active');
            } else if (user.role === 'petugas') {
                btnOperator?.classList.add('active');
            }

            // Atur Reorder Tombol di Tabel Rotasi TV (Super Admin vs Operator)
            const isSuperAdmin = (user.role === 'admin');
            document.querySelectorAll('.btn-reorder').forEach(btn => {
                btn.disabled = !isSuperAdmin;
                if (!isSuperAdmin) {
                    btn.classList.add('disabled');
                    btn.style.opacity = '0.4';
                    btn.style.cursor = 'not-allowed';
                } else {
                    btn.classList.remove('disabled');
                    btn.style.opacity = '1';
                    btn.style.cursor = 'pointer';
                }
            });

            const badgeRot = document.getElementById('badgeRotasiRole');
            if (badgeRot) {
                if (isSuperAdmin) {
                    badgeRot.style.display = 'inline-block';
                    badgeRot.className = 'badge badge-warning font-weight-bold px-3 py-2';
                    badgeRot.innerHTML = '<i class="fas fa-shield-alt mr-1"></i> Mode Super Admin (Reorder ▲/▼ Aktif)';
                } else {
                    badgeRot.style.display = 'none';
                    badgeRot.innerHTML = '';
                }
            }

            const subTitleRot = document.getElementById('descRotasiSubtitle');
            if (subTitleRot) {
                if (isSuperAdmin) {
                    subTitleRot.textContent = 'Kelola urutan dan status aktif seluruh 17 halaman tayang slide TV. Super Admin dapat memindah urutan (▲/▼).';
                } else {
                    subTitleRot.textContent = 'Untuk mengelola/mengatur urutan halaman rotasi, silakan menghubungi Admin.';
                }
            }

            // Tentukan View default jika peran bendahara
            if (user.role === 'bendahara') {
                const activeView = document.querySelector('.section-view.active');
                if (activeView && (activeView.id === 'view-jadwal-sholat' || activeView.id === 'view-sholat-jumat' || activeView.id === 'view-rotasi-tv' || activeView.id === 'view-running-text' || activeView.id === 'view-users' || activeView.id === 'view-settings' || activeView.id === 'view-backgrounds')) {
                    switchAdminSection('keuangan');
                }
            } else if (user.role === 'petugas') {
                const activeView = document.querySelector('.section-view.active');
                if (activeView && (activeView.id === 'view-qris' || activeView.id === 'view-users' || activeView.id === 'view-settings' || activeView.id === 'view-backgrounds')) {
                    switchAdminSection('dashboard');
                }
            }

            // Update Welcome Hero Banner Greeting Sesuai Peran Aktif Pengguna
            updateWelcomeBannerGreeting(user);

            // Khusus Super Admin: Panel Pengaturan Timer Rotasi & Penguncian Kajian
            const cardSuperTimer = document.getElementById('cardSuperAdminKajianTimer');
            if (cardSuperTimer) {
                cardSuperTimer.style.display = isSuperAdmin ? 'block' : 'none';
            }

            // Render ulang tabel pengguna sesuai hak akses terkini
            renderUsersTable();
        }

        // Helper: Toggle Tampilan Opsi Penguncian Kajian Sesuai Mode
        function toggleKajianLockModeUI() {
            const mode = document.getElementById('cfgKajianLockMode')?.value || 'full';
            const wrapDur = document.getElementById('wrapKajianLockDuration');
            const wrapInt = document.getElementById('wrapKajianLockInterleave');
            if (wrapDur) wrapDur.style.display = (mode === 'timer') ? 'block' : 'none';
            if (wrapInt) wrapInt.style.display = (mode === 'interleaved') ? 'block' : 'none';
        }
        window.toggleKajianLockModeUI = toggleKajianLockModeUI;

        // Helper: Pembaruan Banner Sapaan Waktu & Gelar Resmi Berdasarkan Peran (100% Dinamis dari Edit Akun)
        function updateWelcomeBannerGreeting(user) {
            if (!user) return;
            const greetingData = (typeof AdminAuth !== 'undefined' && typeof AdminAuth.getFormattedGreeting === 'function')
                ? AdminAuth.getFormattedGreeting(user)
                : null;

            const greetingTimeEl = document.getElementById('heroGreetingTime');
            const heroGreetingUserEl = document.getElementById('heroGreetingUser');
            const welcomeHeroTitleEl = document.getElementById('welcomeHeroTitle');

            if (greetingData) {
                if (greetingTimeEl) greetingTimeEl.textContent = greetingData.salamWaktu;
                if (heroGreetingUserEl) heroGreetingUserEl.textContent = greetingData.displayName;
                if (welcomeHeroTitleEl) {
                    welcomeHeroTitleEl.innerHTML = `Selamat Datang, <span class="auth-welcome-name text-warning font-weight-bold" id="heroGreetingUser">${greetingData.displayName}</span> !`;
                }
            } else {
                const hours = new Date().getHours();
                let salamWaktu = 'Selamat Malam,';
                if (hours >= 3 && hours < 11) salamWaktu = 'Selamat Pagi,';
                else if (hours >= 11 && hours < 15) salamWaktu = 'Selamat Siang,';
                else if (hours >= 15 && hours < 18) salamWaktu = 'Selamat Sore,';

                if (greetingTimeEl) greetingTimeEl.textContent = salamWaktu;
            }
        }

        // 3. Switch Role Instan (Demo Mode)
        function switchRoleDemo(roleKey) {
            AdminAuth.switchRole(roleKey);
        }

        // 4. Navigasi Seksi Antara Menu
        function switchAdminSection(sectionName) {
            // Guard: Batasi akses menu QRIS & Super Admin khusus peran admin
            const currentUser = (typeof AdminAuth !== 'undefined') ? AdminAuth.getCurrentUser() : null;
            const currentRole = currentUser ? (currentUser.role || 'petugas') : 'petugas';
            if ((sectionName === 'qris' || sectionName === 'backgrounds' || sectionName === 'users' || sectionName === 'settings') && currentRole !== 'admin') {
                sectionName = (currentRole === 'bendahara') ? 'keuangan' : 'dashboard';
            }

            document.querySelectorAll('.section-view').forEach(el => el.classList.remove('active'));
            document.querySelectorAll('#accordionSidebar .nav-item').forEach(el => el.classList.remove('active'));

            const targetView = document.getElementById('view-' + sectionName);
            const targetNav = document.getElementById('nav-' + sectionName);

            if (targetView) targetView.classList.add('active');
            if (targetNav) targetNav.classList.add('active');

            if (sectionName === 'users') {
                renderUsersTable();
            } else if (sectionName === 'jadwal-sholat') {
                if (typeof window.init24HourTimepickers === 'function') {
                    window.init24HourTimepickers();
                }
            } else if (sectionName === 'galeri-informasi') {
                renderGaleriTable();
            } else if (sectionName === 'rotasi-tv') {
                renderRotationTable(cachedRotationPages);
            } else if (sectionName === 'ramadhan') {
                renderAdminRamadhanView();
            } else if (sectionName === 'infaq') {
                renderProgramInfaqSection();
            } else if (sectionName === 'qris') {
                renderQrisTable();
            } else if (sectionName === 'backgrounds') {
                if (typeof renderBackgroundSettingsView === 'function') renderBackgroundSettingsView();
            } else if (sectionName === 'remote-tv') {
                initRemoteControlView();
            } else if (sectionName === 'agenda-rutin') {
                loadAgendaRutinAdmin();
            } else if (sectionName === 'undangan-eksternal') {
                loadUndanganEksternalAdmin();
            } else if (sectionName === 'pengumuman-jumat') {
                initPengumumanJumatView();
            }

            window.scrollTo({ top: 0, behavior: 'smooth' });
        }

        // =====================================================

        // 5. Inisialisasi Jam & Widget Topbar
        let _topbarJadwalCache = null;

        function updateTopbarNextPrayer(forceReload = false) {
            const el = document.getElementById('topbarNextPrayer');
            if (!el) return;

            if (forceReload || !_topbarJadwalCache) {
                let list = [];
                try {
                    const cached = localStorage.getItem('cached_jadwal_sholat');
                    if (cached) {
                        const parsed = JSON.parse(cached);
                        if (Array.isArray(parsed) && parsed.length > 0) list = parsed;
                    }
                } catch (e) {}

                // Fallback: baca dari nilai input form jika cache belum tersedia
                if (list.length === 0) {
                    const getVal = id => document.getElementById(id)?.value?.trim();
                    const subuh = getVal('sholatSubuh');
                    const dzuhur = getVal('sholatDzuhur');
                    const ashar = getVal('sholatAshar');
                    const maghrib = getVal('sholatMaghrib');
                    const isya = getVal('sholatIsya');
                    if (subuh && dzuhur) {
                        list = [
                            { nama_sholat: 'Subuh', waktu: subuh.length === 5 ? subuh + ':00' : subuh },
                            { nama_sholat: 'Dzuhur', waktu: dzuhur.length === 5 ? dzuhur + ':00' : dzuhur },
                            { nama_sholat: 'Ashar', waktu: ashar.length === 5 ? ashar + ':00' : ashar },
                            { nama_sholat: 'Maghrib', waktu: maghrib.length === 5 ? maghrib + ':00' : maghrib },
                            { nama_sholat: 'Isya', waktu: isya.length === 5 ? isya + ':00' : isya }
                        ];
                    }
                }

                if (list.length > 0) {
                    _topbarJadwalCache = list;
                }
            }

            if (!_topbarJadwalCache || _topbarJadwalCache.length === 0) return;

            const now = new Date();
            const isFriday = now.getDay() === 5;
            const nonFardhu = ['imsak', 'imsyak', 'terbit', 'syuruk', 'shuruk', 'sunrise', 'dhuha', 'duha'];
            const fardhuList = _topbarJadwalCache.filter(item => {
                if (!item) return false;
                const name = (item.nama_sholat || item.nama || '').toLowerCase().trim();
                return !nonFardhu.includes(name);
            });

            let nearest = null;
            let minDiff = Infinity;

            for (const item of fardhuList) {
                const rawTime = item.waktu || item.jam || '';
                if (!rawTime) continue;
                const parts = rawTime.split(':');
                if (parts.length < 2) continue;
                const h = parseInt(parts[0], 10);
                const m = parseInt(parts[1], 10);
                const s = parseInt(parts[2] || 0, 10);
                const pTime = new Date(now.getFullYear(), now.getMonth(), now.getDate(), h, m, s);
                const diff = (pTime - now) / 1000;

                if (diff > 0 && diff < minDiff) {
                    minDiff = diff;
                    let displayName = (item.nama_sholat || item.nama || '').trim();
                    displayName = displayName.charAt(0).toUpperCase() + displayName.slice(1).toLowerCase();
                    if (isFriday && ['Dzuhur', 'Zuhur', 'Dhuhur'].includes(displayName)) {
                        displayName = "Jum'at";
                    }
                    nearest = {
                        name: displayName,
                        time: rawTime.substring(0, 5)
                    };
                }
            }

            // Jika semua jadwal fardhu hari ini sudah lewat, sholat berikutnya adalah Subuh esok hari
            if (!nearest && fardhuList.length > 0) {
                const subuhItem = fardhuList.find(i => (i.nama_sholat || i.nama || '').toLowerCase().includes('subuh')) || fardhuList[0];
                const rawTime = subuhItem.waktu || subuhItem.jam || '';
                nearest = {
                    name: 'Subuh',
                    time: rawTime.substring(0, 5)
                };
            }

            if (nearest && nearest.name && nearest.time) {
                const newText = `${nearest.name} ${nearest.time}`;
                if (el.textContent !== newText) {
                    el.textContent = newText;
                }
            }
        }
        window.updateTopbarNextPrayer = updateTopbarNextPrayer;

        function startTopbarClock() {
            const timeEl = document.getElementById('topbarClockTime');
            const dateEl = document.getElementById('topbarClockDate');

            function updateTime() {
                const now = new Date();
                if (timeEl) {
                    timeEl.textContent = now.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', second: '2-digit' }).replace(/\./g, ':');
                }
                if (dateEl) {
                    dateEl.textContent = now.toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'short', year: 'numeric' });
                }

                // Update sholat berikutnya di topbar secara berkala
                updateTopbarNextPrayer();

                // Update ucapan selamat mengikuti jam secara real-time pada Banner Selamat Datang
                if (typeof AdminAuth !== 'undefined' && typeof AdminAuth.getGreetingWaktu === 'function') {
                    const greetingTimeEl = document.getElementById('heroGreetingTime');
                    if (greetingTimeEl) {
                        const currentSalam = AdminAuth.getGreetingWaktu();
                        if (greetingTimeEl.textContent !== currentSalam) {
                            greetingTimeEl.textContent = currentSalam;
                        }
                    }
                }
            }
            updateTime();
            setInterval(updateTime, 1000);
        }

        function initDateInputs() {
            const today = new Date().toISOString().split('T')[0];
            const kasTgl = document.getElementById('kasTanggal');
            if (kasTgl) kasTgl.value = today;
            const jumTgl = document.getElementById('jumatTanggal');
            if (jumTgl && !jumTgl.value) jumTgl.value = today;
            const donasiTgl = document.getElementById('donasiTanggal');
            if (donasiTgl && !donasiTgl.value) donasiTgl.value = today;
            const pengeluaranInfaqTgl = document.getElementById('pengeluaranInfaqTanggal');
            if (pengeluaranInfaqTgl && !pengeluaranInfaqTgl.value) pengeluaranInfaqTgl.value = today;
        }

        function formatDateIndo(dateStr) {
            if (!dateStr) return '-';
            try {
                const parts = dateStr.split('T')[0].split('-');
                if (parts.length === 3) {
                    return `${parts[2]}/${parts[1]}/${parts[0]}`;
                }
                const d = new Date(dateStr);
                if (isNaN(d.getTime())) return dateStr;
                return d.toLocaleDateString('id-ID', { day: '2-digit', month: '2-digit', year: 'numeric' });
            } catch (e) {
                return dateStr;
            }
        }

        function formatRupiah(num) {
            return 'Rp ' + Number(num || 0).toLocaleString('id-ID');
        }

        // Format input rupiah secara dinamis dengan pemisah ribuan titik (1.000.000)
        function formatRupiahInput(el) {
            if (!el) return;
            let value = (el.value || '').toString().replace(/[^0-9]/g, '');
            el.value = value ? parseInt(value, 10).toLocaleString('id-ID') : '';
        }

        // Parse nominal rupiah dari input bertitik menjadi float angka murni
        function parseRupiahInput(val) {
            if (!val) return 0;
            return parseFloat(val.toString().replace(/[^0-9]/g, '')) || 0;
        }

        // Buka Modal Catat Transaksi Kas dengan kategori akun terpilih otomatis
        function bukaModalCatatKas(kategoriDefault = 'Kas Utama Masjid') {
            const today = new Date().toISOString().split('T')[0];
            const kasTgl = document.getElementById('kasTanggal');
            if (kasTgl) kasTgl.value = today;

            const kasKat = document.getElementById('kasKategori');
            if (kasKat && kategoriDefault) {
                kasKat.value = kategoriDefault;
            }

            const kasUraian = document.getElementById('kasUraian');
            if (kasUraian) kasUraian.value = '';

            const kasNominal = document.getElementById('kasNominal');
            if (kasNominal) kasNominal.value = '';

            $('#modalTambahKas').modal('show');
        }

        function getSupabaseHeaders() {
            return {
                'apikey': SUPABASE_CONFIG.anonKey,
                'Authorization': `Bearer ${SUPABASE_CONFIG.anonKey}`,
                'Content-Type': 'application/json'
            };
        }

        // =======================================================
// Per-module feedback is limited to this browser's own correlated save events.
document.addEventListener('DOMContentLoaded', () => {
    if (!window.SupabaseDB || typeof SupabaseDB.onTvAcknowledgment !== 'function') return;
    const panel = document.createElement('div');
    panel.id = 'tvModuleRenderStatus';
    panel.setAttribute('role', 'status'); panel.setAttribute('aria-live', 'polite');
    panel.style.cssText = 'position:fixed;bottom:12px;left:12px;z-index:1050;max-width:90vw;padding:8px 12px;background:#fff;color:#334155;border-radius:8px;box-shadow:0 2px 12px #0002;display:none;font-size:13px';
    document.body.appendChild(panel);
    const states = new Map();
    SupabaseDB.onTvAcknowledgment(ack => {
        const label = { sholat_jumat: 'Petugas Jumat', pengumuman_jumat: 'Pengumuman Jumat', keuangan: 'Kas Masjid', kajian: 'Kajian', slides: 'Poster', undangan: 'Undangan', yasin: 'Yasin', hikmah: 'Hikmah', app_settings: 'Pengaturan' }[ack.table] || ack.table;
        const text = { RECEIVED: 'data diterima TV', APPLIED: 'tampilan TV terkonfirmasi', RENDER_UNCONFIRMED: 'tampilan TV belum terkonfirmasi' }[ack.action];
        if (!text) return;
        states.set(ack.table + ':' + ack.device_id, label + ' · ' + ack.device_id + ': ' + text);
        panel.textContent = 'Status TV terakhir: ' + Array.from(states.values()).slice(-3).join(' | ');
        panel.style.display = 'block';
    });
});

// =======================================================
// LIVE MINI PREVIEW COUNTDOWN STYLE DI ADMIN DASHBOARD
// =======================================================
let _adminMiniCountdownSec = 15;
let _adminMiniTimer = null;

window.updateAdminCountdownMiniPreview = function() {
    const sel = document.getElementById('cfgCountdownStyle');
    const val = (sel ? sel.value : (localStorage.getItem('prayer_countdown_style') || 'flip')).toLowerCase();
    const label = document.getElementById('adminPreviewStyleLabel');
    const desc = document.getElementById('adminPreviewDesc');
    const flipMin = document.getElementById('miniFlipMin');
    const flipSec = document.getElementById('miniFlipSec');
    const tileMin = document.getElementById('miniTileMin');
    const tileSec = document.getElementById('miniTileSec');

    if (val === 'biasa') {
        if (label) label.textContent = 'Model Biasa (Bersih / Tanpa Garis Potong)';
        if (desc) desc.innerHTML = '<i class="fas fa-check-circle mr-1 text-info"></i> Desain Klasik Digital Monolitik Bersih, pendaran emerald menyala lembut tanpa potongan flap.';
        if (flipMin) flipMin.style.display = 'none';
        if (flipSec) flipSec.style.display = 'none';
        if (tileMin) tileMin.style.display = 'flex';
        if (tileSec) tileSec.style.display = 'flex';
    } else {
        if (label) label.textContent = 'Model 3D Flip Clock (Mekanis / Flap Berputar)';
        if (desc) desc.innerHTML = '<i class="fas fa-check-circle mr-1 text-warning"></i> Desain 3D Split-Flap Mekanis otentik dengan engsel emas, baut rivet, dan animasi flap berputar setiap detik.';
        if (tileMin) tileMin.style.display = 'none';
        if (tileSec) tileSec.style.display = 'none';
        if (flipMin) flipMin.style.display = 'block';
        if (flipSec) flipSec.style.display = 'block';
    }
};

function startAdminMiniCountdown() {
    if (_adminMiniTimer) return;
    _adminMiniTimer = setInterval(() => {
        _adminMiniCountdownSec--;
        if (_adminMiniCountdownSec < 0) _adminMiniCountdownSec = 59;
        const sStr = String(_adminMiniCountdownSec).padStart(2, '0');
        const tileSecDigit = document.getElementById('miniTileSecDigit');
        if (tileSecDigit) tileSecDigit.textContent = sStr;

        const flipSecTop = document.getElementById('miniFlipSecTop');
        const flipSecBtm = document.getElementById('miniFlipSecBtm');
        if (flipSecTop) flipSecTop.textContent = sStr;
        if (flipSecBtm) flipSecBtm.textContent = sStr;
    }, 1000);
}

document.addEventListener('DOMContentLoaded', () => {
    setTimeout(() => {
        if (typeof window.updateAdminCountdownMiniPreview === 'function') {
            window.updateAdminCountdownMiniPreview();
            startAdminMiniCountdown();
        }
    }, 300);
});
