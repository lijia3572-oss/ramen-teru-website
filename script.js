'use strict';

const STORAGE_KEYS = {
  inquiries: 'kagayaki_inquiries',
  cart: 'kagayaki_cart'
};

const SHOP_HOURS = { open: 6, close: 15 };

const SOCIAL_LINKS = [
  {
    label: 'Instagram',
    url: 'https://www.instagram.com/ra_men.teru/'
  },
  {
    label: 'X',
    url: 'https://x.com/ra_men_teru'
  },
  {
    label: 'TikTok',
    url: 'https://www.tiktok.com/@ra_men_teru_yakata'
  }
];

const FORTUNES = [
  { title: '大吉', message: '最高の運勢！思い切った一杯をどうぞ。', rewardType: 'free-topping' },
  { title: '吉', message: '良い一日になりそう。', rewardType: 'double-stamp' },
  { title: '中吉', message: '穏やかに過ごせる日。', rewardType: 'recommendation' },
  { title: '小吉', message: '小さな幸せを見つけて。', rewardType: 'recommendation' },
  { title: '末吉', message: 'これから運が開けます。', rewardType: 'recommendation' }
];

const FALLBACK_MENU = [
  { id: 'ramen', name: 'らーめん', price: 850, category: 'ramen', detailPage: 'ramen.html', description: '当店の基本となる一杯。', limited: false },
  { id: 'kiwami-ramen', name: '極みの肉らーめん', price: 1000, category: 'ramen', detailPage: 'menu-kiwami-ramen.html', description: '看板メニュー。', limited: false },
  { id: 'niku-don', name: '肉丼', price: 350, category: 'don', detailPage: 'menu-niku-don.html', description: 'ラーメンと一緒にどうぞ。', limited: false }
];

let menuItems = [];
let cart = loadCart();

document.addEventListener('DOMContentLoaded', init);

async function init() {
  initSmoothScroll();
  initNavHighlight();
  initSocialLinks();

  if (document.body.classList.contains('menu-detail-page')) {
    await initMenuDetailPage();
    return;
  }

  initShopStatus();
  initOmikuji();
  initContactForm();
  await loadMenuShowcase();
  initScrollReveal();
}

function initSocialLinks() {
  document.querySelectorAll('.footer .container').forEach(container => {
    if (container.querySelector('.footer-social')) return;

    const nav = document.createElement('nav');
    nav.className = 'footer-social';
    nav.setAttribute('aria-label', '公式SNS');
    nav.innerHTML = `
      <p class="footer-social-title">公式SNS</p>
      <div class="footer-social-links">
        ${SOCIAL_LINKS.map(link => `
          <a href="${escapeHtml(link.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(link.label)}</a>
        `).join('')}
      </div>
    `;

    const copyright = container.querySelector('p');
    if (copyright) {
      container.insertBefore(nav, copyright);
    } else {
      container.appendChild(nav);
    }
  });
}

function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', event => {
      const href = anchor.getAttribute('href');
      if (href === '#') return;
      const target = document.querySelector(href);
      if (!target) return;
      event.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });
}

function initNavHighlight() {
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.nav a[href^="#"]');

  window.addEventListener('scroll', () => {
    let current = '';
    sections.forEach(section => {
      if (window.scrollY >= section.offsetTop - 200) {
        current = section.id;
      }
    });
    navLinks.forEach(link => {
      link.classList.toggle('active', link.getAttribute('href') === `#${current}`);
    });
  });
}

function initShopStatus() {
  const badge = document.getElementById('shop-status');
  if (!badge) return;

  const now = new Date();
  const hour = now.getHours();
  const isOpen = hour >= SHOP_HOURS.open && hour < SHOP_HOURS.close;

  badge.textContent = isOpen ? '営業中' : '営業時間外';
  badge.classList.toggle('open', isOpen);
  badge.classList.toggle('closed', !isOpen);
}

async function loadAndRenderMenu() {
  const grid = document.getElementById('menu-grid');
  if (!grid) return;

  try {
    const response = await fetch('data/menu.json');
    if (!response.ok) throw new Error('メニューデータの読み込みに失敗しました');
    menuItems = await response.json();
  } catch (error) {
    if (FALLBACK_MENU.length > 0) {
      menuItems = FALLBACK_MENU;
    } else {
      grid.innerHTML = `<p class="error-message">${error.message}</p>`;
      return;
    }
  }

  const searchInput = document.getElementById('menu-search');
  const categorySelect = document.getElementById('menu-category');

  const render = () => {
    const keyword = (searchInput?.value || '').trim().toLowerCase();
    const category = categorySelect?.value || 'all';

    const filtered = menuItems.filter(item => {
      const matchesCategory = category === 'all' || item.category === category;
      const matchesKeyword = !keyword ||
        item.name.toLowerCase().includes(keyword) ||
        item.description.toLowerCase().includes(keyword);
      return matchesCategory && matchesKeyword;
    });

    renderMenuGrid(filtered);
  };

  searchInput?.addEventListener('input', render);
  categorySelect?.addEventListener('change', render);
  render();
}

const SHOWCASE_ITEMS = [
  {
    id: 'kiwami-ramen',
    nameEn: 'Kiwami Ramen',
    name: '極みの肉らーめん',
    price: 1000,
    description: '通常のチャーシューの3倍以上の厚みが特徴。当店自慢の極みの肉を贅沢にトッピングした、迫力満点の看板メニューです。',
    image: 'ramen.jpg/menu-kiwami.png',
    layout: 'center',
    featured: true,
    detailPage: 'menu-kiwami-ramen.html'
  },
  {
    id: 'ramen',
    nameEn: 'Ramen',
    name: 'らーめん',
    price: 850,
    description: '当店の基本となる一杯。厳選された豚骨と椎茸のダシが特徴の豚骨醤油スープに、太いちぢれ麺を合わせました。',
    image: 'ramen.jpg/menu-ramen.png',
    detailPage: 'ramen.html'
  },
  {
    id: 'kiwami-ramen-double',
    nameEn: 'Kiwami Ramen Double',
    name: '極みの肉らーめんダブル',
    price: 1200,
    description: '極みの肉を2枚盛り。食べ応え満点のボリュームラーメン。コスパも抜群の人気メニューです。',
    image: 'ramen.jpg/menu-kiwami-double.png',
    detailPage: 'menu-kiwami-ramen-double.html'
  },
  {
    id: 'kiwami-ramen-special',
    nameEn: 'Kiwami Ramen Special',
    name: '極みの肉らーめんスペシャル',
    price: 1400,
    description: '極みの肉を3枚贅沢にトッピング。海苔・わかめ・ねぎも付いた、当店最上級の一杯です。',
    image: 'ramen.jpg/menu-kiwami-special.png',
    detailPage: 'menu-kiwami-ramen-special.html'
  },
  {
    id: 'niku-ramen',
    nameEn: 'Niku Ramen',
    name: '肉らーめん',
    price: 1100,
    description: 'ジューシーな肉を贅沢にトッピング。ボリューム感とコクのあるスープが食欲をそそります。',
    image: 'ramen.jpg/menu-niku.png',
    detailPage: 'menu-niku-ramen.html'
  },
  {
    id: 'ajitama-ramen',
    nameEn: 'Ajitama Ramen',
    name: '味玉らーめん',
    price: 950,
    description: '当店特製の味付け玉子をトッピング。とろりとした黄身がスープに絡み、深いコクを生み出します。',
    image: 'ramen.jpg/menu-ajitama.png',
    detailPage: 'menu-ajitama-ramen.html'
  },
  {
    id: 'ajitama-niku-ramen',
    nameEn: 'Ajitama Niku Ramen',
    name: '味玉肉らーめん',
    price: 1200,
    description: '極みの肉と味玉のWトッピング。肉のジューシーさと半熟黄身のまろやかさが楽しめる贅沢な一杯。',
    image: 'ramen.jpg/menu-ajitama-niku.png',
    detailPage: 'menu-ajitama-niku-ramen.html'
  },
  {
    id: 'ajitama-negi-ramen',
    nameEn: 'Ajitama Negi Ramen',
    name: '味玉ねぎらーめん',
    price: 1000,
    description: '味玉とシャキシャキのねぎがたっぷり。爽やかさと濃厚さが融合した、当店人気の一杯です。',
    image: 'ramen.jpg/menu-ajitama-negi.png',
    detailPage: 'menu-ajitama-negi-ramen.html'
  },
  {
    id: 'negi-ramen',
    nameEn: 'Negi Ramen',
    name: 'ねぎらーめん',
    price: 900,
    description: '白髪ねぎをたっぷりのせた一杯。ねぎの爽やかさがスープを引き立て、最後までさっぱり楽しめます。',
    image: 'ramen.jpg/menu-negi.png',
    detailPage: 'menu-negi-ramen.html'
  },
  {
    id: 'negi-niku-ramen',
    nameEn: 'Negi Niku Ramen',
    name: 'ねぎ肉らーめん',
    price: 1200,
    description: '白髪ねぎをたっぷりのせ、極みの肉と合わせた贅沢な一杯。ねぎの爽やかさと肉の旨みが絶妙に調和します。',
    image: 'ramen.jpg/menu-negi-niku.png',
    detailPage: 'menu-negi-niku-ramen.html'
  },
  {
    id: 'nori-ramen',
    nameEn: 'Nori Ramen',
    name: 'のりらーめん',
    price: 1000,
    description: '海苔を扇状にたっぷりのせた贅沢な一杯。海苔の香りとスープのコクが口いっぱいに広がります。',
    image: 'ramen.jpg/menu-nori.png',
    detailPage: 'menu-nori-ramen.html'
  },
  {
    id: 'negi-don',
    nameEn: 'Negi Don',
    name: 'ねぎ丼',
    price: 350,
    description: '白髪ねぎをたっぷりのせた丼。シャキシャキの食感とさっぱりした味わいが魅力です。',
    image: 'ramen.jpg/menu-negi-don.png',
    detailPage: 'menu-negi-don.html'
  },
  {
    id: 'negi-niku-don',
    nameEn: 'Negi Niku Don',
    name: 'ねぎ肉丼',
    price: 350,
    description: '白髪ねぎと自家製チャーシューをたっぷりのせた丼。ラーメンと一緒にどうぞ。',
    image: 'ramen.jpg/menu-negi-niku-don.png',
    detailPage: 'menu-negi-niku-don.html'
  },
  {
    id: 'niku-don',
    nameEn: 'Niku Don',
    name: '肉丼',
    price: 350,
    description: '自家製チャーシューをたっぷりのせた丼。ラーメンと一緒にどうぞ。',
    image: 'ramen.jpg/menu-niku-don.png',
    detailPage: 'menu-niku-don.html'
  }
];

const LIMITED_SHOWCASE_ITEMS = [
  {
    id: 'hiyashi-ramen',
    name: '冷やしらーめん',
    price: 1000,
    description: '夏限定のさっぱり冷やし麺。暑い日にぴったりの一杯です。',
    image: 'ramen.jpg/menu-hiyashi.png',
    limited: true
  },
  {
    id: 'tsukemen',
    name: 'つけ麺',
    price: 1000,
    description: '期間限定のつけ麺。濃厚スープに麺を絡めてお召し上がりください。',
    image: 'ramen.jpg/menu-tsukemen.png',
    limited: true
  }
];

function getDetailHref(itemOrId) {
  const id = typeof itemOrId === 'string' ? itemOrId : itemOrId.id;
  return `menu-detail.html?id=${encodeURIComponent(id)}`;
}

async function getAllShowcaseItems() {
  let items = SHOWCASE_ITEMS;
  try {
    const response = await fetch('data/menu-showcase.json');
    if (response.ok) {
      items = await response.json();
    }
  } catch {
    // file:// など fetch 不可の環境では組み込みデータを使用
  }
  return [...items, ...LIMITED_SHOWCASE_ITEMS];
}

async function initMenuDetailPage() {
  const root = document.getElementById('menu-detail-root');
  if (!root) return;

  const id = new URLSearchParams(window.location.search).get('id');
  if (!id) {
    root.innerHTML = '<p class="error-message">メニューが指定されていません。<a href="index.html#menu" class="back-link">メニューに戻る</a></p>';
    return;
  }

  const items = await getAllShowcaseItems();
  const item = items.find(entry => entry.id === id);
  if (!item) {
    root.innerHTML = '<p class="error-message">メニューが見つかりませんでした。<a href="index.html#menu" class="back-link">メニューに戻る</a></p>';
    return;
  }

  document.title = `${item.name} - らーめん輝`;

  root.innerHTML = `
    <h2>${escapeHtml(item.name)} - 詳細</h2>
    <div class="detail-content">
      <div class="detail-item">
        <h3>${escapeHtml(item.name)}</h3>
        ${item.limited ? '<p class="showcase-limited">⚠ 期間限定</p>' : ''}
        <p class="price">¥${item.price.toLocaleString()}</p>
        <div class="detail-description">
          <div class="description-image">
            <img src="${escapeHtml(item.image)}" alt="${escapeHtml(item.name)}" style="width: 100%; max-width: 480px; height: auto; border-radius: 8px;">
          </div>
          <div class="description-text">
            <h4>商品説明</h4>
            <p>${escapeHtml(item.description)}</p>
          </div>
        </div>
        <a href="index.html#menu" class="back-link">← メニューに戻る</a>
      </div>
    </div>
  `;

  initImageFallbacks(root);
}

async function loadMenuShowcase() {
  const featuredEl = document.getElementById('menu-showcase-featured');
  const scrollEl = document.getElementById('menu-showcase-scroll');
  if (!featuredEl || !scrollEl) return;

  let items = SHOWCASE_ITEMS;
  try {
    const response = await fetch('data/menu-showcase.json');
    if (response.ok) {
      items = await response.json();
    }
  } catch {
    // file:// など fetch 不可の環境では組み込みデータを使用
  }

  menuItems = items.map(item => ({
    id: item.id,
    name: item.name,
    price: item.price,
    category: 'ramen',
    description: item.description,
    detailPage: getDetailHref(item),
    limited: Boolean(item.limited)
  }));

  const featuredItem = items.find(item => item.featured || item.layout === 'center') || items[0];
  const scrollItems = items.filter(item => item.id !== featuredItem?.id);

  featuredEl.innerHTML = featuredItem
    ? renderShowcaseItem({ ...featuredItem, layout: 'center' })
    : '<p class="empty-message">メニューを表示できません。</p>';

  scrollEl.innerHTML = scrollItems.map((item, index) =>
    renderShowcaseItem({
      ...item,
      layout: index % 2 === 0 ? 'image-left' : 'image-right'
    })
  ).join('');

  initImageFallbacks(featuredEl);
  initImageFallbacks(scrollEl);
}

function renderShowcaseItem(item) {
  const layoutClass = `layout-${item.layout || 'center'}`;
  const textReveal = item.layout === 'center'
    ? 'reveal-up'
    : item.layout === 'image-left'
      ? 'reveal-right'
      : 'reveal-left';

  return `
    <article class="menu-showcase-item ${layoutClass}">
      <div class="showcase-row">
        <div class="showcase-image-wrap">
          <img src="${escapeHtml(item.image)}" alt="${escapeHtml(item.name)}" class="menu-photo" data-fallback-name="${escapeHtml(item.name)}">
        </div>
        <div class="showcase-text reveal ${textReveal}">
          <p class="showcase-name-en">${escapeHtml(item.nameEn || '')}</p>
          <h3 class="showcase-name">${escapeHtml(item.name)}</h3>
          <div class="showcase-divider"></div>
          ${item.limited ? '<p class="showcase-limited">⚠ 期間限定</p>' : ''}
          <p class="showcase-price">¥${item.price.toLocaleString()}</p>
          <p class="showcase-description">${escapeHtml(item.description)}</p>
          <a href="${getDetailHref(item)}" class="showcase-link">詳細を見る →</a>
        </div>
      </div>
    </article>
  `;
}

function initImageFallbacks(container) {
  container.querySelectorAll('img[data-fallback-name]').forEach(img => {
    img.addEventListener('error', () => {
      const placeholder = document.createElement('div');
      placeholder.className = 'showcase-image-placeholder';
      placeholder.textContent = `${img.dataset.fallbackName}\n（写真準備中）`;
      img.replaceWith(placeholder);
    }, { once: true });
  });
}

function initScrollReveal() {
  const reveals = document.querySelectorAll('.reveal');
  if (!reveals.length) return;

  const show = el => el.classList.add('is-visible');

  const isInViewport = el => {
    const rect = el.getBoundingClientRect();
    return rect.top < window.innerHeight * 0.95 && rect.bottom > window.innerHeight * 0.05;
  };

  if (!('IntersectionObserver' in window)) {
    reveals.forEach(show);
    return;
  }

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        show(entry.target);
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.08, rootMargin: '0px 0px 5% 0px' });

  reveals.forEach(el => {
    if (isInViewport(el)) show(el);
    observer.observe(el);
  });

  requestAnimationFrame(() => {
    reveals.forEach(el => {
      if (isInViewport(el)) show(el);
    });
  });
}

function renderMenuGrid(items) {
  const grid = document.getElementById('menu-grid');
  if (!grid) return;

  if (items.length === 0) {
    grid.innerHTML = '<p class="empty-message">該当するメニューが見つかりませんでした。</p>';
    return;
  }

  grid.innerHTML = items.map(item => `
    <article class="menu-item" data-id="${item.id}">
      <h3>${escapeHtml(item.name)}</h3>
      <p class="price">¥${item.price.toLocaleString()}</p>
      <p class="description">${escapeHtml(item.description)}</p>
      ${item.limited ? '<p class="limited-badge">⚠ 期間限定</p>' : ''}
      <div class="menu-actions">
        <a href="${item.detailPage}" class="detail-btn">詳細はこちら</a>
        <button type="button" class="cart-add-btn" data-id="${item.id}">カートに追加</button>
      </div>
    </article>
  `).join('');

  grid.querySelectorAll('.cart-add-btn').forEach(button => {
    button.addEventListener('click', () => addToCart(button.dataset.id));
  });
}

function initCartUI() {
  renderCart();
  document.getElementById('cart-clear')?.addEventListener('click', clearCart);
  document.getElementById('cart-checkout')?.addEventListener('click', checkoutCart);
}

function addToCart(itemId) {
  const item = menuItems.find(entry => entry.id === itemId);
  if (!item) return;

  const existing = cart.find(entry => entry.id === itemId);
  if (existing) {
    existing.quantity += 1;
  } else {
    cart.push({ id: item.id, name: item.name, price: item.price, quantity: 1 });
  }

  saveCart();
  renderCart();
  showToast(`${item.name} をカートに追加しました`);
}

function renderCart() {
  const list = document.getElementById('cart-list');
  const totalEl = document.getElementById('cart-total');
  if (!list || !totalEl) return;

  if (cart.length === 0) {
    list.innerHTML = '<p class="empty-message">カートは空です。メニューから商品を追加してください。</p>';
    totalEl.textContent = '¥0';
    return;
  }

  list.innerHTML = cart.map(item => `
    <div class="cart-item">
      <div>
        <strong>${escapeHtml(item.name)}</strong>
        <span>¥${item.price.toLocaleString()} × ${item.quantity}</span>
      </div>
      <div class="cart-item-controls">
        <button type="button" data-id="${item.id}" data-action="decrease">−</button>
        <span>${item.quantity}</span>
        <button type="button" data-id="${item.id}" data-action="increase">＋</button>
        <button type="button" data-id="${item.id}" data-action="remove" class="remove-btn">削除</button>
      </div>
    </div>
  `).join('');

  list.querySelectorAll('button[data-action]').forEach(button => {
    button.addEventListener('click', () => updateCartItem(button.dataset.id, button.dataset.action));
  });

  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  totalEl.textContent = `¥${total.toLocaleString()}`;
}

function updateCartItem(itemId, action) {
  const index = cart.findIndex(entry => entry.id === itemId);
  if (index === -1) return;

  if (action === 'increase') cart[index].quantity += 1;
  if (action === 'decrease') cart[index].quantity -= 1;
  if (action === 'remove') cart.splice(index, 1);
  if (action === 'decrease' && cart[index]?.quantity <= 0) cart.splice(index, 1);

  saveCart();
  renderCart();
}

function clearCart() {
  cart = [];
  saveCart();
  renderCart();
}

function checkoutCart() {
  if (cart.length === 0) {
    alert('カートに商品がありません。');
    return;
  }

  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const order = {
    id: `ORD-${Date.now()}`,
    items: cart,
    total,
    orderedAt: new Date().toLocaleString('ja-JP')
  };

  const orders = JSON.parse(localStorage.getItem('kagayaki_orders') || '[]');
  orders.unshift(order);
  localStorage.setItem('kagayaki_orders', JSON.stringify(orders.slice(0, 20)));

  alert(`ご注文を受け付けました！\n注文番号: ${order.id}\n合計: ¥${total.toLocaleString()}\n\n※デモ機能のため、実際の調理・配達は行われません。`);
  clearCart();
}

function initContactForm() {
  const form = document.getElementById('contactForm');
  if (!form) return;

  form.addEventListener('submit', event => {
    event.preventDefault();

    const name = document.getElementById('name').value.trim();
    const email = document.getElementById('email').value.trim();
    const message = document.getElementById('message').value.trim();

    if (!name || !email || !message) {
      alert('すべてのフィールドを入力してください。');
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      alert('有効なメールアドレスを入力してください。');
      return;
    }

    const inquiries = JSON.parse(localStorage.getItem(STORAGE_KEYS.inquiries) || '[]');
    inquiries.unshift({ name, email, message, submittedAt: new Date().toLocaleString('ja-JP') });
    localStorage.setItem(STORAGE_KEYS.inquiries, JSON.stringify(inquiries.slice(0, 10)));

    form.reset();
    showToast('お問い合わせを受け付けました。ありがとうございます！');
  });
}

function initOmikuji() {
  const box = document.getElementById('omikuji-box');
  const button = document.getElementById('draw-omikuji');
  const closeButton = document.getElementById('omikuji-close');
  const modal = document.getElementById('omikuji-modal');

  box?.addEventListener('click', drawOmikuji);
  button?.addEventListener('click', drawOmikuji);
  closeButton?.addEventListener('click', closeOmikuji);
  modal?.addEventListener('click', event => {
    if (event.target === modal) closeOmikuji();
  });
}

function drawOmikuji() {
  const box = document.getElementById('omikuji-box');
  const modal = document.getElementById('omikuji-modal');
  const titleEl = document.getElementById('omikuji-title');
  const messageEl = document.getElementById('omikuji-message');
  const rewardEl = document.getElementById('omikuji-reward');

  if (!modal || !titleEl || !messageEl || !rewardEl) return;

  box?.classList.add('shake');
  setTimeout(() => box?.classList.remove('shake'), 500);

  const fortune = FORTUNES[Math.floor(Math.random() * FORTUNES.length)];
  const reward = buildFortuneReward(fortune);

  titleEl.textContent = fortune.title;
  messageEl.textContent = fortune.message;
  rewardEl.textContent = reward.text;
  rewardEl.className = `omikuji-reward reward-${fortune.rewardType}`;

  modal.hidden = false;
  modal.classList.add('is-open');
  modal.setAttribute('aria-hidden', 'false');
}

function closeOmikuji() {
  const modal = document.getElementById('omikuji-modal');
  if (!modal) return;

  modal.classList.remove('is-open');
  modal.hidden = true;
  modal.setAttribute('aria-hidden', 'true');
}

function buildFortuneReward(fortune) {
  if (fortune.rewardType === 'free-topping') {
    return { text: '特典：トッピング無料' };
  }

  if (fortune.rewardType === 'double-stamp') {
    return { text: '特典：スタンプ2倍' };
  }

  const item = getTodayRecommendation();
  return {
    text: `本日のおすすめ\n${item.name}（¥${item.price.toLocaleString()}）\n${item.description}`
  };
}

function getTodayRecommendation() {
  const pool = menuItems.length > 0 ? menuItems : FALLBACK_MENU;
  const ramenItems = pool.filter(item => item.category === 'ramen');
  const items = ramenItems.length > 0 ? ramenItems : pool;
  const today = new Date();
  const seed = today.getFullYear() * 10000 + (today.getMonth() + 1) * 100 + today.getDate();

  return items[seed % items.length];
}

function loadCart() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEYS.cart) || '[]');
  } catch {
    return [];
  }
}

function saveCart() {
  localStorage.setItem(STORAGE_KEYS.cart, JSON.stringify(cart));
}

function showToast(message) {
  const toast = document.getElementById('toast');
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 2800);
}

function escapeHtml(text) {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
