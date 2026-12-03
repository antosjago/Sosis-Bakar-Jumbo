(function () {
  const WA_NUMBER = '6285716899601';
  const UNIT_PRICE = 10000; // harga per tusuk (7 tusuk = Rp70.000)
  const MIN_QTY = 7; // minimal pesan 7 tusuk
  const SHIPPING_FEE = 0; // ongkir gratis
  const ongkirText = () => (SHIPPING_FEE === 0 ? 'GRATIS' : formatIDR(SHIPPING_FEE));
  const ARRIVAL_THRESHOLD_METERS = 35;

  const state = {
    sauces: ['Keju'],
    qty: 7,
    note: '',
    cart: [],
    customerGps: null,
    courierWatchId: null,
  };

  const logoTemplate = document.getElementById('brand-logo-template');
  document.querySelectorAll('[data-logo-slot]').forEach((slot) => {
    slot.innerHTML = logoTemplate.innerHTML;
  });

  const formatIDR = (num) => 'Rp' + Number(num || 0).toLocaleString('id-ID');

  let toastTimeout;
  function showToast(message) {
    const banner = document.getElementById('toastBanner');
    const msgEl = document.getElementById('toastMessage');
    msgEl.textContent = message;
    banner.classList.remove('opacity-0', 'translate-y-4');
    banner.classList.add('opacity-100', 'translate-y-0');
    clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => {
      banner.classList.remove('opacity-100', 'translate-y-0');
      banner.classList.add('opacity-0', 'translate-y-4');
    }, 2400);
  }

  function isBekasiUtaraAllowed() {
    return document.getElementById('deliveryArea').value === 'Bekasi Utara';
  }

  function renderBuilder() {
    const totalItemPrice = UNIT_PRICE * state.qty;
    const sauceLabel = state.sauces.length > 0 ? state.sauces.join(' + ') : 'Tanpa Saus';

    document.getElementById('builderQtyValue').textContent = state.qty;
    document.getElementById('builderSummaryText').textContent =
      `Sosis Bakar Jumbo 7 Tusuk • Saus: ${sauceLabel} (${state.qty} tusuk)`;
    document.getElementById('builderTotalPrice').textContent = formatIDR(totalItemPrice);

    document.querySelectorAll('.sauce-btn').forEach((btn) => {
      const active = state.sauces.includes(btn.dataset.sauce);
      btn.classList.toggle('border-amber-400', active);
      btn.classList.toggle('bg-amber-400/15', active);
      btn.classList.toggle('border-charcoal-700', !active);
      btn.classList.toggle('bg-charcoal-900/80', !active);
    });
  }

  document.querySelectorAll('.sauce-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const sauce = btn.dataset.sauce;
      if (state.sauces.includes(sauce)) {
        state.sauces = state.sauces.filter((s) => s !== sauce);
      } else {
        state.sauces = [...state.sauces, sauce];
      }
      renderBuilder();
    });
  });

  document.querySelectorAll('.preset-sauce-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const list = btn.dataset.presetSauces.split(',').filter(Boolean);
      state.sauces = list;
      renderBuilder();
      showToast(`Saus dipilih: ${list.join(' + ')}`);
    });
  });

  document.getElementById('builderQtyMinus').addEventListener('click', () => {
    if (state.qty > MIN_QTY) {
      state.qty -= 1;
      renderBuilder();
    } else {
      showToast('Minimal pesan 7 tusuk');
    }
  });

  document.getElementById('builderQtyPlus').addEventListener('click', () => {
    state.qty += 1;
    renderBuilder();
  });

  document.getElementById('builderNote').addEventListener('input', (e) => {
    state.note = e.target.value.trim();
  });

  document.getElementById('addBuiltToCartBtn').addEventListener('click', () => {
    const sauceLabel = state.sauces.length > 0 ? state.sauces.join(', ') : 'Tanpa Saus';
    const key = `${sauceLabel}|${state.note}`;

    const existing = state.cart.find((item) => item.key === key);
    if (existing) {
      existing.qty += state.qty;
    } else {
      state.cart.push({
        key,
        name: 'Sosis Bakar Jumbo',
        sauces: sauceLabel,
        note: state.note,
        unitPrice: UNIT_PRICE,
        qty: state.qty,
      });
    }

    renderCart();
    showToast(`${state.qty} tusuk Sosis Bakar Jumbo (${sauceLabel}) masuk keranjang`);
  });

  function updateCartItemQty(index, delta) {
    const item = state.cart[index];
    if (!item) return;
    item.qty += delta;
    if (item.qty < MIN_QTY) {
      state.cart.splice(index, 1);
      showToast('Minimal pesan 7 tusuk, item dihapus');
    }
    renderCart();
  }

  function renderCart() {
    const totalCount = state.cart.reduce((sum, item) => sum + item.qty, 0);
    const subtotal = state.cart.reduce((sum, item) => sum + item.unitPrice * item.qty, 0);
    const allowed = isBekasiUtaraAllowed();
    const shipping = state.cart.length > 0 && allowed ? SHIPPING_FEE : 0;
    const grandTotal = subtotal + shipping;

    document.getElementById('navCartBadge').textContent = totalCount;
    document.getElementById('drawerSubtotal').textContent = formatIDR(subtotal);
    document.getElementById('summarySubtotal').textContent = formatIDR(subtotal);
    document.getElementById('summaryShipping').textContent = allowed ? ongkirText() : 'Tidak Tersedia';
    document.getElementById('summaryGrandTotal').textContent = formatIDR(grandTotal);

    const checkoutList = document.getElementById('checkoutItemsList');
    const drawerList = document.getElementById('drawerItemsList');

    if (state.cart.length === 0) {
      const emptyHtml = `
        <p class="rounded-2xl border border-dashed border-charcoal-700 p-4 text-center text-xs text-stone-400">
          Belum ada item di keranjang. Pilih Sosis Bakar Jumbo terlebih dahulu.
        </p>`;
      checkoutList.innerHTML = emptyHtml;
      drawerList.innerHTML = emptyHtml;
      return;
    }

    checkoutList.innerHTML = state.cart
      .map(
        (item, idx) => `
      <div class="rounded-2xl border border-charcoal-700/90 bg-charcoal-900 p-3.5">
        <div class="flex items-start justify-between gap-2">
          <div>
            <p class="text-sm font-bold text-white">${item.name}</p>
            <p class="mt-0.5 text-xs text-amber-300">Saus: ${item.sauces}</p>
            ${item.note ? `<p class="mt-0.5 text-[11px] text-stone-400">Catatan: ${item.note}</p>` : ''}
          </div>
          <span class="text-sm font-extrabold text-white">${formatIDR(item.unitPrice * item.qty)}</span>
        </div>
        <div class="mt-2.5 flex items-center justify-between">
          <span class="text-xs text-stone-400">${formatIDR(item.unitPrice)} / tusuk</span>
          <div class="inline-flex items-center gap-2">
            <button type="button" data-cart-idx="${idx}" data-delta="-1" class="cart-qty-btn h-7 w-7 rounded-lg bg-charcoal-800 text-xs font-bold text-white hover:bg-ember-500 hover:text-charcoal-950">-</button>
            <span class="text-xs font-bold text-white">${item.qty}</span>
            <button type="button" data-cart-idx="${idx}" data-delta="1" class="cart-qty-btn h-7 w-7 rounded-lg bg-charcoal-800 text-xs font-bold text-white hover:bg-ember-500 hover:text-charcoal-950">+</button>
          </div>
        </div>
      </div>`
      )
      .join('');

    drawerList.innerHTML = state.cart
      .map(
        (item, idx) => `
      <div class="rounded-2xl border border-charcoal-800 bg-charcoal-850 p-3.5">
        <div class="flex items-start justify-between gap-2">
          <div>
            <p class="text-sm font-bold text-white">${item.name}</p>
            <p class="text-xs text-stone-400">Saus: ${item.sauces}</p>
          </div>
          <span class="text-sm font-bold text-ember-400">${formatIDR(item.unitPrice * item.qty)}</span>
        </div>
        <div class="mt-2.5 flex items-center justify-end gap-2">
          <button type="button" data-cart-idx="${idx}" data-delta="-1" class="cart-qty-btn h-7 w-7 rounded-lg bg-charcoal-800 text-xs font-bold text-white hover:bg-ember-500 hover:text-charcoal-950">-</button>
          <span class="text-xs font-bold text-white">${item.qty}</span>
          <button type="button" data-cart-idx="${idx}" data-delta="1" class="cart-qty-btn h-7 w-7 rounded-lg bg-charcoal-800 text-xs font-bold text-white hover:bg-ember-500 hover:text-charcoal-950">+</button>
        </div>
      </div>`
      )
      .join('');

    document.querySelectorAll('.cart-qty-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        updateCartItemQty(Number(btn.dataset.cartIdx), Number(btn.dataset.delta));
      });
    });
  }

  document.getElementById('deliveryArea').addEventListener('change', () => {
    const allowed = isBekasiUtaraAllowed();
    document.getElementById('areaWarningText').classList.toggle('hidden', allowed);
    document.getElementById('submitOrderBtn').disabled = !allowed;
    document.getElementById('submitOrderBtn').classList.toggle('opacity-50', !allowed);
    document.getElementById('submitOrderBtn').classList.toggle('cursor-not-allowed', !allowed);
    renderCart();
  });

  document.getElementById('clearCartBtn').addEventListener('click', () => {
    state.cart = [];
    renderCart();
    showToast('Keranjang dikosongkan');
  });

  const drawerOverlay = document.getElementById('cartDrawerOverlay');
  document.getElementById('openCartBtn').addEventListener('click', () => {
    drawerOverlay.classList.remove('hidden');
  });
  document.getElementById('closeCartBtn').addEventListener('click', () => {
    drawerOverlay.classList.add('hidden');
  });
  document.getElementById('goToCheckoutBtn').addEventListener('click', () => {
    drawerOverlay.classList.add('hidden');
  });
  drawerOverlay.addEventListener('click', (e) => {
    if (e.target === drawerOverlay) {
      drawerOverlay.classList.add('hidden');
    }
  });

  // GPS Tracker UI & Distance Logic
  const badgeLabels = [
    'Menunggu GPS',
    'GPS Terkunci',
    'OTW ke GPS Tujuan',
    'Selesai',
  ];

  const markerPositions = [
    { x: 42, y: 82, dash: 320 },
    { x: 112, y: 52, dash: 235 },
    { x: 195, y: 58, dash: 120 },
    { x: 318, y: 38, dash: 0 },
  ];

  function updateTrackerUI(stepIdx, telemetryText) {
    const badge = document.getElementById('trackerBadge');
    const isDone = stepIdx === 3;
    badge.textContent = badgeLabels[stepIdx] || 'Menunggu GPS';
    badge.className =
      'rounded-full px-2.5 py-1 text-[11px] font-bold ' +
      (isDone
        ? 'bg-emerald-500/20 text-emerald-300'
        : stepIdx === 2
        ? 'bg-amber-400/20 text-amber-300'
        : 'bg-ember-500/20 text-ember-400');

    const pos = markerPositions[stepIdx] || markerPositions[0];
    document.getElementById('courierMarker').setAttribute('transform', `translate(${pos.x}, ${pos.y})`);
    const activePath = document.getElementById('gpsActivePath');
    activePath.style.transition = 'stroke-dashoffset 0.6s ease';
    activePath.setAttribute('stroke-dashoffset', String(pos.dash));
    if (telemetryText) {
      document.getElementById('gpsTelemetryText').textContent = telemetryText;
    }

    document.querySelectorAll('#trackerSteps li').forEach((li) => {
      const idx = Number(li.dataset.step);
      const dot = li.querySelector('span');
      if (idx <= stepIdx) {
        li.classList.remove('text-stone-400');
        li.classList.add('text-white', 'font-semibold');
        dot.classList.remove('bg-charcoal-700');
        dot.classList.add(isDone && idx === 3 ? 'bg-emerald-400' : 'bg-ember-400');
      } else {
        li.classList.add('text-stone-400');
        li.classList.remove('text-white', 'font-semibold');
        dot.classList.add('bg-charcoal-700');
        dot.classList.remove('bg-ember-400', 'bg-emerald-400');
      }
    });
  }

  function distanceMeters(lat1, lon1, lat2, lon2) {
    const R = 6371000;
    const toRad = (d) => (d * Math.PI) / 180;
    const dLat = toRad(lat2 - lat1);
    const dLon = toRad(lon2 - lon1);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
    return 2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  }

  // Customer locks their own GPS when ordering
  document.getElementById('locateGpsBtn').addEventListener('click', () => {
    const statusEl = document.getElementById('gpsCoordsStatus');
    const readoutEl = document.getElementById('gpsCoordsReadout');

    if (!navigator.geolocation) {
      statusEl.textContent = 'Browser tidak mendukung GPS.';
      return;
    }

    statusEl.textContent = 'Mengunci titik GPS pelanggan...';
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;
        const acc = Math.round(pos.coords.accuracy || 15);
        state.customerGps = { lat, lng };

        document.getElementById('targetLatInput').value = lat.toFixed(6);
        document.getElementById('targetLngInput').value = lng.toFixed(6);
        readoutEl.textContent = `GPS: ${lat.toFixed(5)}, ${lng.toFixed(5)}`;
        statusEl.innerHTML = `<span class="text-emerald-300 font-semibold">GPS Pelanggan Terkunci</span> (${lat.toFixed(5)}, ${lng.toFixed(5)} &plusmn;${acc}m) — link akan dikirim ke WA.`;
        updateTrackerUI(1, 'GPS pelanggan terkunci • siap diantar');
        showToast('Titik GPS pelanggan berhasil dikunci');
      },
      () => {
        statusEl.textContent = 'Izin lokasi GPS belum diaktifkan.';
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  });

  // Courier tracks live GPS toward target GPS; only becomes "Selesai" when within ARRIVAL_THRESHOLD_METERS
  function startCourierTracking() {
    const targetLat = parseFloat(document.getElementById('targetLatInput').value);
    const targetLng = parseFloat(document.getElementById('targetLngInput').value);
    const target =
      !Number.isNaN(targetLat) && !Number.isNaN(targetLng)
        ? { lat: targetLat, lng: targetLng }
        : state.customerGps;

    if (!target) {
      showToast('Masukkan Lat/Lng GPS tujuan pelanggan dulu');
      return;
    }

    if (!navigator.geolocation) {
      showToast('Perangkat tidak mendukung GPS');
      return;
    }

    if (state.courierWatchId !== null) {
      navigator.geolocation.clearWatch(state.courierWatchId);
    }

    updateTrackerUI(2, 'Melacak posisi GPS menuju tujuan...');
    showToast('Pelacakan GPS aktif — status Selesai saat tiba di tujuan');

    state.courierWatchId = navigator.geolocation.watchPosition(
      (pos) => {
        const curLat = pos.coords.latitude;
        const curLng = pos.coords.longitude;
        const dist = distanceMeters(curLat, curLng, target.lat, target.lng);
        document.getElementById('gpsCoordsReadout').textContent =
          `Target: ${target.lat.toFixed(5)}, ${target.lng.toFixed(5)}`;

        if (dist <= ARRIVAL_THRESHOLD_METERS) {
          updateTrackerUI(3, `Selesai • Sudah tiba di titik GPS (${Math.round(dist)} m)`);
          navigator.geolocation.clearWatch(state.courierWatchId);
          state.courierWatchId = null;
          showToast('Sudah sampai titik GPS tujuan — Status: Selesai');
        } else {
          const distDisplay = dist >= 1000 ? `${(dist / 1000).toFixed(2)} km` : `${Math.round(dist)} m`;
          updateTrackerUI(2, `OTW ke GPS tujuan • Sisa jarak ${distDisplay}`);
        }
      },
      () => {
        showToast('Gagal membaca GPS saat pengantaran');
      },
      { enableHighAccuracy: true, maximumAge: 2000, timeout: 10000 }
    );
  }

  document.getElementById('trackCourierGpsBtn').addEventListener('click', startCourierTracking);

  // WhatsApp Checkout Submission (sends customer's GPS link to seller WA)
  document.getElementById('checkoutForm').addEventListener('submit', (e) => {
    e.preventDefault();

    if (!isBekasiUtaraAllowed()) {
      document.getElementById('areaWarningText').classList.remove('hidden');
      showToast('Pengantaran hanya untuk daerah Bekasi Utara');
      return;
    }

    if (state.cart.length === 0) {
      showToast('Tambahkan Sosis Bakar Jumbo ke keranjang dulu ya');
      return;
    }

    if (state.cart.reduce((sum, item) => sum + item.qty, 0) < MIN_QTY) {
      showToast('Minimal pesan 7 tusuk');
      return;
    }

    const name = document.getElementById('customerName').value.trim();
    const phone = document.getElementById('customerPhone').value.trim();
    const address = document.getElementById('deliveryAddress').value.trim();
    const payment = document.getElementById('paymentMethod').value;

    const subtotal = state.cart.reduce((sum, item) => sum + item.unitPrice * item.qty, 0);
    const total = subtotal + SHIPPING_FEE;

    const itemsText = state.cart
      .map(
        (item, i) =>
          `${i + 1}. ${item.qty} tusuk ${item.name} - Saus: ${item.sauces}${
            item.note ? ` [Catatan: ${item.note}]` : ''
          } = ${formatIDR(item.unitPrice * item.qty)}`
      )
      .join('\n');

    const gpsLine = state.customerGps
      ? `GPS Pelanggan: https://maps.google.com/?q=${state.customerGps.lat.toFixed(6)},${state.customerGps.lng.toFixed(6)}`
      : 'GPS Pelanggan: Belum dikunci';

    const message = [
      'Halo *Sosis Bakar Jumbo*, saya mau pesan & antar (Bekasi Utara):',
      '',
      '*Detail Pesanan:*',
      itemsText,
      '',
      `Subtotal: ${formatIDR(subtotal)}`,
      `Ongkir (Bekasi Utara): ${ongkirText()}`,
      `*Total Bayar: ${formatIDR(total)}*`,
      '',
      '*Data Pengantaran:*',
      `Nama: ${name}`,
      `No. HP: ${phone}`,
      `Area: Bekasi Utara`,
      `Alamat: ${address}`,
      gpsLine,
      `Pembayaran: ${payment}`,
    ].join('\n');

    updateTrackerUI(1, 'Pesanan dikirim ke WA • Menunggu pengantaran GPS');
    const waUrl = `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(message)}`;
    window.open(waUrl, '_blank', 'noopener,noreferrer');
    resetSetelahKirim();
  });

  // Setelah pesanan dibuka di WhatsApp, kosongkan keranjang, form, dan GPS pelanggan
  const gpsStatusAwal = document.getElementById('gpsCoordsStatus').innerHTML;
  function resetSetelahKirim() {
    state.cart = [];
    state.customerGps = null;
    state.sauces = ['Keju'];
    state.qty = MIN_QTY;
    state.note = '';
    document.getElementById('builderNote').value = '';
    document.getElementById('checkoutForm').reset();
    document.getElementById('targetLatInput').value = '';
    document.getElementById('targetLngInput').value = '';
    document.getElementById('gpsCoordsStatus').innerHTML = gpsStatusAwal;
    document.getElementById('gpsCoordsReadout').textContent = 'GPS: Belum terkunci';
    document.getElementById('areaWarningText').classList.add('hidden');
    document.getElementById('cartDrawerOverlay').classList.add('hidden');
    renderBuilder();
    renderCart();
    showToast('Pesanan dibuka di WhatsApp, keranjang dikosongkan');
  }

  renderBuilder();
  renderCart();
  updateTrackerUI(0, 'Menunggu koordinat GPS...');
})();
