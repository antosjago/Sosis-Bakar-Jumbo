(function () {
  const intro = document.getElementById('intro');
  const tutup = () => { intro.classList.add('selesai'); setTimeout(() => intro.remove(), 700); };
  intro.addEventListener('click', tutup, { once: true });
  setTimeout(tutup, 2000);

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  if ('IntersectionObserver' in window) {
    const lihat = new IntersectionObserver((daftar) => daftar.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add('tampak'); lihat.unobserve(e.target); }
    }));
    document.querySelectorAll('#pesan-sosis > div, #kemasan-logo > div, #checkout > div').forEach((el) => {
      el.classList.add('muncul');
      lihat.observe(el);
    });
  }

  // foto sosis terbang ke keranjang
  document.getElementById('addBuiltToCartBtn').addEventListener('click', (e) => {
    const awal = e.currentTarget.getBoundingClientRect();
    const akhir = document.getElementById('openCartBtn').getBoundingClientRect();
    const g = document.createElement('img');
    g.src = 'sosis.jpg';
    g.alt = '';
    g.className = 'terbang';
    g.style.left = awal.left + awal.width / 2 - 26 + 'px';
    g.style.top = awal.top - 10 + 'px';
    document.body.appendChild(g);
    const x = akhir.left + akhir.width / 2 - (awal.left + awal.width / 2);
    const y = akhir.top + akhir.height / 2 - (awal.top + 16);
    g.animate([{ transform: 'none' }, { transform: `translate(${x}px, ${y}px) scale(.2) rotate(360deg)` }],
      { duration: 750, easing: 'cubic-bezier(.5,-0.3,.6,1)' }).onfinish = () => {
      g.remove();
      const lencana = document.getElementById('navCartBadge');
      lencana.classList.remove('goyang');
      void lencana.offsetWidth;
      lencana.classList.add('goyang');
    };
  });
})();

// Garis progres scroll + penanda menu bawah (tanpa membaca layout tiap scroll)
(function () {
  const progres = document.getElementById('progres');
  const menu = document.querySelectorAll('#dok a');
  let maks = 1, tunggu = false;
  const ukur = () => { maks = Math.max(1, document.documentElement.scrollHeight - window.innerHeight); };
  const gambar = () => { tunggu = false; progres.style.transform = `scaleX(${Math.min(1, window.scrollY / maks)})`; };
  ukur(); gambar();
  window.addEventListener('scroll', () => { if (!tunggu) { tunggu = true; requestAnimationFrame(gambar); } }, { passive: true });
  window.addEventListener('load', ukur);
  window.addEventListener('resize', ukur);
  if ('ResizeObserver' in window) new ResizeObserver(ukur).observe(document.body);

  // menu bawah: bagian yang melewati tengah layar jadi aktif
  if ('IntersectionObserver' in window) {
    const penanda = new IntersectionObserver((daftar) => daftar.forEach((e) => {
      menu.forEach((a) => { if (a.hash === '#' + e.target.id) a.classList.toggle('aktif', e.isIntersecting); });
    }), { rootMargin: '-50% 0px -50% 0px' });
    menu.forEach((a) => { const t = document.querySelector(a.hash); if (t) penanda.observe(t); });
  }

  // animasi berhenti saat di luar layar, jalan lagi saat terlihat
  if ('IntersectionObserver' in window) {
    const jeda = new IntersectionObserver((daftar) => daftar.forEach((e) => e.target.classList.toggle('jeda', !e.isIntersecting)), { rootMargin: '80px' });
    document.querySelectorAll('#top, .pita, #addBuiltToCartBtn, #submitOrderBtn, .owner').forEach((el) => jeda.observe(el));
  }

  const pc = window.matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)').matches;
  if (pc) {
    // Kartu hero miring mengikuti mouse
    const kartu = document.querySelector('#top .lg\\:col-span-5 > div');
    let r, mx = 0, my = 0, jalan = false;
    const miring = () => { jalan = false; kartu.style.transform = `perspective(900px) rotateX(${-my * 8}deg) rotateY(${mx * 8}deg)`; };
    kartu.style.transition = 'transform .2s ease';
    kartu.addEventListener('pointerenter', () => { r = kartu.getBoundingClientRect(); });
    kartu.addEventListener('pointermove', (e) => {
      if (!r) r = kartu.getBoundingClientRect();
      mx = (e.clientX - r.left) / r.width - 0.5;
      my = (e.clientY - r.top) / r.height - 0.5;
      if (!jalan) { jalan = true; requestAnimationFrame(miring); }
    });
    kartu.addEventListener('pointerleave', () => { r = null; kartu.style.transform = ''; });

    // Sorotan cahaya mengikuti kursor di kartu lain
    let target = null, px = 0, py = 0, tunggu2 = false;
    const sorot = () => {
      tunggu2 = false;
      const b = target.getBoundingClientRect();
      target.style.setProperty('--mx', px - b.left + 'px');
      target.style.setProperty('--my', py - b.top + 'px');
    };
    document.addEventListener('pointermove', (e) => {
      const k = e.target.closest && e.target.closest('#pesan-sosis .rounded-3xl, #kemasan-logo .rounded-3xl, #checkout .rounded-3xl');
      if (!k) return;
      target = k; px = e.clientX; py = e.clientY;
      if (!tunggu2) { tunggu2 = true; requestAnimationFrame(sorot); }
    }, { passive: true });
  }

  // Pilihan saus "membal" saat diklik (jawaban atas aksi pengguna)
  if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    document.addEventListener('click', (e) => {
      const b = e.target.closest && e.target.closest('.sauce-btn, .preset-sauce-btn');
      if (b) b.animate([{ scale: 1 }, { scale: 1.07 }, { scale: 1 }], { duration: 280, easing: 'ease-out' });
    });
  }
})();
