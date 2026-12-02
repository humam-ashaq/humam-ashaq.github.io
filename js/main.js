/**
 * MAIN INTERACTIVITY SCRIPT
 * Humam Asathin Haqqani Portfolio
 * Pure Vanilla JavaScript (No Frameworks)
 */

document.addEventListener('DOMContentLoaded', () => {
  // State
  let currentLang = localStorage.getItem('portfolio_lang') || 'id';

  // DOM Elements
  const langSwitch = document.getElementById('lang-switch');
  const langBtnId = document.getElementById('lang-btn-id');
  const langBtnEn = document.getElementById('lang-btn-en');
  const navLinksContainer = document.getElementById('nav-links');
  const navToggleBtn = document.getElementById('nav-toggle');
  const header = document.getElementById('header');
  const backToTopBtn = document.getElementById('back-to-top');
  const contactForm = document.getElementById('contact-form');
  const formAlert = document.getElementById('form-alert');
  const filterBtns = document.querySelectorAll('.filter-btn');
  const projectCards = document.querySelectorAll('.project-card');
  const certCards = document.querySelectorAll('.cert-card');
  const currentYearSpan = document.getElementById('current-year');
  const projectModal = document.getElementById('project-modal');
  const projectModalDialog = projectModal ? projectModal.querySelector('.project-modal-dialog') : null;
  const modalCloseBtn = document.getElementById('modal-close-btn');
  const modalBackdrop = document.getElementById('modal-backdrop');
  const modalContentBody = document.getElementById('modal-content-body');

  let currentModalPid = null;
  let currentModalCid = null;
  let currentModalType = null;
  let currentSlideIndex = 0;

  // Update current year dynamically
  if (currentYearSpan) {
    currentYearSpan.textContent = new Date().getFullYear();
  }

  /* ==========================================================================
     1. BILINGUAL LANGUAGE SWITCHER (ID / EN)
     ========================================================================== */
  function applyLanguage(lang) {
    if (!translations[lang]) return;
    currentLang = lang;
    localStorage.setItem('portfolio_lang', lang);

    // Update HTML lang attribute
    document.documentElement.lang = lang;

    // Update Segmented Pill Active State
    if (langBtnId && langBtnEn) {
      if (lang === 'id') {
        langBtnId.classList.add('active');
        langBtnEn.classList.remove('active');
        langBtnId.setAttribute('aria-pressed', 'true');
        langBtnEn.setAttribute('aria-pressed', 'false');
      } else {
        langBtnEn.classList.add('active');
        langBtnId.classList.remove('active');
        langBtnEn.setAttribute('aria-pressed', 'true');
        langBtnId.setAttribute('aria-pressed', 'false');
      }
    }

    // Translate all elements with data-i18n
    const translatableElements = document.querySelectorAll('[data-i18n]');
    translatableElements.forEach(el => {
      const key = el.getAttribute('data-i18n');
      if (translations[lang][key]) {
        // If element has HTML tags inside like <strong> or SVGs, preserve properly
        el.innerHTML = translations[lang][key];
      }
    });

    // Translate form placeholders with data-i18n-ph
    const placeholderElements = document.querySelectorAll('[data-i18n-ph]');
    placeholderElements.forEach(el => {
      const key = el.getAttribute('data-i18n-ph');
      if (translations[lang][key]) {
        el.setAttribute('placeholder', translations[lang][key]);
      }
    });

    // Update Page Meta Title based on language
    if (lang === 'id') {
      document.title = "Humam Asathin Haqqani | Portofolio Sarjana Terapan Teknik Informatika";
    } else {
      document.title = "Humam Asathin Haqqani | Applied Bachelor Portfolio";
    }

    // Re-render modal if currently open so bilingual fields update immediately
    if (projectModal && projectModal.classList.contains('active')) {
      if (currentModalType === 'project' && currentModalPid) {
        const savedSlide = currentSlideIndex;
        openProjectModal(currentModalPid, savedSlide);
      } else if (currentModalType === 'cert' && currentModalCid) {
        openCertModal(currentModalCid);
      }
    }
  }

  // Segmented Pill Click Handlers
  if (langBtnId) {
    langBtnId.addEventListener('click', (e) => {
      e.stopPropagation();
      applyLanguage('id');
    });
  }

  if (langBtnEn) {
    langBtnEn.addEventListener('click', (e) => {
      e.stopPropagation();
      applyLanguage('en');
    });
  }

  if (langSwitch) {
    langSwitch.addEventListener('click', () => {
      const nextLang = currentLang === 'id' ? 'en' : 'id';
      applyLanguage(nextLang);
    });
  }

  // Initialize Language
  applyLanguage(currentLang);


  /* ==========================================================================
     2. MOBILE NAVIGATION DRAWER
     ========================================================================== */
  if (navToggleBtn && navLinksContainer) {
    navToggleBtn.addEventListener('click', () => {
      const isOpen = navLinksContainer.classList.contains('open');
      if (isOpen) {
        closeMobileNav();
      } else {
        openMobileNav();
      }
    });

    // Close when clicking nav links
    const navLinks = navLinksContainer.querySelectorAll('.nav-link');
    navLinks.forEach(link => {
      link.addEventListener('click', () => {
        closeMobileNav();
      });
    });

    // Close when clicking outside
    document.addEventListener('click', (e) => {
      if (navLinksContainer.classList.contains('open')) {
        if (!navLinksContainer.contains(e.target) && !navToggleBtn.contains(e.target)) {
          closeMobileNav();
        }
      }
    });
  }

  function openMobileNav() {
    navLinksContainer.classList.add('open');
    navToggleBtn.classList.add('open');
    navToggleBtn.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
  }

  function closeMobileNav() {
    navLinksContainer.classList.remove('open');
    navToggleBtn.classList.remove('open');
    navToggleBtn.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  }


  /* ==========================================================================
     3. SCROLL SPY & NAVBAR ELEVATION
     ========================================================================== */
  const sections = document.querySelectorAll('section[id]');
  const allNavLinks = document.querySelectorAll('.nav-link');

  function handleScroll() {
    const scrollY = window.pageYOffset;

    // Header elevation shadow
    if (header) {
      if (scrollY > 20) {
        header.classList.add('scrolled');
      } else {
        header.classList.remove('scrolled');
      }
    }

    // Back to top button visibility
    if (backToTopBtn) {
      if (scrollY > 400) {
        backToTopBtn.classList.add('show');
      } else {
        backToTopBtn.classList.remove('show');
      }
    }

    // Active nav link scroll spy
    sections.forEach(section => {
      const sectionHeight = section.offsetHeight;
      const sectionTop = section.offsetTop - 120;
      const sectionId = section.getAttribute('id');

      if (scrollY > sectionTop && scrollY <= sectionTop + sectionHeight) {
        allNavLinks.forEach(link => {
          link.classList.remove('active');
          if (link.getAttribute('href') === `#${sectionId}`) {
            link.classList.add('active');
          }
        });
      }
    });
  }

  window.addEventListener('scroll', handleScroll, { passive: true });
  handleScroll(); // Trigger once on load

  // Back to top action
  if (backToTopBtn) {
    backToTopBtn.addEventListener('click', () => {
      window.scrollTo({
        top: 0,
        behavior: 'smooth'
      });
    });
  }

  // Ensure clicking 'Beranda' or Logo always scrolls to the exact top (top: 0)
  document.querySelectorAll('a[href="#home"]').forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      window.scrollTo({
        top: 0,
        behavior: 'smooth'
      });
      if (window.history.pushState) {
        window.history.pushState(null, '', '#home');
      }
    });
  });

  // If page loaded with #home hash, ensure exact top alignment
  if (window.location.hash === '#home' || !window.location.hash) {
    window.scrollTo(0, 0);
  }


  /* ==========================================================================
     4. PROJECT FILTERING TABS & INTERACTIVE DETAIL MODAL
     ========================================================================== */
  if (filterBtns.length > 0 && projectCards.length > 0) {
    filterBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        // Toggle active button
        filterBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');

        const filterValue = btn.getAttribute('data-filter');

        projectCards.forEach(card => {
          const categories = card.getAttribute('data-category').split(' ');

          if (filterValue === 'all' || categories.includes(filterValue)) {
            card.style.display = 'flex';
            setTimeout(() => {
              card.style.opacity = '1';
              card.style.transform = 'translateY(0)';
            }, 10);
          } else {
            card.style.opacity = '0';
            card.style.transform = 'translateY(10px)';
            setTimeout(() => {
              card.style.display = 'none';
            }, 200);
          }
        });
      });
    });
  }

  // Project Detail Catalog Data (ordered newest-first: p10 -> p9 -> p8 -> p7 -> p6 -> p5 -> p4 -> p3 -> p2 -> p1)
  const projectCatalog = {
    p10: {
      title: "NPT Mobile",
      badge: {
        id: "Freelance Pribadi",
        en: "Personal Freelance"
      },
      badgeClass: "badge-blue",
      desc: {
        id: "SuperApps internal Wedding Organizer Nikahan Project Tegal (NPT) berbasis Flutter yang dirancang skalabel untuk terus dikembangkan. Versi saat ini mengintegrasikan modul Pembuat Invoice & Keuangan klien serta Digital Guestbook dalam satu aplikasi mobile.",
        en: "An internal Flutter SuperApp for Nikahan Project Tegal (NPT) Wedding Organizer, architected for modular expansion. Currently integrates a Client Invoice & Finance manager alongside a Digital Guestbook in one unified mobile app."
      },
      contributions: {
        id: [
          "Merancang dan membangun arsitektur aplikasi mobile modular dari nol menggunakan Flutter agar siap menampung berbagai fitur internal Wedding Organizer di masa depan.",
          "Membangun halaman awal SuperApps NPT Mobile v2.0.0 sebagai pusat navigasi terpadu untuk operasional Nikahan Project Tegal.",
          "Mengembangkan penuh modul Invoice & Keuangan NPT guna mengelola data acara klien, perhitungan total biaya, serta status pelunasan (Lunas / Belum Lunas).",
          "Mengembangkan penuh modul Digital Guestbook untuk manajemen daftar tamu, pencarian real-time, pencatatan jam check-in, jumlah rombongan, foto tamu, serta fitur cetak."
        ],
        en: [
          "Architected and developed a modular Flutter mobile application from scratch, designed for future internal Wedding Organizer feature expansion.",
          "Built the unified NPT Mobile v2.0.0 SuperApp launcher screen streamlining operations for Nikahan Project Tegal.",
          "Implemented the NPT Invoice & Finance module handling client wedding events, billing totals, and payment tracking (Paid / Unpaid).",
          "Built the Digital Guestbook module featuring real-time guest search, check-in timestamps, party size counters, photo indicators, and printing support."
        ]
      },
      tech: ["Flutter"],
      repoUrl: "https://github.com/humam-ashaq/npt-mobile",
      demoUrl: null,
      slides: [
        {
          image: "assets/projects/10/slide1.jpeg",
          caption: {
            id: "Halaman Awal SuperApps NPT Mobile",
            en: "NPT Mobile SuperApp Home Screen"
          }
        },
        {
          image: "assets/projects/10/slide2.jpeg",
          caption: {
            id: "Tampilan Dashboard Modul Invoice",
            en: "Invoice Module Dashboard"
          }
        },
        {
          image: "assets/projects/10/slide3.jpeg",
          caption: {
            id: "Tampilan Display Digital Guestbook",
            en: "Digital Guestbook Display"
          }
        }
      ]
    },
    p9: {
      title: "ABBANSA E-School",
      badge: {
        id: "Tugas Akhir",
        en: "Final Thesis"
      },
      badgeClass: "badge-coral",
      desc: {
        id: "Sistem E-School & otomatisasi rapor narasi PAUD berbasis kecerdasan buatan (intelligent narrative reporting) untuk mengolah data perkembangan siswa menjadi laporan terstruktur secara otomatis. Dilengkapi portal Admin/Operator, Guru, dan Wali Murid menggunakan FastAPI, PostgreSQL, serta VueJS.",
        en: "An early childhood E-School & automated narrative report system with intelligent narrative reporting that processes student developmental records into structured reports. Features dedicated Admin/Operator, Teacher, and Parent portals built with FastAPI, PostgreSQL, and VueJS."
      },
      contributions: {
        id: [
          "Merancang dan mengembangkan sistem backend menggunakan FastAPI untuk memproses aliran data sekolah elektronik secara efisien dan aman.",
          "Membangun fitur intelligent narrative reporting (pelaporan naratif cerdas) yang secara otomatis mengolah dan menyajikan data perkembangan akademik menjadi laporan berbasis teks yang terstruktur dan mudah dipahami.",
          "Merancang arsitektur database untuk mengakomodasi berbagai entitas sekolah dan memastikan keamanan serta efisiensi aliran data di dalam sistem."
        ],
        en: [
          "Designed and developed the backend system using FastAPI to process electronic school data flows efficiently and securely.",
          "Built an intelligent narrative reporting feature that automatically transforms academic and developmental data into structured, readable text reports.",
          "Architected the PostgreSQL database to accommodate diverse school entities while ensuring data security and efficient data flow across the system."
        ]
      },
      tech: ["FastAPI", "PostgreSQL", "VueJS"],
      repoUrls: [
        { label: { id: "Repo Frontend", en: "Frontend Repo" }, url: "https://github.com/humam-ashaq/e-school-fe" },
        { label: { id: "Repo Backend", en: "Backend Repo" }, url: "https://github.com/humam-ashaq/e-school-be" }
      ],
      demoUrl: "https://abbansa.web.id/",
      slides: [
        {
          image: "assets/projects/9/slide1.png",
          caption: {
            id: "Tampilan Dashboard Admin / Operator Sekolah",
            en: "School Admin / Operator Dashboard"
          }
        },
        {
          image: "assets/projects/9/slide2.png",
          caption: {
            id: "Tampilan Dashboard Guru",
            en: "Teacher Dashboard"
          }
        },
        {
          image: "assets/projects/9/slide3.png",
          caption: {
            id: "Tampilan Dashboard Wali Murid",
            en: "Parent / Guardian Portal Dashboard"
          }
        }
      ]
    },
    p8: {
      title: "Safartranss",
      badge: {
        id: "Freelance at Tegal IT Solutions",
        en: "Freelance at Tegal IT Solutions"
      },
      badgeClass: "badge-green",
      desc: {
        id: "Platform layanan sewa kendaraan (Car Rental) dan transportasi profesional dengan dukungan konten dinamis. Saya merancang integrasi backend REST API berbasis Laravel (CMS & dokumentasi API) serta mengembangkan antarmuka website pengguna yang cepat dan responsif menggunakan Astro.js.",
        en: "A car rental and professional transport services platform with dynamic content management. Designed backend REST API integrations powered by Laravel (admin CMS & API documentation) and developed a fast, responsive user interface using Astro.js."
      },
      contributions: {
        id: [
          "Merancang dan membangun antarmuka website publik Safartranss menggunakan Astro.js untuk penyajian katalog armada kendaraan, layanan antar-jemput, artikel, dan kontak secara responsif.",
          "Mengembangkan integrasi REST API backend berbasis Laravel guna mendukung sinkronisasi konten dinamis, autentikasi pengguna, dan alur data aplikasi.",
          "Menyediakan modul dashboard admin CMS untuk manajemen halaman, artikel blog, galeri media, banner slide, navigasi menu, dan konten dinamis company profile.",
          "Menyusun dokumentasi REST API (/api/v1/...) secara terstruktur langsung di dalam panel sistem untuk mempermudah integrasi antara frontend dan backend."
        ],
        en: [
          "Designed and built the public-facing Safartranss car rental website using Astro.js for responsive vehicle showcase, shuttle service pages, articles, and contact flows.",
          "Engineered Laravel backend REST API integrations powering dynamic content synchronization, authentication, and core platform services.",
          "Implemented admin CMS dashboard workflows for managing pages, blog posts, media libraries, banner sliders, menus, and dynamic company profile content.",
          "Documented structured REST API endpoints (/api/v1/...) inside the platform to streamline frontend and backend integration."
        ]
      },
      tech: ["Laravel", "Astro.js"],
      repoUrl: null,
      demoUrl: "https://safartranss.com/id",
      slides: [
        {
          image: "assets/projects/8/slide1.png",
          caption: {
            id: "Tampilan Halaman Utama Website Safartranss",
            en: "Safartranss Website Home Page"
          }
        },
        {
          image: "assets/projects/8/slide2.png",
          caption: {
            id: "Tampilan Dashboard Admin & CMS Konten",
            en: "Admin Dashboard & Content CMS"
          }
        },
        {
          image: "assets/projects/8/slide3.png",
          caption: {
            id: "Dokumentasi REST API (/api/v1)",
            en: "REST API Documentation (/api/v1)"
          }
        }
      ]
    },
    p7: {
      title: "Billing POS Mikrotik - JKB Telematika",
      badge: {
        id: "Freelance at Tegal IT Solutions",
        en: "Freelance at Tegal IT Solutions"
      },
      badgeClass: "badge-brown",
      desc: {
        id: "Sistem billing admin ISP dan Point of Sale (POS) terintegrasi MikroTik untuk JKB Telematika. Saya merancang arsitektur backend, logika penagihan (invoice, jatuh tempo, isolir, & voucher hotspot), serta antarmuka dashboard monitoring menggunakan Laravel, Inertia.js, dan React.",
        en: "An ISP admin billing and Point of Sale (POS) system with MikroTik integration for JKB Telematika. Developed the backend architecture, billing workflows (invoicing, overdue tracking, isolation, & hotspot vouchers), and monitoring dashboard UI using Laravel, Inertia.js, and React."
      },
      contributions: {
        id: [
          "Merancang arsitektur backend modul billing admin dan sistem Point of Sale (POS) berbasis Laravel serta Inertia.js untuk operasional JKB Telematika Indonesia.",
          "Mengembangkan integrasi billing dengan MikroTik untuk pengelolaan paket internet, sinkronisasi status router, isolir manajemen, dan manajemen voucher hotspot.",
          "Membangun logika penagihan pelanggan, pelacakan tagihan jatuh tempo (overdue invoice), perhitungan revenue & outstanding, serta pelaporan keuangan.",
          "Mengimplementasikan dashboard admin interaktif menggunakan React untuk memantau KPI penagihan harian, pelanggan aktif, filter cabang/MikroTik, dan status sinkronisasi."
        ],
        en: [
          "Architected the admin billing backend and Point of Sale (POS) modules using Laravel and Inertia.js for JKB Telematika Indonesia's ISP operations.",
          "Built MikroTik billing integrations covering internet plan provisioning, router status synchronization, automated service isolation, and hotspot voucher management.",
          "Implemented customer invoicing workflows, overdue payment tracking, monthly revenue/outstanding metrics, and financial reporting.",
          "Developed interactive React admin dashboard views for monitoring daily billing KPIs, active subscribers, multi-branch/MikroTik filtering, and device sync status."
        ]
      },
      tech: ["Laravel", "Inertia.js", "React"],
      repoUrl: null,
      demoUrl: null,
      slides: [
        {
          image: "assets/projects/7/slide1.png",
          caption: {
            id: "Tampilan Dashboard Admin Billing POS & Monitoring MikroTik",
            en: "Billing POS & MikroTik Monitoring Admin Dashboard"
          }
        }
      ]
    },
    p6: {
      title: "BNI Leaderboard Event Module - PLN Mobile",
      badge: {
        id: "Magang PT PLN ICON PLUS",
        en: "Internship at PT PLN ICON PLUS"
      },
      badgeClass: "badge-blue",
      desc: {
        id: "Modul event gamifikasi berskala nasional pada Super-App PLN Mobile (kolaborasi BNI). Sebagai Backend Developer, saya membangun REST API high-performance dan high-concurrency menggunakan Java Vert.x, mengelola basis data PostgreSQL untuk perhitungan poin serta klasemen real-time, dan mengamankan integrasi webview.",
        en: "A nationwide gamification event module within the PLN Mobile Super-App (BNI collaboration). As Backend Developer, I built high-performance, high-concurrency REST APIs using Java Vert.x, managed PostgreSQL schemas for real-time points and rankings, and secured webview integration."
      },
      contributions: {
        id: [
          "Merancang dan membangun penuh layanan backend reactive serta REST API berkinerja tinggi menggunakan Java Vert.x untuk menangani ribuan transaksi data dengan konkurensi tinggi pada event nasional PLN Mobile x BNI.",
          "Mengembangkan endpoint (/v1/leaderboard/...) untuk pengelolaan periode event, daftar peringkat klasemen berhalaman (pagination), serta pencarian skor dan peringkat spesifik pengguna secara real-time.",
          "Mengelola arsitektur dan optimasi basis data PostgreSQL guna memastikan integritas dan konsistensi data perolehan poin peserta.",
          "Mengamankan alur integrasi antara modul webview event dan sistem inti Super-App PLN Mobile serta menyusun dokumentasi API standar OpenAPI 3 (Swagger)."
        ],
        en: [
          "Designed and built full reactive backend services and high-performance REST APIs with Java Vert.x to handle high-concurrency point transactions for the nationwide PLN Mobile x BNI event.",
          "Developed API endpoints (/v1/leaderboard/...) supporting event period retrieval, paginated leaderboard rankings, and real-time user rank lookups.",
          "Architected and managed the PostgreSQL database to preserve data integrity and query speed across massive user point transactions.",
          "Secured integration flows between the event webview module and PLN Mobile core systems while producing OpenAPI 3 (Swagger) documentation."
        ]
      },
      tech: ["Java Vert.x", "PostgreSQL"],
      repoUrl: null,
      demoUrl: null,
      slides: [
        {
          image: "assets/projects/6/slide1.png",
          caption: {
            id: "Beranda PLN Mobile dengan Banner Event BNI",
            en: "PLN Mobile Home Screen Featuring BNI Event Banner"
          }
        },
        {
          image: "assets/projects/6/cover dan slide 2.png",
          caption: {
            id: "Halaman Event BNI Leaderboard (Webview)",
            en: "BNI Leaderboard Event Page (Webview)"
          }
        },
        {
          image: "assets/projects/6/slide3.png",
          caption: {
            id: "Dokumentasi REST API Leaderboard (Swagger / OAS3)",
            en: "Leaderboard REST API Documentation (Swagger / OAS3)"
          }
        }
      ]
    },
    p5: {
      title: "TicketOps",
      badge: {
        id: "Magang PT PLN ICON PLUS",
        en: "Internship at PT PLN ICON PLUS"
      },
      badgeClass: "badge-purple",
      desc: {
        id: "Aplikasi manajemen tugas dan proyek kolaboratif yang mengintegrasikan sistem gamifikasi (XP, Badge & Leaderboard) untuk meningkatkan produktivitas tim. Sebagai Backend Developer, saya merancang penuh arsitektur REST API menggunakan Go (Gin), manajemen database PostgreSQL, keamanan JWT/API Key, serta kontainerisasi Docker.",
        en: "A collaborative task and project management application integrating gamification (XP, Badges & Leaderboard) to boost team productivity. Built the full REST API architecture with Go (Gin), PostgreSQL database management, JWT & API Key security, and Docker containerization."
      },
      contributions: {
        id: [
          "Merancang dan membangun penuh arsitektur REST API backend (/api/v1) menggunakan Go dan framework Gin untuk modul autentikasi, pengguna, proyek, epic, tiket, serta sistem gamifikasi (XP, streak, badge, dan leaderboard).",
          "Mendesain skema dan mengelola basis data relasional PostgreSQL guna menangani relasi antar tiket, proyek, peran tim, dan perhitungan progres gamifikasi.",
          "Mengimplementasikan keamanan endpoint dan manajemen sesi berbasis JWT (termasuk refresh token & ganti kata sandi) serta validasi X-API-Key.",
          "Menyusun dokumentasi REST API interaktif standar OpenAPI 3 (Swagger) dan menyiapkan kontainerisasi Docker untuk deployment yang konsisten dan terukur."
        ],
        en: [
          "Designed and built the complete REST API architecture (/api/v1) using Go and the Gin framework covering authentication, users, projects, epics, tickets, and gamification mechanics (XP, streaks, badges, and leaderboard).",
          "Architected and managed the PostgreSQL relational database schema supporting task workflows, team roles, ticket states, and gamification tracking.",
          "Implemented endpoint security and session management with JWT (including refresh tokens and password updates) alongside X-API-Key protection.",
          "Authored interactive OpenAPI 3 (Swagger) API documentation and containerized the backend service with Docker for reliable deployment."
        ]
      },
      tech: ["Go (Gin)", "PostgreSQL", "Docker"],
      repoUrl: "https://github.com/humam-ashaq/taskmgr-ticketing-gamification",
      demoUrl: null,
      slides: [
        {
          image: "assets/projects/5/slide1.png",
          caption: {
            id: "Dashboard Web & Sistem Gamifikasi (Frontend oleh Rekan Tim)",
            en: "Web Dashboard & Gamification UI (Frontend by Teammate)"
          }
        },
        {
          image: "assets/projects/5/slide2.png",
          caption: {
            id: "Dokumentasi REST API (Swagger / OpenAPI 3)",
            en: "REST API Documentation (Swagger / OpenAPI 3)"
          }
        }
      ]
    },
    p4: {
      title: "Momstretch+",
      badge: {
        id: "Capstone",
        en: "Capstone"
      },
      badgeClass: "badge-coral",
      desc: {
        id: "Aplikasi pendukung peregangan dan monitoring kesehatan mental untuk ibu pasca melahirkan. Dilengkapi panduan gerakan senam nifas berbasis real-time AI Pose Estimation (LSTM), tes skrining baby blues metode EPDS, serta artikel edukasi pemulihan.",
        en: "A postpartum stretching companion and mental health monitoring app for new mothers. Features real-time AI Pose Estimation (LSTM) guidance for postpartum exercises, EPDS baby blues screening tracking, and recovery education articles."
      },
      contributions: {
        id: [
          "Mengembangkan penuh aplikasi mobile menggunakan Flutter, meliputi fitur panduan stretching pasca persalinan, kuesioner tes kesehatan mental EPDS beserta grafik riwayat skor, dan modul artikel edukasi.",
          "Merancang dan membangun keseluruhan sistem backend serta REST API menggunakan Flask yang terintegrasi dengan basis data MongoDB.",
          "Menghubungkan model AI ke aplikasi untuk pemantauan ketepatan postur gerakan peregangan secara real-time.",
          "Membantu proses training data AI Pose Estimation berbasis LSTM untuk klasifikasi gerakan senam pasca melahirkan."
        ],
        en: [
          "Developed the full mobile application in Flutter, including postpartum stretching guides, EPDS mental health screening questionnaires with score history charts, and educational articles.",
          "Designed and built the complete Flask backend and REST APIs integrated with a MongoDB database.",
          "Integrated AI inference into the mobile app for real-time stretching posture validation.",
          "Assisted in training the LSTM-based AI Pose Estimation model for postpartum stretching movement classification."
        ]
      },
      tech: ["Flutter", "Flask", "MongoDB", "AI Pose Estimation - LSTM"],
      repoUrls: [
        { label: { id: "Repo Mobile", en: "Mobile Repo" }, url: "https://github.com/humam-ashaq/momstretch" },
        { label: { id: "Repo Backend", en: "Backend Repo" }, url: "https://github.com/humam-ashaq/momstretch-backend" }
      ],
      demoUrl: "https://bit.ly/48LeBJn",
      slides: [
        {
          image: "assets/projects/4/slide1.png",
          caption: {
            id: "Sampul & Gambaran Umum Momstretch+",
            en: "Momstretch+ Title & Overview"
          }
        },
        {
          image: "assets/projects/4/slide2.png",
          caption: {
            id: "Latar Belakang & Tantangan Pasca Persalinan",
            en: "Postpartum Background & Challenges"
          }
        },
        {
          image: "assets/projects/4/slide3.png",
          caption: {
            id: "Solusi: AI Pose Estimation & Tes Kesehatan Mental EPDS",
            en: "Solution: AI Pose Estimation & EPDS Screening"
          }
        },
        {
          image: "assets/projects/4/slide4.png",
          caption: {
            id: "Layanan Utama: Stretching, Cek Mood & Edukasi",
            en: "Core Services: Stretching, Mood Check & Education"
          }
        },
        {
          image: "assets/projects/4/slide5.png",
          caption: {
            id: "Pratinjau Antarmuka & Deteksi Gerakan Real-Time",
            en: "Mobile UI Gallery & Real-Time Pose Detection"
          }
        },
        {
          image: "assets/projects/4/slide6.png",
          caption: {
            id: "QR Code Akses & Demo Aplikasi",
            en: "App Access & Demo QR Code"
          }
        }
      ]
    },
    p3: {
      title: "Wildlife Sanctuary",
      badge: {
        id: "Game Dev - Smt. 6",
        en: "Game Dev - Sem. 6"
      },
      badgeClass: "badge-green",
      desc: {
        id: "Game simulasi 2D Top-Down bergaya pixel art tentang pengelolaan dan perawatan suaka margasatwa. Pemain menjaga kesehatan dan kebersihan hewan untuk memperoleh EXP serta gold guna memperluas kandang dan membuka satwa baru.",
        en: "A 2D Top-Down pixel-art simulation game about managing and caring for a wildlife sanctuary. Players maintain animal health and cleanliness to earn EXP and gold for expanding enclosures and unlocking new species."
      },
      contributions: {
        id: [
          "Merancang keseluruhan desain game simulasi 2D Top-Down bergaya pixel art, termasuk alur progresi level, EXP, dan ekonomi gold.",
          "Mengembangkan penuh mekanik gameplay menggunakan Unity dan C#, meliputi kontrol joystick mobile, perawatan serta pembersihan kandang hewan, dan perluasan area suaka.",
          "Membangun antarmuka pengguna (UI/HUD) lengkap mulai dari menu utama, panel status Gold/Level/EXP, hingga fitur Wildlife Shop untuk pembelian satwa baru.",
          "Menyusun dokumentasi Manual Book permainan sebagai panduan fitur dan kontrol bagi pemain."
        ],
        en: [
          "Designed the full 2D Top-Down pixel-art simulation game, including the leveling, EXP, and gold economy progression loops.",
          "Implemented end-to-end gameplay mechanics in Unity and C#, including mobile virtual joystick movement, animal care and enclosure cleaning interactions, and sanctuary expansion.",
          "Built complete UI/HUD interfaces from the home menu and Gold/Level/EXP status panel to the in-game Wildlife Shop for purchasing new animals.",
          "Authored the game's Manual Book documentation detailing features and player controls."
        ]
      },
      tech: ["Unity", "C#"],
      repoUrl: "https://github.com/humam-ashaq/wildlife-sanctuary",
      demoUrl: null,
      manualUrl: "https://docs.google.com/document/d/1cf9KaXz_OAQSKalEkBngHvn-w9rIK3j-/edit?usp=sharing&ouid=109814672946544433812&rtpof=true&sd=true",
      slides: [
        {
          image: "assets/projects/3/cover dan slide1.jpg",
          caption: {
            id: "Halaman Menu / Home",
            en: "Home Menu Screen"
          }
        },
        {
          image: "assets/projects/3/slide2.jpg",
          caption: {
            id: "In-Game Gameplay",
            en: "In-Game Gameplay"
          }
        },
        {
          image: "assets/projects/3/slide3.jpg",
          caption: {
            id: "Toko Game (Wildlife Shop)",
            en: "In-Game Store (Wildlife Shop)"
          }
        }
      ]
    },
    p2: {
      title: "Postpartum Article Scraping",
      badge: {
        id: "Big Data - Smt. 6",
        en: "Big Data - Sem. 6"
      },
      badgeClass: "badge-blue",
      desc: {
        id: "Aplikasi web scraping dan analisis Big Data untuk mengumpulkan artikel perawatan bayi serta postpartum, lalu menyimpannya ke MongoDB. Sistem ini menyajikan data teks melalui Word Cloud, grafik 20 kata paling sering muncul, serta tren jumlah artikel per bulan di Streamlit.",
        en: "A Big Data web scraping and analytics application that collects infant care and postpartum articles and stores them in MongoDB. It visualizes text insights through a Word Cloud, a top-20 frequent words chart, and monthly article posting trends in Streamlit."
      },
      contributions: {
        id: [
          "Membangun pipeline web scraping otomatis untuk mengumpulkan data artikel perawatan bayi dan postpartum menggunakan Python.",
          "Mengintegrasikan penyimpanan dataset hasil scraping ke dalam basis data NoSQL MongoDB.",
          "Merancang dashboard interaktif untuk visualisasi Word Cloud, grafik 20 kata paling sering muncul, dan tren jumlah artikel per bulan menggunakan Streamlit.",
          "Melakukan deployment aplikasi ke platform Hugging Face Spaces agar dapat diakses secara daring."
        ],
        en: [
          "Built an automated Python web scraping pipeline to collect infant care and postpartum articles.",
          "Integrated scraped article dataset persistence into a MongoDB NoSQL database.",
          "Designed an interactive Streamlit dashboard displaying a Word Cloud, top-20 frequent words, and monthly article trend charts.",
          "Deployed the web application to Hugging Face Spaces for online access."
        ]
      },
      tech: ["Python", "Streamlit", "Hugging Face"],
      repoUrl: "https://huggingface.co/spaces/humam-ashaq/postpartum-article-scraping/tree/main",
      demoUrl: "https://drive.google.com/file/d/1jkPM4Usi27v9TJs_rtLewHjlb9UV4XZC/view?usp=sharing",
      slides: [
        {
          image: "assets/projects/2/cover dan slide1.png",
          caption: {
            id: "Antarmuka Scraper & Tabel Data Artikel (MongoDB)",
            en: "Scraper Interface & Article Data Table (MongoDB)"
          }
        },
        {
          image: "assets/projects/2/slide2.png",
          caption: {
            id: "Visualisasi Word Cloud Kata Dominan",
            en: "Dominant Keywords Word Cloud Visualization"
          }
        },
        {
          image: "assets/projects/2/slide3.png",
          caption: {
            id: "Grafik Tren 20 Kata Paling Sering Muncul",
            en: "Top 20 Most Frequent Words Chart"
          }
        },
        {
          image: "assets/projects/2/slide4.png",
          caption: {
            id: "Grafik Distribusi Jumlah Artikel per Bulan",
            en: "Monthly Article Publication Distribution Chart"
          }
        }
      ]
    },
    p1: {
      title: "Poverty Lens",
      badge: {
        id: "Capstone • Mobile, AI & Backend",
        en: "Capstone • Mobile, AI & Backend"
      },
      badgeClass: "badge-coral",
      desc: {
        id: "Aplikasi Pemetaan Kemiskinan Guna Penyaluran Bantuan Tepat Sasaran. Aplikasi ini didukung dengan teknologi computer vision berupa segmentasi pada peta dan perhitungan tingkat kepadatan penduduk di wilayah Kota Tegal.",
        en: "A poverty mapping application designed for targeted aid distribution, powered by computer vision map segmentation and population density estimation in Tegal City."
      },
      contributions: {
        id: [
          "Mengembangkan aplikasi versi mobile menggunakan Flutter serta melakukan pengujian (testing).",
          "Membantu pengoptimalan sistem backend menggunakan Python dan Flask.",
          "Melakukan training data machine learning untuk segmentasi peta berbasis computer vision."
        ],
        en: [
          "Developed the mobile application version using Flutter and conducted system testing.",
          "Assisted in optimizing the backend service using Python and Flask.",
          "Trained machine learning models for computer vision-based map segmentation."
        ]
      },
      tech: ["Flutter", "Python", "Flask"],
      repoUrl: "https://github.com/humam-ashaq/PovertyLens-Mobile",
      demoUrl: null,
      slides: [
        {
          image: "assets/projects/1/slide1.png",
          caption: "Home Page Web Version"
        },
        {
          image: "assets/projects/1/slide2.png",
          caption: "Main Feature Web Version"
        }
      ]
    }
  };

  function localizeValue(value) {
    if (value && typeof value === 'object' && !Array.isArray(value)) {
      return value[currentLang] || value.id || value.en || '';
    }
    return value || '';
  }

  function renderSlideMedia(slide, title) {
    if (!slide) return '';
    if (slide.image) {
      const caption = localizeValue(slide.caption);
      return `<img src="${encodeURI(slide.image)}" alt="${title} — ${caption}" class="showcase-img" loading="lazy" />`;
    }
    return slide.mockup || '';
  }

  function renderCarouselSlide() {
    const data = projectCatalog[currentModalPid];
    if (!data) return;

    const showcaseContent = document.getElementById('modal-showcase-content');
    const captionBar = document.getElementById('modal-showcase-caption');
    const dotsContainer = document.getElementById('modal-showcase-dots');

    const slides = data.slides || [];
    if (slides.length === 0) return;

    const currentSlide = slides[currentSlideIndex];
    const titleText = localizeValue(data.title);
    const captionText = localizeValue(currentSlide.caption);

    if (showcaseContent) {
      showcaseContent.style.opacity = '0';
      setTimeout(() => {
        showcaseContent.innerHTML = renderSlideMedia(currentSlide, titleText);
        showcaseContent.style.opacity = '1';
      }, 120);
    }

    if (captionBar) {
      captionBar.textContent = `${titleText} — ${captionText} (${currentSlideIndex + 1} / ${slides.length})`;
    }

    if (dotsContainer) {
      const dots = dotsContainer.querySelectorAll('.showcase-dot');
      dots.forEach((dot, idx) => {
        if (idx === currentSlideIndex) {
          dot.classList.add('active');
        } else {
          dot.classList.remove('active');
        }
      });
    }
  }

  function prevSlide() {
    const data = projectCatalog[currentModalPid];
    if (!data || !data.slides || data.slides.length <= 1) return;
    currentSlideIndex = (currentSlideIndex - 1 + data.slides.length) % data.slides.length;
    renderCarouselSlide();
  }

  function nextSlide() {
    const data = projectCatalog[currentModalPid];
    if (!data || !data.slides || data.slides.length <= 1) return;
    currentSlideIndex = (currentSlideIndex + 1) % data.slides.length;
    renderCarouselSlide();
  }

  function goToSlide(idx) {
    currentSlideIndex = idx;
    renderCarouselSlide();
  }

  window.prevSlide = prevSlide;
  window.nextSlide = nextSlide;
  window.goToSlide = goToSlide;

  function openProjectModal(pid, initialSlide = 0) {
    const data = projectCatalog[pid];
    if (!data || !projectModal || !modalContentBody) return;

    currentModalType = 'project';
    currentModalPid = pid;
    currentModalCid = null;
    if (projectModalDialog) projectModalDialog.classList.remove('is-cert-modal');
    const slides = data.slides || [];
    currentSlideIndex = Math.max(0, Math.min(initialSlide, Math.max(0, slides.length - 1)));

    const currentSlide = slides[currentSlideIndex] || { caption: 'Overview', mockup: '' };
    const titleText = localizeValue(data.title);
    const badgeText = localizeValue(data.badge);
    const contributionsList = localizeValue(data.contributions) || [];
    const captionText = localizeValue(currentSlide.caption);
    const hasMultipleSlides = slides.length > 1;
    const contribHeading = (translations[currentLang] && translations[currentLang].modal_contrib_heading)
      || 'Peran &amp; Kontribusi Utama dalam Proyek:';

    const demoBtnHtml = data.demoUrl
      ? `<a href="${data.demoUrl}" target="_blank" rel="noopener noreferrer" class="btn btn-accent" style="padding: 8px 18px; font-size: 0.84rem;">
           ${(translations[currentLang] && translations[currentLang].project_demo_btn) || 'Demo Aplikasi'} <span class="btn-emoji">💻</span>
         </a>`
      : '';
    const manualBtnHtml = data.manualUrl
      ? `<a href="${data.manualUrl}" target="_blank" rel="noopener noreferrer" class="btn btn-accent" style="padding: 8px 18px; font-size: 0.84rem;">
           ${(translations[currentLang] && translations[currentLang].project_manual_btn) || 'Manual Book'} <span class="btn-emoji">📖</span>
         </a>`
      : '';
    const repoList = Array.isArray(data.repoUrls)
      ? data.repoUrls
      : (data.repoUrl
          ? [{ label: (translations[currentLang] && translations[currentLang].project_code_btn) || 'Kode Sumber', url: data.repoUrl }]
          : []);
    const repoBtnHtml = repoList.map(repo => `
      <a href="${repo.url}" target="_blank" rel="noopener noreferrer" class="btn btn-outline" style="padding: 8px 18px; font-size: 0.84rem;">
        ${localizeValue(repo.label)} <span class="btn-emoji">↗</span>
      </a>
    `).join('');
    const actionButtonsHtml = (demoBtnHtml || manualBtnHtml || repoBtnHtml)
      ? `<div style="display: flex; gap: 10px; align-items: center; flex-wrap: wrap;">${demoBtnHtml}${manualBtnHtml}${repoBtnHtml}</div>`
      : '';

    modalContentBody.innerHTML = `
      <div class="modal-top-bar">
        <div class="modal-header-info">
          <span class="modal-category-badge ${data.badgeClass || 'badge-coral'}">${badgeText}</span>
          <h3 class="modal-title">${titleText}</h3>
        </div>
        <button type="button" class="modal-close-btn" id="modal-inner-close" onclick="closeProjectModal()" aria-label="Tutup jendela modal">✕</button>
      </div>

      <div class="modal-showcase-box">
        ${hasMultipleSlides ? '<button type="button" class="carousel-arrow arrow-prev" aria-label="Slide sebelumnya" onclick="prevSlide()">‹</button>' : ''}
        <div class="showcase-content-area" id="modal-showcase-content">
          ${renderSlideMedia(currentSlide, titleText)}
        </div>
        ${hasMultipleSlides ? '<button type="button" class="carousel-arrow arrow-next" aria-label="Slide berikutnya" onclick="nextSlide()">›</button>' : ''}
        
        <div class="showcase-caption-bar" id="modal-showcase-caption">
          ${titleText} — ${captionText} (${currentSlideIndex + 1} / ${slides.length})
        </div>
      </div>

      ${hasMultipleSlides ? `
        <div class="showcase-dots-row" id="modal-showcase-dots">
          ${slides.map((_, idx) => `
            <button type="button" class="showcase-dot ${idx === currentSlideIndex ? 'active' : ''}" onclick="goToSlide(${idx})" aria-label="Slide ${idx + 1}"></button>
          `).join('')}
        </div>
      ` : ''}

      <div class="modal-contributions-card">
        <h4 class="contrib-title">
          <span class="contrib-title-icon">📋</span> ${contribHeading}
        </h4>
        <ul class="contrib-list">
          ${contributionsList.map(point => `
            <li class="contrib-item">
              <span class="contrib-check">✓</span>
              <span class="contrib-text">${point}</span>
            </li>
          `).join('')}
        </ul>
      </div>

      <div class="modal-actions-row">
        <div class="modal-chips-row">
          ${data.tech.map(t => `<span class="p-chip">${t}</span>`).join('')}
        </div>
        ${actionButtonsHtml}
      </div>
    `;

    projectModal.classList.add('active');
    projectModal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  function closeProjectModal() {
    if (!projectModal) return;
    projectModal.classList.remove('active');
    projectModal.setAttribute('aria-hidden', 'true');
    if (projectModalDialog) projectModalDialog.classList.remove('is-cert-modal');
    currentModalType = null;
    document.body.style.overflow = '';
  }
  window.closeProjectModal = closeProjectModal;

  // Certificate Catalog Data for Modal Image Preview (newest first)
  const certCatalog = {
    c6: {
      title: {
        id: "Hak Cipta (HKI) — Sistem E-School & Rapor Narasi PAUD",
        en: "Copyright Registration (HKI) — E-School & PAUD Narrative Report System"
      },
      issuer: {
        id: "Kementerian Hukum RI (Ditjen Kekayaan Intelektual) • No. 001316040 (30 Juni 2026)",
        en: "Ministry of Law of the Republic of Indonesia (DGIP) • Reg. 001316040 (June 30, 2026)"
      },
      image: "assets/certificates/previews/hki-abbansa-2026.png"
    },
    c5: {
      title: {
        id: "IDCamp 2025 — AI Back-End Developer (Level Menengah)",
        en: "IDCamp 2025 — AI Back-End Developer (Intermediate)"
      },
      issuer: {
        id: "Indosat Ooredoo Hutchison & Dicoding Indonesia • IDCAMP2025/L2-BE-036 (16 Maret 2026)",
        en: "Indosat Ooredoo Hutchison & Dicoding Indonesia • IDCAMP2025/L2-BE-036 (March 16, 2026)"
      },
      image: "assets/certificates/previews/idcamp-2025.png"
    },
    c4: {
      title: {
        id: "Sertifikat Penyelesaian Magang — PLN Mobile",
        en: "Certificate of Completion — PLN Mobile Internship"
      },
      issuer: {
        id: "PT Indonesia Comnets Plus (PLN Icon Plus) • 121236/STF/03/PST/2025 (12 Desember 2025)",
        en: "PT Indonesia Comnets Plus (PLN Icon Plus) • 121236/STF/03/PST/2025 (December 12, 2025)"
      },
      image: "assets/certificates/previews/pkl-pln-icon-plus-2025.png"
    },
    c3: {
      title: {
        id: "Sertifikat Kompetensi — Ilmuwan Data Muda (ADS)",
        en: "Certificate of Competence — Associate Data Scientist"
      },
      issuer: {
        id: "BNSP — LSP Teknologi Digital • DMI 1565 36445 2025 (15 Agustus 2025)",
        en: "BNSP — LSP Teknologi Digital • DMI 1565 36445 2025 (August 15, 2025)"
      },
      image: "assets/certificates/previews/bnsp-ads-2025.png"
    },
    c2: {
      title: {
        id: "Certificate of Completion — Search and AI",
        en: "Certificate of Completion — Search and AI"
      },
      issuer: {
        id: "Huawei Talent Online • ICT20250520024836 (20 Mei 2025)",
        en: "Huawei Talent Online • ICT20250520024836 (May 20, 2025)"
      },
      image: "assets/certificates/photo.png"
    },
    c1: {
      title: {
        id: "Pendanaan Program Ormawa Membangun Negeri (POMN) 2024",
        en: "Ormawa Membangun Negeri Program (POMN) Grant 2024"
      },
      issuer: {
        id: "Ditjen Pendidikan Vokasi Kemendikbudristek RI • 885/D4/DV.01.05/2024 (20 Desember 2024)",
        en: "Directorate General of Vocational Education, Kemendikbudristek RI • 885/D4/DV.01.05/2024 (December 20, 2024)"
      },
      image: "assets/certificates/previews/pomn-2024.png"
    }
  };

  function openCertModal(cid) {
    const data = certCatalog[cid];
    if (!data || !projectModal || !modalContentBody) return;

    currentModalType = 'cert';
    currentModalCid = cid;
    currentModalPid = null;
    if (projectModalDialog) projectModalDialog.classList.add('is-cert-modal');

    const titleText = localizeValue(data.title);
    const issuerText = localizeValue(data.issuer);
    const verifiedText = (translations[currentLang] && translations[currentLang].cert_verified_official) || 'Terverifikasi Resmi';
    const cvBtnText = (translations[currentLang] && translations[currentLang].cert_cv_btn) || 'Unduh CV Lengkap';

    const mediaHtml = data.image
      ? `<img src="${encodeURI(data.image)}" alt="${titleText}" class="cert-modal-img" />`
      : `<svg class="mockup-svg" viewBox="0 0 280 200" width="280" height="200" aria-hidden="true">
           <rect x="25" y="12" width="230" height="176" rx="10" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="2"/>
           <rect x="40" y="28" width="200" height="144" rx="6" fill="#F8FAFC" stroke="#E2E8F0" stroke-width="1"/>
           <circle cx="140" cy="60" r="18" fill="#2D4A6E" opacity="0.12"/>
           <text x="140" y="66" font-size="18" text-anchor="middle">🎖️</text>
           <text x="140" y="98" font-size="11" font-family="sans-serif" font-weight="700" fill="#2D4A6E" text-anchor="middle">PRATINJAU SERTIFIKAT</text>
           <text x="140" y="116" font-size="8" font-family="sans-serif" fill="#64748B" text-anchor="middle">${titleText}</text>
           <line x1="75" y1="142" x2="205" y2="142" stroke="#CBD5E1" stroke-width="1.5"/>
           <text x="140" y="156" font-size="7" font-family="sans-serif" fill="#94A3B8" text-anchor="middle">Simpan file sertifikat asli di assets/certificates/</text>
         </svg>`;

    modalContentBody.innerHTML = `
      <div class="cert-modal-header">
        <div class="cert-modal-title-group">
          <h3 class="cert-modal-title">${titleText}</h3>
          <p class="cert-modal-issuer">${issuerText}</p>
        </div>
        <button type="button" class="modal-close-btn" onclick="closeProjectModal()" aria-label="Tutup jendela sertifikat">✕</button>
      </div>

      <div class="cert-modal-showcase">
        ${mediaHtml}
      </div>

      <div class="cert-modal-footer">
        <span class="cert-verified-pill">${verifiedText}</span>
        <a href="assets/CV_Humam-Asathin-Haqqani.pdf" target="_blank" rel="noopener noreferrer" download class="btn btn-accent cert-modal-cv-btn">
          <span>${cvBtnText}</span>
          <span aria-hidden="true">↓</span>
        </a>
      </div>
    `;

    projectModal.classList.add('active');
    projectModal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }
  window.openCertModal = openCertModal;

  certCards.forEach(card => {
    const cid = card.getAttribute('data-cid');
    if (!cid) return;
    card.addEventListener('click', () => openCertModal(cid));
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openCertModal(cid);
      }
    });
  });

  // Make the ENTIRE PROJECT CARD CLICKABLE (dipencet di bagian manapun membuka modal)
  projectCards.forEach(card => {
    card.addEventListener('click', (e) => {
      // Don't intercept external anchor tags with target="_blank"
      if (e.target.closest('a[target="_blank"]')) return;
      e.preventDefault();
      const pid = card.getAttribute('data-pid');
      if (pid) {
        openProjectModal(pid);
      }
    });
  });

  // Modal triggers (buttons and links inside or outside cards)
  const modalTriggers = document.querySelectorAll('[data-open-modal]');
  modalTriggers.forEach(trigger => {
    trigger.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      const pid = trigger.getAttribute('data-open-modal');
      openProjectModal(pid);
    });
  });

  if (modalCloseBtn) modalCloseBtn.addEventListener('click', closeProjectModal);
  if (modalBackdrop) modalBackdrop.addEventListener('click', closeProjectModal);

  window.addEventListener('keydown', (e) => {
    if (projectModal && projectModal.classList.contains('active')) {
      if (e.key === 'Escape') {
        closeProjectModal();
      } else if (e.key === 'ArrowLeft') {
        prevSlide();
      } else if (e.key === 'ArrowRight') {
        nextSlide();
      }
    }
  });


  /* ==========================================================================
     5. CONTACT FORM HANDLING WITH MAILTO & FEEDBACK
     ========================================================================== */
  if (contactForm && formAlert) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();

      const name = (document.getElementById('name')?.value || '').trim();
      const email = (document.getElementById('email')?.value || '').trim();
      const message = (document.getElementById('message')?.value || '').trim();

      if (!name || !email || !message) {
        showAlert(translations[currentLang].form_error_msg, 'error');
        return;
      }

      const subjectText = `[Portfolio] Pesan dari ${name}`;
      const bodyText = `Nama: ${name}\nEmail: ${email}\n\nPesan:\n${message}`;
      const mailtoUrl = `mailto:humamasathin234@gmail.com?subject=${encodeURIComponent(subjectText)}&body=${encodeURIComponent(bodyText)}`;

      const submitBtn = document.getElementById('form-submit-btn');
      const originalHtml = submitBtn ? submitBtn.innerHTML : '';

      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.innerHTML = `<span>${currentLang === 'en' ? 'Opening email...' : 'Menyiapkan email...'}</span>`;
      }

      setTimeout(() => {
        const mailLauncher = document.createElement('a');
        mailLauncher.href = mailtoUrl;
        mailLauncher.style.display = 'none';
        document.body.appendChild(mailLauncher);
        mailLauncher.click();
        document.body.removeChild(mailLauncher);

        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.innerHTML = originalHtml;
        }
        contactForm.reset();
        showAlert(translations[currentLang].form_success_msg, 'success');
      }, 350);
    });
  }

  function showAlert(msg, type) {
    formAlert.textContent = msg;
    formAlert.className = `form-alert ${type}`;
    formAlert.style.display = 'block';

    setTimeout(() => {
      formAlert.style.display = 'none';
    }, 6000);
  }


  /* ==========================================================================
     6. RANDOMIZED FLOATING PILLS POSITIONS ON REFRESH
     ========================================================================== */
  function randomizeFloatingPills() {
    const pills = Array.from(document.querySelectorAll('.floating-pill'));
    if (!pills.length) return;

    const isMobile = window.innerWidth <= 768;

    // 5 distinct perimeter anchor zones around the photo circle.
    // 'mid-right' has allowSE: false so the wide 'Software Engineering' pill
    // never covers the user's face in the upper-right center of the portrait.
    const desktopZones = [
      { id: 'top-right', top: -16, right: -18 },
      { id: 'top-left', top: 16, left: -28 },
      { id: 'mid-right', top: 122, right: -32, allowSE: false },
      { id: 'bottom-left', bottom: 65, left: -28 },
      { id: 'bottom-right', bottom: -14, right: 28 }
    ];

    const mobileZones = [
      { id: 'top-right', top: -12, right: -10 },
      { id: 'top-left', top: 12, left: -16 },
      { id: 'mid-right', top: 92, right: -22, allowSE: false },
      { id: 'bottom-left', bottom: 50, left: -16 },
      { id: 'bottom-right', bottom: -10, right: 18 }
    ];

    const zones = (isMobile ? mobileZones : desktopZones).map(z => ({ ...z }));

    // Isolate Software Engineering pill to guarantee it never takes mid-right
    const sePill = pills.find(p => p.getAttribute('data-pill') === 'se') || pills[0];
    const otherPills = pills.filter(p => p !== sePill);

    // Randomly pick one of the safe zones (excluding mid-right) for Software Engineering
    const safeZonesForSE = zones.filter(z => z.allowSE !== false);
    const chosenSEZone = safeZonesForSE[Math.floor(Math.random() * safeZonesForSE.length)];

    // Remove chosen zone from pool for the other pills
    const remainingZones = zones.filter(z => z !== chosenSEZone);

    // Shuffle the remaining 4 zones for the shorter pills (Backend, Python, Go, Laravel)
    for (let i = remainingZones.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [remainingZones[i], remainingZones[j]] = [remainingZones[j], remainingZones[i]];
    }

    const assignments = [
      { pill: sePill, zone: chosenSEZone },
      ...otherPills.map((pill, idx) => ({ pill, zone: remainingZones[idx % remainingZones.length] }))
    ];

    // Create a balanced color pool (e.g. 3 blue / 2 brown or 2 blue / 3 brown) and shuffle
    const themePool = ['pill-blue', 'pill-blue', 'pill-brown', 'pill-brown', Math.random() > 0.5 ? 'pill-blue' : 'pill-brown'];
    for (let i = themePool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [themePool[i], themePool[j]] = [themePool[j], themePool[i]];
    }

    assignments.forEach(({ pill, zone }, idx) => {
      // Assign randomized color theme (pure blue or pure brown)
      pill.classList.remove('pill-blue', 'pill-brown');
      pill.classList.add(themePool[idx % themePool.length]);

      // Slight organic jitter (±4px) for subtle variety
      const jitterX = Math.floor(Math.random() * 9) - 4;
      const jitterY = Math.floor(Math.random() * 7) - 3;

      // Explicitly reset all 4 coordinate edges to 'auto' so browser never stretches pill
      pill.style.top = 'auto';
      pill.style.right = 'auto';
      pill.style.bottom = 'auto';
      pill.style.left = 'auto';

      if (zone.top !== undefined) pill.style.top = `${zone.top + jitterY}px`;
      if (zone.bottom !== undefined) pill.style.bottom = `${zone.bottom + jitterY}px`;
      if (zone.left !== undefined) pill.style.left = `${zone.left + jitterX}px`;
      if (zone.right !== undefined) pill.style.right = `${zone.right + jitterX}px`;

      // Assign organic floating animation duration and staggered delays
      const duration = (3.4 + Math.random() * 1.8).toFixed(2);
      const delay = (Math.random() * 2.2).toFixed(2);
      pill.style.setProperty('--float-duration', `${duration}s`);
      pill.style.setProperty('--float-delay', `${delay}s`);
    });
  }

  // Execute on load
  randomizeFloatingPills();


  /* ==========================================================================
     7. ORGANIZATIONS & ACTIVITIES DOCUMENTATION CAROUSEL
     ========================================================================== */
  function initActivityCarousel() {
    const wrapper = document.getElementById('act-carousel');
    const viewport = document.getElementById('act-carousel-viewport');
    const track = document.getElementById('act-carousel-track');
    const prevBtn = document.getElementById('act-prev-btn');
    const nextBtn = document.getElementById('act-next-btn');
    const counterEl = document.getElementById('act-counter-pill');
    const dotsEl = document.getElementById('act-dots');

    if (!wrapper || !viewport || !track) return;

    const origCards = Array.from(track.querySelectorAll('.act-photo-card'));
    const total = origCards.length;
    if (!total) return;

    const reduceMotionQuery = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)');
    let currentIndex = 0;
    let visibleCount = getVisibleCount();
    let isTransitioning = false;
    let transitionTimer = null;
    let autoTimer = null;
    let isPaused = false;

    function getVisibleCount() {
      if (window.innerWidth <= 768) return 1;
      if (window.innerWidth <= 1024) return 2;
      return 3;
    }

    function buildDots() {
      if (!dotsEl) return;
      dotsEl.innerHTML = '';
      for (let i = 0; i < total; i++) {
        const dot = document.createElement('button');
        dot.type = 'button';
        dot.className = `act-dot${i === 0 ? ' active' : ''}`;
        dot.setAttribute('aria-label', `Slide ${i + 1}`);
        dot.setAttribute('aria-selected', i === 0 ? 'true' : 'false');
        dot.addEventListener('click', () => {
          goTo(i);
          restartAuto();
        });
        dotsEl.appendChild(dot);
      }
    }

    function syncClones() {
      track.querySelectorAll('[data-act-clone="true"]').forEach(el => el.remove());
      visibleCount = getVisibleCount();
      if (total > visibleCount) {
        for (let i = 0; i < visibleCount; i++) {
          const clone = origCards[i].cloneNode(true);
          clone.setAttribute('data-act-clone', 'true');
          clone.setAttribute('aria-hidden', 'true');
          track.appendChild(clone);
        }
      }
    }

    function getStepPx() {
      const firstCard = track.querySelector('.act-photo-card');
      if (!firstCard) return 0;
      const styles = window.getComputedStyle(track);
      const gap = parseFloat(styles.columnGap || styles.gap) || 20;
      return firstCard.getBoundingClientRect().width + gap;
    }

    function applyPosition(animate) {
      track.style.transition = animate ? '' : 'none';
      const offset = currentIndex * getStepPx();
      track.style.transform = `translateX(-${offset}px)`;
      if (!animate) {
        void track.offsetWidth;
      }
    }

    function updateIndicators() {
      const displayIdx = ((currentIndex % total) + total) % total;
      if (counterEl) {
        counterEl.textContent = `${displayIdx + 1} / ${total}`;
      }
      if (dotsEl) {
        const dots = dotsEl.querySelectorAll('.act-dot');
        dots.forEach((dot, idx) => {
          const isActive = idx === displayIdx;
          dot.classList.toggle('active', isActive);
          dot.setAttribute('aria-selected', isActive ? 'true' : 'false');
        });
      }
    }

    function finishTransition() {
      clearTimeout(transitionTimer);
      isTransitioning = false;
      if (currentIndex >= total) {
        currentIndex = 0;
        applyPosition(false);
      }
    }

    function beginAnimatedMove() {
      clearTimeout(transitionTimer);
      isTransitioning = true;
      applyPosition(true);
      updateIndicators();
      transitionTimer = setTimeout(finishTransition, 620);
    }

    function goNext() {
      if (isTransitioning || total <= visibleCount) return;
      currentIndex += 1;
      beginAnimatedMove();
    }

    function goPrev() {
      if (isTransitioning || total <= visibleCount) return;
      if (currentIndex <= 0) {
        currentIndex = total;
        applyPosition(false);
      }
      currentIndex -= 1;
      beginAnimatedMove();
    }

    function goTo(targetIdx) {
      if (isTransitioning || targetIdx < 0 || targetIdx >= total) return;
      currentIndex = targetIdx;
      beginAnimatedMove();
    }

    function stopAuto() {
      if (autoTimer) {
        clearInterval(autoTimer);
        autoTimer = null;
      }
    }

    function startAuto() {
      stopAuto();
      if (reduceMotionQuery && reduceMotionQuery.matches) return;
      if (total <= visibleCount) return;
      autoTimer = setInterval(() => {
        const modalOpen = projectModal && projectModal.classList.contains('active');
        if (!isPaused && !document.hidden && !modalOpen) {
          goNext();
        }
      }, 3200);
    }

    function restartAuto() {
      startAuto();
    }

    track.addEventListener('transitionend', (e) => {
      if (e.target === track && e.propertyName === 'transform') {
        finishTransition();
      }
    });

    if (prevBtn) {
      prevBtn.addEventListener('click', () => {
        goPrev();
        restartAuto();
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        goNext();
        restartAuto();
      });
    }

    // Touch swipe support on mobile/tablet
    let touchStartX = 0;
    viewport.addEventListener('touchstart', (e) => {
      touchStartX = e.changedTouches[0].clientX;
      isPaused = true;
    }, { passive: true });

    viewport.addEventListener('touchend', (e) => {
      const dx = e.changedTouches[0].clientX - touchStartX;
      if (Math.abs(dx) > 40) {
        if (dx < 0) goNext();
        else goPrev();
        restartAuto();
      }
      isPaused = false;
    }, { passive: true });

    wrapper.addEventListener('mouseenter', () => { isPaused = true; });
    wrapper.addEventListener('mouseleave', () => { isPaused = false; });
    wrapper.addEventListener('focusin', () => { isPaused = true; });
    wrapper.addEventListener('focusout', () => { isPaused = false; });

    function openActivityCardModal(card) {
      const img = card ? card.querySelector('.act-photo-img') : null;
      if (!img || !projectModal || !modalContentBody) return;

      const badgeText = card.querySelector('.act-photo-badge')?.textContent?.trim() || 'Dokumentasi';
      const titleKey = card.getAttribute('data-title-key');
      const titleText = (titleKey && translations[currentLang] && translations[currentLang][titleKey])
        || img.getAttribute('alt')
        || badgeText;

      currentModalType = 'activity';
      currentModalPid = null;
      currentModalCid = null;
      if (projectModalDialog) projectModalDialog.classList.add('is-cert-modal');

      modalContentBody.innerHTML = `
        <div class="cert-modal-header">
          <div class="cert-modal-title-group">
            <h3 class="cert-modal-title">${titleText}</h3>
            <p class="cert-modal-issuer">${badgeText}</p>
          </div>
          <button type="button" class="modal-close-btn" onclick="closeProjectModal()" aria-label="Tutup pratinjau foto">✕</button>
        </div>
        <div class="cert-modal-showcase">
          <img src="${img.getAttribute('src')}" alt="${titleText}" class="cert-modal-img" />
        </div>
      `;

      projectModal.classList.add('active');
      projectModal.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
    }

    // Lightbox click & keyboard preview for cards containing real photos
    track.addEventListener('click', (e) => {
      const card = e.target.closest('.act-photo-card');
      if (card) openActivityCardModal(card);
    });

    track.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        const card = e.target.closest('.act-photo-card.has-photo');
        if (card) {
          e.preventDefault();
          openActivityCardModal(card);
        }
      }
    });

    window.addEventListener('resize', () => {
      const nextVisible = getVisibleCount();
      if (nextVisible !== visibleCount) {
        syncClones();
        if (currentIndex >= total) currentIndex = 0;
        startAuto();
      }
      applyPosition(false);
    });

    buildDots();
    syncClones();
    updateIndicators();
    applyPosition(false);
    startAuto();
  }

  initActivityCarousel();

});
