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
for (const element of document.querySelectorAll('[data-purchase-link]')) {
  element.href = config.purchaseUrl;
}
for (const element of document.querySelectorAll('[data-github-link]')) {
  element.href = config.githubUrl;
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
