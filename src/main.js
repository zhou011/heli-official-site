import './styles.css';
import { formatPrice, getSiteConfig } from './config.js';

const config = getSiteConfig(import.meta.env);

for (const element of document.querySelectorAll('[data-price-original]')) {
  element.textContent = formatPrice(config.originalPrice);
}
for (const element of document.querySelectorAll('[data-price-current]')) {
  element.textContent = formatPrice(config.currentPrice);
}
for (const element of document.querySelectorAll('[data-price-badge]')) {
  element.textContent = config.priceBadge;
}
for (const element of document.querySelectorAll('[data-wechat-hint]')) {
  element.textContent = config.wechatHint;
}
for (const element of document.querySelectorAll('[data-qrcode-image]')) {
  element.src = config.qrcodeImage;
}
for (const element of document.querySelectorAll('[data-wechat-caption]')) {
  element.textContent = config.wechatCaption;
}
for (const element of document.querySelectorAll('[data-bilibili-qrcode-image]')) {
  element.src = config.bilibiliQrcodeImage;
}
for (const element of document.querySelectorAll('[data-bilibili-caption]')) {
  element.textContent = config.bilibiliHint;
}
for (const element of document.querySelectorAll('[data-qrcode-note]')) {
  element.hidden = true;
}

// 没配真实二维码（仍是占位图）时：整块隐藏，弹窗只保留说明，避免线上露出占位图
const hasRealQrcode = !String(config.qrcodeImage).includes('qrcode-placeholder');
if (!hasRealQrcode) {
  for (const element of document.querySelectorAll('.get-qr-card[data-wechat-card]')) {
    element.hidden = true;
  }
  for (const element of document.querySelectorAll('[data-wechat-hint]')) {
    element.textContent = '微信二维码即将上线';
  }
  for (const element of document.querySelectorAll('#get-modal-title')) {
    element.textContent = '获取河狸';
  }
}
for (const element of document.querySelectorAll('[data-purchase-link]')) {
  element.hidden = !config.purchaseUrl;
  if (config.purchaseUrl) element.href = config.purchaseUrl;
}
for (const element of document.querySelectorAll('[data-current-year]')) {
  element.textContent = String(new Date().getFullYear());
}

if (config.originalPrice < config.currentPrice) {
  console.warn('[河狸官网] 当前配置的原价低于现价，请检查价格环境变量。');
}

const header = document.querySelector('[data-header]');
const menuButton = document.querySelector('[data-menu-button]');
const mobileNav = document.querySelector('[data-mobile-nav]');

function setMenu(open) {
  if (!header || !menuButton || !mobileNav) return;
  header.dataset.menuOpen = String(open);
  menuButton.setAttribute('aria-expanded', String(open));
  menuButton.setAttribute('aria-label', open ? '关闭导航菜单' : '打开导航菜单');
  mobileNav.inert = !open;
}

if (menuButton && mobileNav) {
  mobileNav.inert = true;
  menuButton.addEventListener('click', () => {
    setMenu(menuButton.getAttribute('aria-expanded') !== 'true');
  });
  for (const link of mobileNav.querySelectorAll('a')) {
    link.addEventListener('click', () => setMenu(false));
  }
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') setMenu(false);
  });
  document.addEventListener('click', (event) => {
    if (header?.dataset.menuOpen === 'true' && !header.contains(event.target)) {
      setMenu(false);
    }
  });
  window.matchMedia('(min-width: 861px)').addEventListener('change', (event) => {
    if (event.matches) setMenu(false);
  });
}

const getModal = document.querySelector('[data-get-modal]');
const getPanel = document.querySelector('[data-get-panel]');
const getTriggers = document.querySelectorAll('[data-get-trigger]');
let lastTrigger = null;

function openGetModal(trigger) {
  if (!getModal) return;
  lastTrigger = trigger instanceof HTMLElement ? trigger : document.activeElement;
  getModal.hidden = false;
  document.body.classList.add('is-modal-open');
  getPanel?.focus();
}

function closeGetModal() {
  if (!getModal || getModal.hidden) return;
  getModal.hidden = true;
  document.body.classList.remove('is-modal-open');
  if (lastTrigger instanceof HTMLElement) lastTrigger.focus();
  lastTrigger = null;
}

for (const trigger of getTriggers) {
  trigger.addEventListener('click', () => {
    setMenu(false);
    openGetModal(trigger);
  });
}

getModal?.addEventListener('click', (event) => {
  if (event.target instanceof Element && event.target.closest('[data-get-close]')) {
    closeGetModal();
  }
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') closeGetModal();
});

getPanel?.addEventListener('keydown', (event) => {
  if (event.key !== 'Tab') return;
  const focusables = [...getPanel.querySelectorAll('button, a[href]')].filter(
    (element) => !element.hasAttribute('hidden') && element.offsetParent !== null,
  );
  if (focusables.length === 0) return;
  const first = focusables[0];
  const last = focusables[focusables.length - 1];
  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault();
    first.focus();
  }
});

function updateHeader() {
  header?.classList.toggle('is-scrolled', window.scrollY > 12);
}
updateHeader();
window.addEventListener('scroll', updateHeader, { passive: true });

const revealItems = document.querySelectorAll('[data-reveal]');
if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  document.documentElement.classList.add('reveal-enabled');
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    }
  }, { threshold: 0.12, rootMargin: '0px 0px -36px' });
  revealItems.forEach((item) => observer.observe(item));
}
