const SUPABASE_URL = 'https://dtshfdtmkgyzrxcvjyns.supabase.co';
const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_hvuw0uZ_zS_Ib-S77tPnDA_xz3WGSNj';

const SUPABASE_HEADERS = {
  apikey: SUPABASE_PUBLISHABLE_KEY,
  Authorization: `Bearer ${SUPABASE_PUBLISHABLE_KEY}`,
  'Content-Type': 'application/json'
};

const itemsContainer = document.querySelector('#items');
const itemCount = document.querySelector('#item-count');
const form = document.querySelector('#orderForm');
const message = document.querySelector('#message');

// Set to false to reopen the order period.
const ORDER_PERIOD_CLOSED = true;

let newestOrderId = null;
let newestOrderTimer = null;

function addItem(values = {}) {
  const row = document.createElement('div');
  row.className = 'item-row';
  row.dataset.shirt = itemsContainer.children.length + 1;
  row.innerHTML = `
    <button type="button" class="remove-item" title="Remove shirt" aria-label="Remove shirt">×</button>
    <label>Name<input class="member-name" maxlength="100" pattern=".*\\S.*" title="Enter a name" required value="${values.name || ''}" placeholder="Ordered by"></label>
    <label>Size type<select class="size-category" required><option value="">Select</option><option value="Adult" ${values.sizeCategory === 'Adult' ? 'selected' : ''}>Adult (Unisex)</option><option value="Muslimah" ${values.sizeCategory === 'Muslimah' ? 'selected' : ''}>Adult (Muslimah)</option><option value="Kid" ${values.sizeCategory === 'Kid' ? 'selected' : ''}>Kids (Unisex)</option></select></label>
    <label>Size<select class="size" required></select></label>
    <label class="sleeve-field">Sleeve type<select class="sleeve-type"><option value="">Select</option><option value="Short Sleeve">Short Sleeve</option><option value="Long Sleeve">Long Sleeve</option></select></label>
    <label>Custom Number<input class="shirt-number" type="text" inputmode="numeric" pattern="[0-9]{2}" maxlength="2" required value="${values.shirtNumber || ''}" placeholder="e.g.00 (2digits)"></label>
    <label>Custom Name<input class="custom-name" type="text" maxlength="10" pattern="[A-Z0-9]{1,10}" required value="${values.customName || ''}" placeholder="e.g. ALEESHA"></label>
    <label>Memo (optional)<input class="item-memo" maxlength="255" value="${values.memo || ''}" placeholder="Order note"></label>`;
  row.querySelector('.remove-item').addEventListener('click', () => { if (itemsContainer.children.length > 1) { row.remove(); updateCount(); } });
  itemsContainer.appendChild(row);

  const shirtNumberInput = row.querySelector('.shirt-number');
  const customNameInput = row.querySelector('.custom-name');
  const sizeSelect = row.querySelector('.size');
  const sizeCategorySelect = row.querySelector('.size-category');
  const sleeveField = row.querySelector('.sleeve-field');
  const sleeveSelect = row.querySelector('.sleeve-type');
  sleeveSelect.value = values.sleeveType || '';
  const adultSizes = ['XS','S','M','L','XL','2XL','3XL','4XL','5XL','6XL','7XL','8XL','9XL','10XL'];
  const kidSizes = ['24','26','28','30','32','34','36'];

  function updateSizeOptions() {
    const sizes = sizeCategorySelect.value === 'Kid' ? kidSizes : adultSizes;
    sizeSelect.innerHTML = '<option value="">Select</option>' + sizes.map(size => `<option ${values.size === size ? 'selected' : ''}>${size}</option>`).join('');
  }

  function updateSleeveVisibility() {
    const category = sizeCategorySelect.value;
    const showSleeve = category === 'Adult' || category === 'Kid';
    sizeSelect.disabled = !category;
    sleeveSelect.disabled = !showSleeve;
    sleeveSelect.required = showSleeve;
    if (!showSleeve) sleeveSelect.value = '';
  }

  sizeCategorySelect.addEventListener('change', () => {
    updateSizeOptions();
    updateSleeveVisibility();
    updateSubmitButtonState();
  });
  sizeSelect.addEventListener('change', updateSubmitButtonState);
  sleeveSelect.addEventListener('change', updateSubmitButtonState);
  shirtNumberInput.addEventListener('input', () => {
    shirtNumberInput.value = shirtNumberInput.value.replace(/[^0-9]/g, '').slice(0, 2);
    updateSubmitButtonState();
  });
  customNameInput.addEventListener('input', () => {
    customNameInput.value = customNameInput.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 10);
    updateSubmitButtonState();
  });
  row.querySelector('.member-name').addEventListener('input', updateSubmitButtonState);
  row.querySelector('.item-memo').addEventListener('input', updateSubmitButtonState);

  updateCount();
}

function updateCount() {
  const count = itemsContainer.children.length;
  itemCount.textContent = `${count} ${count === 1 ? 'shirt' : 'shirts'}`;
  [...itemsContainer.children].forEach((row, index) => {
    row.dataset.shirt = index + 1;
  });
  updateSubmitButtonState();
}

function updateSubmitButtonState() {
  const submitButton = document.querySelector('.submit-button');
  submitButton.disabled = ORDER_PERIOD_CLOSED || !form.checkValidity();
}

function applyOrderPeriodClosed() {
  if (!ORDER_PERIOD_CLOSED) return;
  const section = document.querySelector('#order-form');
  section.classList.add('order-closed');
  form.querySelectorAll('input, select, button').forEach(control => { control.disabled = true; });
  const heading = section.querySelector('h2');
  if (heading) heading.textContent = 'Pre-order period has ended';
  message.textContent = 'The order period has ended. Thank you for your orders!';
  document.querySelectorAll('.ordered-edit-button').forEach(button => { button.disabled = true; });
}

document.querySelector('#addItem').addEventListener('click', () => addItem());
form.addEventListener('submit', event => {
  if (ORDER_PERIOD_CLOSED) { event.preventDefault(); event.stopImmediatePropagation(); }
});

function celebrateOrder() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const dialog = document.querySelector('#successDialog');
  const colors = ['#ff315b', '#ffcf44', '#4ee8c5', '#6aaaff', '#ffffff'];
  const bursts = [[20, 25], [80, 28], [28, 68], [72, 65], [50, 18]];
  const radius = Math.min(window.innerWidth, window.innerHeight) * 0.32;
  bursts.forEach(([left, top], burstIndex) => {
    for (let index = 0; index < 24; index++) {
      const piece = document.createElement('span');
      const angle = (index / 24) * Math.PI * 2;
      const distance = radius * (0.65 + Math.random() * 0.35);
      piece.className = 'celebration-piece';
      piece.setAttribute('aria-hidden', 'true');
      piece.style.left = `${left}%`;
      piece.style.top = `${top}%`;
      piece.style.backgroundColor = colors[(index + burstIndex) % colors.length];
      piece.style.setProperty('--burst-x', `${Math.cos(angle) * distance}px`);
      piece.style.setProperty('--burst-y', `${Math.sin(angle) * distance}px`);
      piece.style.animationDelay = `${burstIndex * 0.18}s`;
      piece.addEventListener('animationend', () => piece.remove(), {once: true});
      dialog.appendChild(piece);
    }
  });
}

form.addEventListener('submit', async event => {
  event.preventDefault();
  let audioContext = null;
  try {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (AudioContext) {
      audioContext = new AudioContext();
      audioContext.resume().catch(() => {});
    }
  } catch (_error) {
    audioContext = null;
  }
  message.textContent = 'Submitting...';
  const rows = [...itemsContainer.querySelectorAll('.item-row')];
  const firstRow = rows[0];
  const payload = {
    name: firstRow.querySelector('.member-name').value.trim(),
    memo: firstRow.querySelector('.item-memo').value.trim(),
    items: rows.map(row => ({
      name: row.querySelector('.member-name').value.trim(),
      sizeCategory: row.querySelector('.size-category').value,
      size: row.querySelector('.size').value,
      sleeveType: row.querySelector('.sleeve-type').value,
      shirtNumber: row.querySelector('.shirt-number').value.trim(),
      customName: row.querySelector('.custom-name').value.trim(),
      memo: row.querySelector('.item-memo').value.trim()
    }))
  };

  try {
    let parentOrderId = null;

    for (let itemIndex = 0; itemIndex < payload.items.length; itemIndex++) {
      const item = payload.items[itemIndex];
      const row = {
        name: item.name || payload.name,
        parent_order_id: itemIndex === 0 ? null : parentOrderId,
        relationship: itemIndex === 0 ? 'Head' : 'Other',
        size_category: item.sizeCategory,
        size: item.size,
        sleeve_type: item.sizeCategory === 'Adult' || item.sizeCategory === 'Kid' ? item.sleeveType : null,
        custom_display_number: item.shirtNumber || null,
        custom_display_name: item.customName || null,
        memo: item.memo || payload.memo || null,
        delete_flag: false
      };

      const response = await fetch(`${SUPABASE_URL}/rest/v1/orders`, {
        method: 'POST',
        headers: {...SUPABASE_HEADERS, Prefer: 'return=representation'},
        body: JSON.stringify([row])
      });
      if (!response.ok) throw new Error(await response.text());
      const inserted = await response.json();
      if (itemIndex === 0 && inserted[0]?.order_id) {
        parentOrderId = inserted[0].order_id;
        newestOrderId = String(inserted[0].order_id);
        if (newestOrderTimer) clearTimeout(newestOrderTimer);
        newestOrderTimer = setTimeout(() => {
          newestOrderId = null;
          document.querySelectorAll('.new-order-card').forEach(card => card.classList.remove('new-order-card'));
        }, 30000);
      }
    }

    form.reset();
    itemsContainer.innerHTML = '';
    addItem();
    await loadOrderedList();
    document.querySelector('#successDialog').showModal();
    celebrateOrder();
    if (audioContext) {
      try {
        const oscillator = audioContext.createOscillator();
        const gain = audioContext.createGain();
        const start = audioContext.currentTime;
        oscillator.type = 'sine';
        oscillator.frequency.setValueAtTime(523.25, start);
        oscillator.frequency.setValueAtTime(659.25, start + 0.15);
        oscillator.frequency.setValueAtTime(783.99, start + 0.3);
        gain.gain.setValueAtTime(0.0001, start);
        gain.gain.exponentialRampToValueAtTime(0.08, start + 0.04);
        gain.gain.setValueAtTime(0.08, start + 0.38);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.7);
        oscillator.connect(gain);
        gain.connect(audioContext.destination);
        oscillator.onended = () => audioContext.close().catch(() => {});
        oscillator.start(start);
        oscillator.stop(start + 0.7);
      } catch (_error) {
        audioContext.close().catch(() => {});
      }
    }
    message.textContent = '';

    // Highlight the newest order
  } catch (error) {
    if (audioContext && audioContext.state !== 'closed') audioContext.close().catch(() => {});
    message.textContent = error.message || 'The order could not be submitted';
  }
});

document.querySelector('#closeDialog').addEventListener('click', () => document.querySelector('#successDialog').close());
document.querySelector('#successDialog').addEventListener('close', event => {
  event.currentTarget.querySelectorAll('.celebration-piece').forEach(piece => piece.remove());
});

const slides = [...document.querySelectorAll('.design-slide')];
const dots = [...document.querySelectorAll('.carousel-dot')];
const carouselTrack = document.querySelector('.design-track');
let slideIndex = 0;
let touchStartX = 0;

function showSlide(index) {
  if (!slides.length) return;
  slideIndex = (index + slides.length) % slides.length;
  slides.forEach((slide, i) => slide.classList.toggle('active', i === slideIndex));
  dots.forEach((dot, i) => dot.classList.toggle('active', i === slideIndex));
}

document.querySelector('.carousel-prev')?.addEventListener('click', () => showSlide(slideIndex - 1));
document.querySelector('.carousel-next')?.addEventListener('click', () => showSlide(slideIndex + 1));
dots.forEach((dot, index) => dot.addEventListener('click', () => showSlide(index)));

carouselTrack?.addEventListener('touchstart', event => { touchStartX = event.changedTouches[0].clientX; }, {passive:true});
carouselTrack?.addEventListener('touchend', event => {
  const distance = event.changedTouches[0].clientX - touchStartX;
  if (Math.abs(distance) > 45) showSlide(slideIndex + (distance < 0 ? 1 : -1));
}, {passive:true});

const sizeGuideDialog = document.querySelector('#sizeGuideDialog');
const sizeGuideImage = document.querySelector('#sizeGuideImage');
document.querySelectorAll('.size-chart-buttons .size-guide-button').forEach(button => {
  button.addEventListener('click', () => {
    sizeGuideImage.src = button.dataset.chart;
    sizeGuideDialog?.showModal();
  });
});
document.querySelector('#closeSizeGuide')?.addEventListener('click', () => sizeGuideDialog?.close());

const designPreviewDialog = document.createElement('dialog');
designPreviewDialog.id = 'designPreviewDialog';
designPreviewDialog.className = 'size-guide-dialog design-preview-dialog';
designPreviewDialog.innerHTML = '<button type="button" class="dialog-close" aria-label="Close design preview">×</button><img alt="Expanded shirt design">';
document.body.appendChild(designPreviewDialog);

const previewImage = designPreviewDialog.querySelector('img');
designPreviewDialog.querySelector('.dialog-close').addEventListener('click', () => designPreviewDialog.close());
carouselTrack?.addEventListener('click', event => {
  if (event.target.closest('.carousel-arrow') || event.target.closest('.carousel-dot')) return;
  const activeSlide = document.querySelector('.design-slide.active');
  if (!activeSlide) return;
  previewImage.src = activeSlide.src;
  previewImage.alt = activeSlide.alt;
  designPreviewDialog.showModal();
});

addItem();
applyOrderPeriodClosed();

const exportButton = document.querySelector('#exportOrdersButton');
if (!exportButton) {
  console.error('Export button not found in DOM');
} else {
  exportButton.addEventListener('click', async event => {
    const button = event.currentTarget;
    const passwordDialog = document.querySelector('#exportPasswordDialog');
    const passwordForm = document.querySelector('.export-password-form');
    const passwordInput = document.querySelector('#exportPassword');
    const passwordError = document.querySelector('#exportPasswordError');
    const EXPORT_PASSWORD = '1234';

    let isValid = false;
    
    while (!isValid) {
      passwordInput.value = '';
      passwordError.style.display = 'none';
      passwordError.textContent = '';
      
      const dialogResult = await new Promise(resolve => {
        const handleSubmit = (e) => {
          e.preventDefault();
          
          if (passwordInput.value !== EXPORT_PASSWORD) {
            passwordError.textContent = 'Invalid password. Please try again.';
            passwordError.style.display = 'block';
            return;
          }
          
          passwordForm.removeEventListener('submit', handleSubmit);
          passwordDialog.close('confirm');
        };
        
        const handleCancel = (e) => {
          if (e.target.value === 'cancel') {
            e.preventDefault();
            passwordForm.removeEventListener('submit', handleSubmit);
            passwordDialog.close('cancel');
          }
        };
        
        const handleClose = () => {
          passwordForm.removeEventListener('submit', handleSubmit);
          passwordForm.removeEventListener('click', handleCancel);
          passwordDialog.removeEventListener('close', handleClose);
          resolve(passwordDialog.returnValue);
        };
        
        passwordForm.addEventListener('submit', handleSubmit);
        passwordForm.addEventListener('click', handleCancel);
        passwordDialog.addEventListener('close', handleClose);
        passwordDialog.showModal();
      });

      if (dialogResult !== 'confirm') {
        return;
      }
      
      isValid = true;
    }

    const status = document.querySelector('#exportOrdersMessage');
    button.disabled = true;
    status.textContent = '';
    try {
      if (!window.XLSX) throw new Error('Excel export is unavailable. Please check your connection and try again.');
      const orders = [];
      const pageSize = 500;
      let total;
      do {
        const response = await fetch(`${SUPABASE_URL}/rest/v1/orders?delete_flag=eq.false&select=order_id,name,parent_order_id,relationship,size_category,size,sleeve_type,custom_display_number,custom_display_name,memo,payment_status,created_at&order=created_at.desc,order_id.desc&limit=${pageSize}&offset=${orders.length}`, {
          headers: {...SUPABASE_HEADERS, Prefer: 'count=exact'}
        });
        if (!response.ok) throw new Error(await readResponseMessage(response));
        const range = response.headers.get('Content-Range');
        const count = range && range.match(/\/(\d+)$/);
        if (!count) throw new Error('Could not determine the total number of orders.');
        total = Number(count[1]);
        const page = await response.json();
        if (!Array.isArray(page) || (!page.length && orders.length < total)) {
          throw new Error('Could not load all orders for export.');
        }
        orders.push(...page);
      } while (orders.length < total);

      const columns = [
        ['No.', null], ['Ordered By', 'name'], ['Size Type', 'size_category'], ['Size', 'size'],
        ['Sleeve Type', 'sleeve_type'], ['Custom Name', 'custom_display_name'],
        ['Custom Number', 'custom_display_number'], ['Memo', 'memo'],
        ['Payment Status', 'payment_status'], ['Payment Amount', 'payment_amount'], ['Created At', 'created_at']
      ];
      const rows = [columns.map(([label]) => label), ...orders.map((order, index) => {
        const formatDate = (dateString) => {
          const date = new Date(dateString);
          const yy = String(date.getFullYear()).slice(-2);
          const mm = String(date.getMonth() + 1).padStart(2, '0');
          const dd = String(date.getDate()).padStart(2, '0');
          const hh = String(date.getHours()).padStart(2, '0');
          const mins = String(date.getMinutes()).padStart(2, '0');
          const ss = String(date.getSeconds()).padStart(2, '0');
          return `${yy}-${mm}-${dd} ${hh}:${mins}:${ss}`;
        };
        return columns.map(([, key]) => {
          if (key === null) return index + 1;
          if (key === 'created_at') return formatDate(order[key]);
          if (key === 'payment_status') {
            const status = String(order[key] || 'unpaid');
            return status === 'confirmed' ? 'Confirmed' : status === 'pending' ? 'Pending' : 'Unpaid';
          }
          if (key === 'payment_amount') {
            return String(order.size_category).toLowerCase() === 'kid' ? 1500 : 2000;
          }
          return order[key] == null ? '' : String(order[key]);
        });
      })];
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, XLSX.utils.aoa_to_sheet(rows), 'Orders');
      XLSX.writeFile(workbook, 'SapporoCommunity-shirt-orders.xlsx');
    } catch (error) {
      status.textContent = `Export failed: ${error.message}`;
    } finally {
      button.disabled = false;
    }
  });
}

async function loadOrderedList() {
  const grid = document.querySelector('#orderedGrid');
  const count = document.querySelector('#ordered-count');
  const progress = document.querySelector('#orderProgress');
  const progressText = document.querySelector('#orderProgressText');
  const progressTrack = document.querySelector('.order-progress-track');
  const progressFill = document.querySelector('.order-progress-fill');
  if (!grid) return;

  try {
    const response = await fetch(`${SUPABASE_URL}/rest/v1/ordered_shirt_list?select=order_id,name,parent_order_id,size_category,size,sleeve_type,custom_display_number,custom_display_name,relationship,created_at,payment_status&order=created_at.desc`, {
      headers: SUPABASE_HEADERS
    });
    if (!response.ok) throw new Error(await response.text());
    const orders = await response.json();

    count.textContent = `${orders.length} ${orders.length === 1 ? 'order' : 'orders'}`;
    progress.value = Math.min(orders.length, progress.max);
    progress.hidden = false;
    progressTrack.hidden = false;
    progressFill.style.width = `${progress.value / progress.max * 100}%`;
    progressFill.classList.add('is-loaded');
    progressText.textContent = `${Math.round(orders.length / progress.max * 100)}% of target 😊`;
    const paidCount = orders.filter(order => order.payment_status === 'confirmed').length;
    const paidPercent = orders.length ? Math.round(paidCount / orders.length * 100) : 0;
    const paymentFill = document.querySelector('.payment-progress-fill');
    paymentFill.style.width = `${paidPercent}%`;
    paymentFill.classList.add('is-loaded');
    document.querySelector('#paymentProgressText').textContent = `${paidPercent}% paid 💸💸💸`;
    grid.innerHTML = orders.map((order, index) => `
      <article class="ordered-card ${String(order.size_category).toLowerCase() === 'kid' ? 'kid-order' : 'adult-order'} ${String(order.order_id) === newestOrderId ? 'new-order-card' : ''}" data-order-id="${escapeHtml(order.order_id)}" data-parent-id="${escapeHtml(order.parent_order_id || '')}" data-name="${escapeHtml(order.name)}" data-size-category="${escapeHtml(order.size_category)}" data-size="${escapeHtml(order.size)}" data-sleeve-type="${escapeHtml(order.sleeve_type || '')}" data-display-number="${escapeHtml(order.custom_display_number || '')}" data-display-name="${escapeHtml(order.custom_display_name || '')}">
        ${String(order.order_id) === newestOrderId ? '<span class="new-order-badge">NEW</span>' : ''}
        <div class="ordered-card-display">
          <div class="ordered-details-wrap">
          <dl class="ordered-card-details">
            <div><dt>Ordered By</dt><dd>${escapeHtml(order.name)}</dd></div>
            <div><dt>Order Date</dt><dd>${order.created_at ? escapeHtml(new Date(order.created_at).toLocaleDateString()) : '-'}</dd></div>
            <div><dt>Order Details</dt><dd>${escapeHtml([order.size_category, order.size, order.sleeve_type].filter(Boolean).join('・'))}</dd></div>
          </dl>
          ${order.payment_status === 'confirmed' ? '<span class="paid-stamp" aria-label="Paid">PAID</span>' : ''}
          </div>
          <div class="ordered-custom-print" aria-label="Custom shirt print">
            <span class="ordered-custom-name">${escapeHtml(order.custom_display_name || '-')}</span>
            <strong class="ordered-custom-number">${escapeHtml(order.custom_display_number || '-')}</strong>
          </div>
        </div>
        <button type="button" class="ordered-edit-button" data-order-id="${escapeHtml(order.order_id)}">Edit / Delete</button>
        ${paymentActionsHtml(order)}
      </article>
    `).join('') || '<p class="ordered-loading">No orders yet</p>';
    renderPaymentSummary(orders);
    grid.querySelectorAll('[data-payment-action]').forEach(button => {
      button.addEventListener('click', () => handlePaymentAction(button));
    });

    if (ORDER_PERIOD_CLOSED) grid.querySelectorAll('.ordered-edit-button').forEach(button => { button.disabled = true; });
    grid.querySelectorAll('.ordered-card').forEach(card => {
      const editButton = card.querySelector('.ordered-edit-button');
      const orderId = card.dataset.orderId;

      editButton.addEventListener('click', () => {
        openEditDeleteModal(orderId);
      });
    });
  } catch (error) {
    count.textContent = '0 orders';
    progress.hidden = true;
    progressTrack.hidden = true;
    progressFill.classList.remove('is-loaded');
    progressFill.style.width = '0%';
    progressText.textContent = 'Order progress unavailable';
    document.querySelector('.payment-progress-fill').style.width = '0%';
    document.querySelector('#paymentProgressText').textContent = 'Payment progress unavailable';
    grid.innerHTML = `<p class="ordered-loading">Could not load orders: ${escapeHtml(error.message)}</p>`;
  }
}

let paymentAdminPassword = null;

function orderPrice(order) {
  return String(order.size_category).toLowerCase() === 'kid' ? 1500 : 2000;
}

function paymentActionsHtml(order) {
  const id = escapeHtml(order.order_id);
  const status = order.payment_status || 'unpaid';
  const tag = status === 'pending' ? '<span class="pending-tag">Awaiting admin check</span>' : '';
  if (paymentAdminPassword) {
    const amount = `¥${orderPrice(order).toLocaleString()}`;
    if (status === 'confirmed') return `<div class="payment-actions"><button type="button" class="payment-button danger" data-payment-action="unconfirm" data-order-id="${id}">Undo confirmed</button></div>`;
    return `${tag}<div class="payment-actions two"><button type="button" class="payment-button primary" data-payment-action="confirm" data-order-id="${id}">Confirm ${amount}</button>${status === 'pending' ? `<button type="button" class="payment-button danger" data-payment-action="reject" data-order-id="${id}">Reject</button>` : '<span></span>'}</div>`;
  }
  if (status === 'confirmed') return '';
  if (status === 'pending') return `${tag}<div class="payment-actions"><button type="button" class="payment-button" data-payment-action="unmark" data-order-id="${id}">Undo "I've paid"</button></div>`;
  return `<p class="amount-due">Amount ¥${orderPrice(order).toLocaleString()}</p><div class="payment-actions"><button type="button" class="payment-button primary" data-payment-action="mark" data-order-id="${id}">I've paid</button></div>`;
}

document.querySelectorAll('.copy-account-button').forEach(button => button.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(button.dataset.copy);
    button.textContent = 'Copied';
  } catch (_error) {
    button.textContent = 'Copy failed';
  }
  setTimeout(() => { button.textContent = 'Copy'; }, 1500);
}));

function renderPaymentSummary(orders) {
  const summary = document.querySelector('#paymentSummary');
  const adminButton = document.querySelector('#paymentAdminButton');
  adminButton.classList.toggle('active', Boolean(paymentAdminPassword));
  adminButton.textContent = paymentAdminPassword ? 'Exit admin' : 'Admin';
  summary.hidden = !paymentAdminPassword;
  if (!paymentAdminPassword) return;
  const totals = {confirmed: [0, 0], pending: [0, 0], unpaid: [0, 0]};
  orders.forEach(order => {
    const entry = totals[order.payment_status] || totals.unpaid;
    entry[0] += 1;
    entry[1] += orderPrice(order);
  });
  const format = ([count, amount]) => `${count} (¥${amount.toLocaleString()})`;
  summary.textContent = `Collected: ${format(totals.confirmed)} · Awaiting check: ${format(totals.pending)} · Unpaid: ${format(totals.unpaid)}`;
}

function promptInput({title, label, placeholder = '', type = 'text', validate}) {
  const dialog = document.querySelector('#paymentPromptDialog');
  const form = document.querySelector('#paymentPromptForm');
  const input = document.querySelector('#paymentPromptInput');
  const error = document.querySelector('#paymentPromptError');
  document.querySelector('#paymentPromptTitle').textContent = title;
  input.type = type;
  input.placeholder = placeholder || label;
  input.value = '';
  error.textContent = '';
  return new Promise(resolve => {
    const cleanup = () => {
      form.removeEventListener('submit', onSubmit);
      document.querySelector('#paymentPromptCancel').removeEventListener('click', onCancel);
      dialog.removeEventListener('close', onCancel);
    };
    const onSubmit = async event => {
      event.preventDefault();
      const message = validate ? await validate(input.value) : '';
      if (message) { error.textContent = message; return; }
      cleanup();
      const value = input.value;
      dialog.close();
      resolve(value);
    };
    const onCancel = () => {
      cleanup();
      if (dialog.open) dialog.close();
      resolve(null);
    };
    form.addEventListener('submit', onSubmit);
    document.querySelector('#paymentPromptCancel').addEventListener('click', onCancel);
    dialog.addEventListener('close', onCancel);
    dialog.showModal();
    input.focus();
  });
}

async function callRpc(name, body) {
  const response = await fetch(`${SUPABASE_URL}/rest/v1/rpc/${name}`, {
    method: 'POST',
    headers: SUPABASE_HEADERS,
    body: JSON.stringify(body)
  });
  if (!response.ok) throw new Error(await readResponseMessage(response));
  return response.json();
}

async function handlePaymentAction(button) {
  const action = button.dataset.paymentAction;
  const orderId = Number(button.dataset.orderId);
  const exportMessage = document.querySelector('#exportOrdersMessage');
  exportMessage.textContent = '';
  try {
    if (action === 'mark' || action === 'unmark') {
      await callRpc('set_order_paid_mark', {order_id_input: orderId, paid: action === 'mark'});
    } else {
      const status = {confirm: 'confirmed', reject: 'unpaid', unconfirm: 'pending'}[action];
      await callRpc('set_order_payment_status', {order_id_input: orderId, status_input: status, password_input: paymentAdminPassword});
    }
    await loadOrderedList();
  } catch (error) {
    exportMessage.textContent = `Payment update failed: ${error.message}`;
  }
}

document.querySelector('#paymentAdminButton').addEventListener('click', async () => {
  if (paymentAdminPassword) {
    paymentAdminPassword = null;
  } else {
    const password = await promptInput({
      title: 'Admin password',
      label: 'Enter password',
      type: 'password',
      validate: async value => {
        try { return (await callRpc('check_payment_admin', {password_input: value})) ? '' : 'Invalid password. Please try again.'; }
        catch (error) { return error.message; }
      }
    });
    if (password === null) return;
    paymentAdminPassword = password;
  }
  await loadOrderedList();
});

function escapeHtml(value) {
  const element = document.createElement('div');
  element.textContent = value == null ? '' : String(value);
  return element.innerHTML;
}

loadOrderedList();

function openEditDeleteModal(orderId) {
  const dialog = document.querySelector('#orderEditDialog');
  const codeStep = dialog.querySelector('.order-edit-code-step');
  const form = document.querySelector('#orderEditForm');
  const codeInput = document.querySelector('#editCodeInput');
  const message = document.querySelector('#editOrderMessage');
  const sizeCategory = document.querySelector('#editOrderSizeCategory');
  const sizeSelect = document.querySelector('#editOrderSize');
  const sleeveField = document.querySelector('#editOrderSleeveField');
  const sleeveSelect = document.querySelector('#editOrderSleeveType');
  const card = document.querySelector(`.ordered-card[data-order-id="${CSS.escape(orderId)}"]`);

  codeInput.value = '';
  codeInput.disabled = false;
  document.querySelector('#unlockOrderButton').disabled = false;
  form.hidden = true;
  codeStep.hidden = false;
  message.textContent = '';

  const name = card.dataset.name || '';
  const sizeCategoryValue = card.dataset.sizeCategory || 'Adult';
  const sizeValue = card.dataset.size || '';
  const sleeveValue = card.dataset.sleeveType || '';
  sleeveSelect.value = sleeveValue;
  document.querySelector('#editOrderName').value = name;
  sizeCategory.value = sizeCategoryValue;
  document.querySelector('#editOrderNumber').value = card.dataset.displayNumber;
  document.querySelector('#editOrderDisplayName').value = card.dataset.displayName;
  document.querySelector('#editOrderMemo').value = '';

  const adultSizes = ['XS','S','M','L','L42','XL','2XL','3XL','4XL','5XL','6XL','7XL','8XL','9XL','10XL'];
  const kidSizes = ['24','26','28','30','34','36'];
  function updateSizeOptions() {
    const sizes = sizeCategory.value === 'Kid' ? kidSizes : adultSizes;
    sizeSelect.innerHTML = sizes.map(size => `<option ${size === (sizeValue || '') ? 'selected' : ''}>${size}</option>`).join('');
  }
  function updateSleeveVisibility() {
    const showSleeve = sizeCategory.value === 'Adult' || sizeCategory.value === 'Kid';
    sleeveField.hidden = !showSleeve;
    sleeveSelect.required = showSleeve;
    if (!showSleeve) sleeveSelect.value = '';
  }
  sizeCategory.onchange = () => {
    updateSizeOptions();
    updateSleeveVisibility();
  };
  updateSizeOptions();
  updateSleeveVisibility();

  dialog.showModal();

  document.querySelector('#unlockOrderButton').onclick = async () => {
    const token = codeInput.value.trim().toUpperCase().replace(/\s+/g, '');
    message.className = 'edit-order-message';
    if (!token) {
      const codeMessage = document.querySelector('#editCodeMessage');
      codeMessage.textContent = 'Enter your NAME_NUMBER to edit.';
      codeMessage.style.color = '#be123c';
      return;
    }
    const cardName = card.dataset.displayName || '';
    const cardNumber = card.dataset.displayNumber || '';
    const expectedCode = `${cardName}_${cardNumber}`.replace(/\s+/g, '').toUpperCase();
    if (token !== expectedCode) {
      const codeMessage = document.querySelector('#editCodeMessage');
      codeMessage.textContent = 'Invalid code. Use CUSTOMNAME_CUSTOMNUMBER, for example ALEESHA_24';
      codeMessage.style.color = '#be123c';
      return;
    }
    const codeMessage = document.querySelector('#editCodeMessage');
    codeMessage.textContent = '';
    codeMessage.style.color = '';
    document.querySelector('#unlockOrderButton').disabled = true;
    codeStep.hidden = true;
    form.hidden = false;
  };

  form.onsubmit = async event => {
    event.preventDefault();
    const token = codeInput.value.trim();
    try {
      const response = await fetch(`${SUPABASE_URL}/rest/v1/orders?order_id=eq.${orderId}`, {
        method: 'PATCH',
        headers: {...SUPABASE_HEADERS, Prefer: 'return=minimal'},
        body: JSON.stringify({
          name: document.querySelector('#editOrderName').value.trim(),
          size_category: sizeCategory.value,
          size: sizeSelect.value,
          sleeve_type: sizeCategory.value === 'Adult' || sizeCategory.value === 'Kid' ? sleeveSelect.value : null,
          custom_display_number: document.querySelector('#editOrderNumber').value.trim() || null,
          custom_display_name: document.querySelector('#editOrderDisplayName').value.trim().toUpperCase() || null,
          memo: document.querySelector('#editOrderMemo').value.trim() || null
        })
      });
      if (!response.ok) throw new Error(await readResponseMessage(response));

      dialog.close();
      await loadOrderedList();
    } catch (error) {
      message.textContent = error.message || 'Failed to update order';
      message.style.color = '#be123c';
    }
  };

  const deleteButton = document.querySelector('#deleteOrderButton');
  deleteButton.onclick = async () => {
    const confirmDialog = document.querySelector('#deleteConfirmDialog');
    confirmDialog.returnValue = '';
    const confirmed = await new Promise(resolve => {
      confirmDialog.addEventListener('close', () => resolve(confirmDialog.returnValue === 'delete'), {once: true});
      confirmDialog.showModal();
    });
    if (!confirmed) return;
    deleteButton.disabled = true;
    let audioContext = null;
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (AudioContext) {
        audioContext = new AudioContext();
        audioContext.resume().catch(() => {});
      }
    } catch (_error) {
      audioContext = null;
    }
    try {
      const response = await fetch(`${SUPABASE_URL}/rest/v1/rpc/soft_delete_order`, {
        method: 'POST',
        headers: {...SUPABASE_HEADERS, Prefer: 'return=minimal'},
        body: JSON.stringify({order_id_input: Number(orderId)})
      });
      if (!response.ok) throw new Error(await readResponseMessage(response));
      dialog.close();
      if (audioContext) {
        try {
          const oscillator = audioContext.createOscillator();
          const gain = audioContext.createGain();
          const start = audioContext.currentTime;
          oscillator.type = 'sine';
          oscillator.frequency.setValueAtTime(440, start);
          oscillator.frequency.exponentialRampToValueAtTime(220, start + 0.6);
          gain.gain.setValueAtTime(0.0001, start);
          gain.gain.exponentialRampToValueAtTime(0.08, start + 0.04);
          gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.7);
          oscillator.connect(gain);
          gain.connect(audioContext.destination);
          oscillator.onended = () => audioContext.close().catch(() => {});
          oscillator.start(start);
          oscillator.stop(start + 0.7);
        } catch (_error) {
          audioContext.close().catch(() => {});
        }
      }
      if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        const animation = card.animate([
          {opacity: 1, transform: 'scale(1)'},
          {opacity: 0, transform: 'translateY(-20px) scale(0.85)'}
        ], {duration: 500, easing: 'ease-in', fill: 'forwards'});
        const positions = [[15, 25], [50, 20], [85, 25], [30, 55], [70, 55], [15, 80], [50, 78], [85, 80]];
        const emojiAnimations = positions.map(([left, top], index) => {
          const emoji = document.createElement('span');
          emoji.className = 'delete-emoji';
          emoji.textContent = '\u{1F622}';
          emoji.setAttribute('aria-hidden', 'true');
          emoji.style.left = `${left}%`;
          emoji.style.top = `${top}%`;
          document.body.appendChild(emoji);
          const emojiAnimation = emoji.animate([
            {opacity: 0, transform: 'translate(-50%, -50%) scale(0.4)'},
            {opacity: 1, transform: 'translate(-50%, -70%) scale(1.2)', offset: 0.3},
            {opacity: 0, transform: 'translate(-50%, -150%) scale(1)'}
          ], {duration: 2475, delay: index * 75, easing: 'ease-out', fill: 'both'});
          return emojiAnimation.finished.catch(() => {}).then(() => emoji.remove());
        });
        await Promise.all([animation.finished.catch(() => {}), ...emojiAnimations]);
      }
      await loadOrderedList();
    } catch (error) {
      if (audioContext && audioContext.state !== 'closed') audioContext.close().catch(() => {});
      message.textContent = error.message || 'Failed to delete order';
      message.style.color = '#be123c';
    } finally {
      deleteButton.disabled = false;
    }
  };
}

async function readResponseMessage(response) {
  const text = await response.text();
  if (!text) return 'Request failed';
  try {
    const result = JSON.parse(text);
    return result.message || result.error || text;
  } catch (_error) {
    return text;
  }
}

document.querySelector('#closeOrderEdit')?.addEventListener('click', () => {
  document.querySelector('#orderEditDialog')?.close();
});

document.querySelectorAll('dialog').forEach(dialog => {
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    const inside = event.clientX >= rect.left && event.clientX <= rect.right && event.clientY >= rect.top && event.clientY <= rect.bottom;
    if (!inside) dialog.close();
  });
});
