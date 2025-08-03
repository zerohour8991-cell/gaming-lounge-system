const API = 'http://localhost:5000/api';

// ⚙️ إعدادات الصالة
const STORE_CONFIG = {
  name: "سبايدر جيمز",
  logo: "", // مثلاً: "https://example.com/logo.png"
  phone: "0500000000",
  address: "الرياض، المملكة العربية السعودية",
  primaryColor: "#2563eb",
  darkMode: false
};

// تطبيق التخصيص
function applyBranding() {
  document.documentElement.style.setProperty('--primary', STORE_CONFIG.primaryColor);
  document.documentElement.style.setProperty('--primary-light', shadeColor(STORE_CONFIG.primaryColor, 20));

  document.getElementById('page-title').textContent = STORE_CONFIG.name;
  document.getElementById('sidebar-title').textContent = `🎮 ${STORE_CONFIG.name}`;
  document.getElementById('branding-title').textContent = STORE_CONFIG.name;

  const logoImg = document.getElementById('logo-img');
  if (STORE_CONFIG.logo) {
    logoImg.src = STORE_CONFIG.logo;
    document.getElementById('branding-header').style.display = 'block';
  }

  if (STORE_CONFIG.darkMode) toggleTheme();
}

// دالة لتوليد لون أفتح
function shadeColor(color, percent) {
  let R = parseInt(color.slice(1, 3), 16);
  let G = parseInt(color.slice(3, 5), 16);
  let B = parseInt(color.slice(5, 7), 16);
  R = parseInt(R * (100 + percent) / 100);
  G = parseInt(G * (100 + percent) / 100);
  B = parseInt(B * (100 + percent) / 100);
  R = (R < 255) ? R : 255;
  G = (G < 255) ? G : 255;
  B = (B < 255) ? B : 255;
  const RR = ((R.toString(16).length === 1) ? "0" + R.toString(16) : R.toString(16));
  const GG = ((G.toString(16).length === 1) ? "0" + G.toString(16) : G.toString(16));
  const BB = ((B.toString(16).length === 1) ? "0" + B.toString(16) : B.toString(16));
  return "#" + RR + GG + BB;
}

// عرض القسم
function showSection(id) {
  document.querySelectorAll('.section').forEach(sec => {
    sec.style.display = 'none';
  });
  document.getElementById(id).style.display = 'block';

  if (id === 'dashboard') loadDashboard();
  if (id === 'bookings') loadActiveBookings();
  if (id === 'devices') loadDevices();
}

// تحميل اللوحة
async function loadDashboard() {
  try {
    const res = await fetch('/api/reports/daily');
    const report = await res.json();

    document.getElementById('total-revenue').textContent = report.summary.totalRevenue + ' ر.س';
    document.getElementById('total-bookings').textContent = report.summary.totalBookings;
    document.getElementById('new-customers').textContent = report.summary.newCustomers;
    document.getElementById('top-device').textContent = report.summary.topDevice;
  } catch (err) {
    console.error('فشل في تحميل التقرير:', err);
  }
}

// تحميل الأجهزة
async function loadDevices() {
  try {
    const res = await fetch(`${API}/devices`);
    const devices = await res.json();
    const container = document.getElementById('devices-list');
    container.innerHTML = '';

    devices.forEach(dev => {
      const card = document.createElement('div');
      card.className = `device-card ${dev.status}`;
      card.innerHTML = `
        <h3>${dev.name}</h3>
        <p><strong>النوع:</strong> ${dev.type}</p>
        <p><strong>السعر:</strong> ${dev.hourlyRate} ر.س / ساعة</p>
        <p class="status"><span class="status-icon"></span>${getStatusText(dev.status)}</p>
        ${dev.status === 'available' 
          ? `<button class="btn" onclick="startBooking('${dev._id}')">تشغيل</button>` 
          : ''}
      `;
      container.appendChild(card);
    });
  } catch (err) {
    console.error(err);
    alert('خطأ في تحميل الأجهزة');
  }
}

// تحميل الحجوزات النشطة
async function loadActiveBookings() {
  try {
    const res = await fetch(`${API}/bookings`);
    const bookings = await res.json();
    const container = document.getElementById('active-bookings');
    
    if (bookings.length === 0) {
      container.innerHTML = '<p>لا توجد حجوزات نشطة</p>';
      return;
    }

    container.innerHTML = '';
    bookings.forEach(book => {
      const item = document.createElement('div');
      item.innerHTML = `
        <strong>${book.device?.name || 'جهاز غير معروف'}</strong> 
        - ${book.customerName || 'عميل عام'}
        <small>بدأ: ${new Date(book.startTime).toLocaleTimeString()}</small>
        <div class="booking-timer" data-start="${book.startTime}">جاري</div>
        <button class="btn btn-stop" onclick="stopBooking('${book._id}')">إيقاف</button>
      `;
      container.appendChild(item);

      // تنبيه قبل 10 دقائق من الانتهاء (افتراضي: 60 دقيقة)
      const durationMs = new Date(book.startTime).getTime() + (60 * 60 * 1000);
      const warningTime = durationMs - (10 * 60 * 1000); // قبل 10 دقائق
      if (Date.now() > warningTime && !localStorage.getItem(`warning-${book._id}`)) {
        showNotification(`⚠️ الجهاز ${book.device?.name} على وشك الانتهاء`, 'warning');
        localStorage.setItem(`warning-${book._id}`, 'shown');
      }
    });

    updateTimers();
  } catch (err) {
    console.error(err);
  }
}

// تحديث المؤقتات
function formatTime(minutes) {
  if (typeof minutes !== 'number' || isNaN(minutes) || minutes <= 0) {
    return '0س 0د';
  }
  const h = Math.floor(minutes / 60);
  const m = Math.floor(minutes % 60);
  return `${h}س ${m}د`;
}

function updateTimers() {
  document.querySelectorAll('.booking-timer').forEach(el => {
    const start = new Date(el.dataset.start);
    const diffMs = Date.now() - start;
    const diffMin = Math.floor(diffMs / (1000 * 60));
    el.textContent = formatTime(diffMin);
  });
}

setInterval(updateTimers, 10000);

// تنسيق العملة
function formatCurrency(value) {
  return (value || 0).toFixed(2) + ' ر.س';
}

// تنبيهات بصرية
function showNotification(message, type = 'info') {
  const notif = document.createElement('div');
  notif.textContent = message;
  notif.style.cssText = `
    position: fixed;
    top: 20px;
    left: 50%;
    transform: translateX(-50%);
    background: ${type === 'success' ? '#10B981' : type === 'error' ? '#EF4444' : '#3B82F6'};
    color: white;
    padding: 12px 24px;
    border-radius: 8px;
    font-size: 1.1em;
    font-weight: 500;
    z-index: 3000;
    box-shadow: 0 4px 12px rgba(0,0,0,0.15);
    opacity: 0;
    transition: opacity 0.3s ease;
    min-width: 250px;
    text-align: center;
  `;
  document.body.appendChild(notif);
  setTimeout(() => { notif.style.opacity = '1'; }, 100);
  setTimeout(() => {
    notif.style.opacity = '0';
    setTimeout(() => notif.remove(), 300);
  }, 3000);
}

// بدء حجز
async function startBooking(deviceId) {
  const customerName = prompt('اسم العميل (أو اتركه فارغًا للعميل العام):', 'عميل عام');
  const res = await fetch(`${API}/bookings`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ deviceId, customerName })
  });

  if (res.ok) {
    showNotification('🎮 تم بدء الحجز بنجاح!', 'success');
    loadDevices();
    loadActiveBookings();
    showSection('bookings'); // الانتقال التلقائي
  } else {
    const err = await res.json();
    showNotification('❌ فشل في بدء الحجز', 'error');
  }
}

// إيقاف حجز
async function stopBooking(bookingId) {
  const stopRes = await fetch(`${API}/bookings/${bookingId}/stop`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' }
  });

  if (!stopRes.ok) {
    showNotification('❌ فشل في إيقاف الحجز', 'error');
    return;
  }

  const invoiceRes = await fetch(`${API}/invoices`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ bookingId })
  });

  if (invoiceRes.ok) {
    const invoice = await invoiceRes.json();
    showInvoice(invoice);
    showNotification('✅ تم إيقاف الحجز وإصدار الفاتورة', 'success');
  } else {
    // ✅ تحذير دقيق إذا فشل إنشاء الفاتورة
    showNotification('❌ تم إيقاف الحجز، لكن فشل إنشاء الفاتورة', 'error');
  }

  loadDevices();
  loadActiveBookings();
}

// عرض الفاتورة (مع منع الفواتير الفارغة)
function showInvoice(inv) {
  console.log('عرض الفاتورة:', inv);

  if (!inv) {
    showNotification('❌ الفاتورة غير متوفرة', 'error');
    return;
  }

  // دالة لعرض الفاتورة (حتى لو ناقصة)
  function renderInvoice(invoiceData) {
    const item = invoiceData.items?.[0] || {};
    const totalMinutes = item.totalMinutes || 0;
    const subtotal = invoiceData.subtotal || 0;
    const vatAmount = invoiceData.vatAmount || 0;
    const total = invoiceData.total || 0;

    const formattedTime = formatTime(totalMinutes);
    const deviceName = item.description || 'جهاز غير معروف';

    const content = `
      <div style="font-family: 'Segoe UI', Arial; padding: 20px; direction: rtl; background: white; border-radius: 10px;">
        <h2 style="color: #1e40af; margin: 0;">🎮 ${STORE_CONFIG.name}</h2>
        <p style="color: #6b7280; margin: 5px 0;">فاتورة رسمية</p>
        <p style="color: #6b7280; margin: 5px 0;"><strong>الجوال:</strong> ${STORE_CONFIG.phone}</p>
        <p style="color: #6b7280; margin: 5px 0;"><strong>العنوان:</strong> ${STORE_CONFIG.address}</p>
        <hr style="border: 1px solid #e5e7eb; margin: 15px 0;">

        <div style="display: flex; justify-content: space-between; font-size: 1.1em; margin: 10px 0;">
          <span><strong>الجهاز:</strong></span>
          <span>${deviceName}</span>
        </div>
        <div style="display: flex; justify-content: space-between; font-size: 1.1em; margin: 10px 0;">
          <span><strong>المدة:</strong></span>
          <span>${formattedTime} دقيقة</span>
        </div>

        <table style="width: 100%; margin: 20px 0; font-size: 1.1em; border-collapse: collapse;">
          <tr style="background: #f9fafb;">
            <td style="padding: 10px; border-bottom: 1px solid #eee;">السعر قبل الضريبة</td>
            <td style="padding: 10px; border-bottom: 1px solid #eee; text-align: left;">${formatCurrency(subtotal)}</td>
          </tr>
          <tr style="background: #f9fafb;">
            <td style="padding: 10px; border-bottom: 1px solid #eee;">الضريبة (15%)</td>
            <td style="padding: 10px; border-bottom: 1px solid #eee; text-align: left;">${formatCurrency(vatAmount)}</td>
          </tr>
          <tr>
            <td style="padding: 12px; font-weight: bold;">الإجمالي</td>
            <td style="padding: 12px; font-weight: bold; text-align: left;">${formatCurrency(total)}</td>
          </tr>
        </table>

        <p style="color: #6b7280; font-size: 0.9em; margin-top: 30px;">
          شكرًا لزيارتك! نتمنى لك تجربة ممتعة 🎮
        </p>
      </div>
    `;

    // تأكد من وجود #invoice-details
    const detailsDiv = document.getElementById('invoice-details');
    if (detailsDiv) {
      detailsDiv.innerHTML = content;
    } else {
      console.error('❌ لم يتم العثور على #invoice-details');
    }
  }

  // إنشاء النافذة إذا لم تكن موجودة
  let invoiceSection = document.getElementById('invoice-section');
  if (!invoiceSection) {
    invoiceSection = document.createElement('section');
    invoiceSection.id = 'invoice-section';
    invoiceSection.style.cssText = `
      position: fixed;
      top: 10%;
      right: 10%;
      width: 80%;
      max-width: 500px;
      background: white;
      padding: 20px;
      border-radius: 10px;
      box-shadow: 0 4px 20px rgba(0,0,0,0.2);
      z-index: 2000;
      max-height: 80vh;
      overflow-y: auto;
    `;
    invoiceSection.innerHTML = `
      <h3>الفاتورة</h3>
      <div id="invoice-details"></div>
      <button onclick="printInvoiceDirect()" style="background:var(--primary); margin:10px;">🖨️ طباعة مباشرة</button>
      <button onclick="closeInvoice()" style="margin:10px;">إغلاق</button>
    `;
    document.body.appendChild(invoiceSection);
  }

  // عرض النافذة
  invoiceSection.style.display = 'block';

  // عرض المحتوى
  renderInvoice(inv);
}

function closeInvoice() {
  const el = document.getElementById('invoice-section');
  if (el) el.style.display = 'none';
}

// بحث عن عميل
async function searchCustomer() {
  const phone = document.getElementById('search-phone').value.trim();
  if (!phone) return showNotification('أدخل رقم الجوال', 'error');

  const resultDiv = document.getElementById('customer-result');
  resultDiv.innerHTML = 'جاري البحث...';

  try {
    const res = await fetch(`${API}/customers?phone=${phone}`);
    const customers = await res.json();

    if (customers.length === 0) {
      resultDiv.innerHTML = '<p>عميل غير مسجل</p>';
    } else {
      const c = customers[0];
      resultDiv.innerHTML = `
        <div style="background:#f0f9ff; padding:10px; border-radius:8px; margin:10px 0;">
          <p><strong>الاسم:</strong> ${c.name}</p>
          <p><strong>الجوال:</strong> ${c.phone}</p>
          <p><strong>نقاط الولاء:</strong> ${c.loyaltyPoints}</p>
          <button onclick="startBookingWithCustomer('${c._id}', '${c.name}')" style="background:var(--primary-light);">بدء حجز</button>
        </div>
      `;
    }
  } catch (err) {
    resultDiv.innerHTML = '<p style="color:red;">خطأ في الاتصال</p>';
  }
}

// بدء حجز مع عميل
async function startBookingWithCustomer(customerId, customerName) {
  const deviceId = prompt('رقم الجهاز');
  const res = await fetch(`${API}/bookings`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ deviceId, customerId, customerName })
  });

  if (res.ok) {
    showNotification(`🎮 تم بدء الحجز للعميل: ${customerName}`, 'success');
    loadDevices();
    loadActiveBookings();
    showSection('bookings');
  } else {
    const err = await res.json();
    showNotification('❌ خطأ: ' + err.message, 'error');
  }
}

// ترجمة الحالة
function getStatusText(status) {
  return { available: 'متاح', occupied: 'محجوز', maintenance: 'صيانة' }[status] || status;
}

// تبديل الثيم
function toggleTheme() {
  const body = document.body;
  const main = document.querySelector('.main-content');
  const cards = document.querySelectorAll('.device-card');
  const toggle = document.getElementById('theme-toggle');

  if (body.style.backgroundColor === 'black') {
    body.style.backgroundColor = '';
    main.style.backgroundColor = '';
    cards.forEach(c => c.style.background = '');
    toggle.innerHTML = '🌙';
  } else {
    body.style.backgroundColor = 'black';
    main.style.backgroundColor = '#111';
    cards.forEach(c => c.style.background = '#222');
    toggle.innerHTML = '☀️';
  }
}

// طباعة مباشرة
function printInvoiceDirect() {
  const invoiceDetails = document.getElementById('invoice-details');
  if (!invoiceDetails || !invoiceDetails.innerHTML.trim()) {
    showNotification('لا يوجد محتوى لطباعته', 'error');
    return;
  }

  const content = invoiceDetails.innerHTML;

  const printWindow = window.open('', '_blank');
  printWindow.document.write(`
    <html dir="rtl">
      <head>
        <title>طباعة الفاتورة</title>
        <style>
          @page { size: A5 portrait; margin: 5mm; }
          body {
            font-family: 'Segoe UI', Arial, sans-serif;
            text-align: center;
            padding: 15px;
            margin: 0;
            background: white;
            color: #333;
            direction: rtl;
          }
          table { width: 100%; margin: 20px auto; border-collapse: collapse; }
          td { padding: 8px; border-bottom: 1px dashed #aaa; }
        </style>
      </head>
      <body onload="window.print(); window.close();">
        ${content}
      </body>
    </html>
  `);
  printWindow.document.close();
}

// تحميل التقرير اليومي
async function loadDailyReport() {
  try {
    const res = await fetch('/api/reports/daily');
    
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.message);
    }

    const report = await res.json();
    const output = document.getElementById('report-output');

    let html = `
      <strong>التاريخ:</strong> ${report.date}<br>
      <strong>عدد الحجوزات:</strong> ${report.summary.totalBookings}<br>
      <strong>إجمالي الإيرادات:</strong> ${report.summary.totalRevenue} ر.س<br>
      <strong>عدد الفواتير:</strong> ${report.summary.totalInvoices}<br>
      <strong>العملاء الجدد:</strong> ${report.summary.newCustomers}<br>
      <strong>أعلى جهاز استخدامًا:</strong> ${report.summary.topDevice}<br><br>
      
      <strong>تفصيل استخدام الأجهزة:</strong><br>
    `;

    for (const [device, count] of Object.entries(report.summary.deviceUsage)) {
      html += `${device}: ${count} مرة<br>`;
    }

    output.innerHTML = html;
    output.style.display = 'block';
    showNotification('✅ تم تحميل التقرير بنجاح', 'success');
  } catch (err) {
    console.error('فشل في تحميل التقرير:', err);
    showNotification('❌ فشل في تحميل التقرير: ' + err.message, 'error');
  }
}

// اختصارات لوحة المفاتيح
document.addEventListener('keydown', (e) => {
  // Ctrl + Enter = بدء حجز أول جهاز متاح
  if (e.ctrlKey && e.key === 'Enter') {
    const firstAvailable = document.querySelector('.device-card.available .btn');
    if (firstAvailable) firstAvailable.click();
  }

  // Ctrl + Space = فتح بحث العملاء
  if (e.ctrlKey && e.key === ' ') {
    e.preventDefault();
    document.getElementById('search-phone').focus();
  }

  // Esc = إغلاق نافذة الفاتورة
  if (e.key === 'Escape') {
    closeInvoice();
  }
});

// تحميل الواجهة
window.onload = () => {
  applyBranding();
  showSection('dashboard');
  setInterval(loadDashboard, 60000);

  // تذكير ترحيبي
  setTimeout(() => {
    showNotification(`مرحبًا! نظام ${STORE_CONFIG.name} جاهز للعمل 🎮`, 'info');
  }, 1000);
};