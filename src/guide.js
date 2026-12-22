import './styles.css';
import './guide.css';
import './main.js';
import { initVideoList } from './video-list.js';

// 目录高亮：按滚动位置标出当前条目，子项命中时同时点亮所属章节
const tocLinks = [...document.querySelectorAll('.guide-toc a')];
const entries = [...document.querySelectorAll('.guide-toc li')]
  .map((li) => {
    const link = li.querySelector('a');
    if (!link) return null;
    const id = decodeURIComponent(link.getAttribute('href').slice(1));
    const el = document.getElementById(id);
    return el ? { li, link, id, el, isSub: li.classList.contains('toc-sub'), parent: null } : null;
  })
  .filter(Boolean);

let lastTopLi = null;
for (const entry of entries) {
  if (!entry.isSub) lastTopLi = entry.li;
  entry.parent = lastTopLi;
}

function markActive(id) {
  for (const link of tocLinks) link.classList.remove('is-active');
  const hit = entries.find((entry) => entry.id === id) || entries[0];
  if (!hit) return;
  hit.link.classList.add('is-active');
  if (hit.isSub && hit.parent && hit.parent !== hit.li) {
    hit.parent.querySelector('a')?.classList.add('is-active');
  }
}

let ticking = false;
function updateActive() {
  ticking = false;
  if (!entries.length) return;
  const line = 200;
  let current = entries[0];
  for (const entry of entries) {
    if (entry.el.getBoundingClientRect().top - line <= 0) current = entry;
  }
  // 滚到页面底部时，最后一节可能永远进不到判定线，直接锁定末条
  const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 24;
  if (atBottom) current = entries[entries.length - 1];
  markActive(current.id);
}

if (entries.length) {
  updateActive();
  window.addEventListener(
    'scroll',
    () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(updateActive);
    },
    { passive: true },
  );
}

// 截图放大
const zoom = document.querySelector('[data-shot-zoom]');
const zoomImg = document.querySelector('[data-shot-zoom-img]');

function openZoom(src, alt) {
  if (!zoom || !zoomImg) return;
  zoomImg.src = src;
  zoomImg.alt = alt || '';
  zoom.classList.add('is-open');
  zoom.setAttribute('aria-hidden', 'false');
  document.body.classList.add('is-modal-open');
}

function closeZoom() {
  if (!zoom || zoom.hidden) return;
  zoom.classList.remove('is-open');
  zoom.setAttribute('aria-hidden', 'true');
  document.body.classList.remove('is-modal-open');
  if (zoomImg) zoomImg.src = '';
}

for (const img of document.querySelectorAll('.shot img[data-zoom]')) {
  img.addEventListener('click', () => openZoom(img.currentSrc || img.src, img.alt));
}

zoom?.addEventListener('click', (event) => {
  if (event.target === zoom || event.target.closest('[data-shot-close]')) closeZoom();
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') closeZoom();
});


// 视频教程列表（动态读取 /videos.json，失败时保留静态卡片）
initVideoList(document.querySelector('[data-video-grid]'));
