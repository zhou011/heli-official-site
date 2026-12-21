import './styles.css';
import './guide.css';
import './main.js';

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

// 视频教程：读取构建时同步的 B 站合集列表；失败时保留 HTML 里的静态卡片
const videoGrid = document.querySelector('[data-video-grid]');
if (videoGrid) {
  fetch('/videos.json', { cache: 'no-store' })
    .then((res) => (res.ok ? res.json() : Promise.reject(new Error(`HTTP ${res.status}`))))
    .then((data) => {
      const videos = Array.isArray(data?.videos) ? data.videos : [];
      if (videos.length === 0) return;

      const fragment = document.createDocumentFragment();
      for (const video of videos) {
        if (!video?.bvid || !video?.embedUrl) continue;
        const card = document.createElement('article');
        card.className = 'video-card';

        const frame = document.createElement('div');
        frame.className = 'video-frame';
        const iframe = document.createElement('iframe');
        iframe.src = video.embedUrl;
        iframe.title = video.title || '河狸视频教程';
        iframe.loading = 'lazy';
        iframe.allowFullscreen = true;
        frame.append(iframe);

        const meta = document.createElement('div');
        meta.className = 'video-meta';
        const strong = document.createElement('strong');
        strong.textContent = video.title || '';
        const span = document.createElement('span');
        span.textContent = video.albumTitle
          ? `${video.albumTitle} · ${video.duration || ''}`
          : video.duration || '';
        const link = document.createElement('a');
        link.href = video.url || `https://www.bilibili.com/video/${video.bvid}/`;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        link.textContent = '在 B 站打开';
        meta.append(strong, span, link);

        card.append(frame, meta);
        fragment.append(card);
      }
      if (fragment.childNodes.length > 0) {
        videoGrid.replaceChildren(fragment);
      }

      const album = Array.isArray(data?.albums) ? data.albums[0] : null;
      const albumLink = document.querySelector('[data-album-link]');
      if (album?.url && albumLink) albumLink.href = album.url;
    })
    .catch(() => {
      // 静默失败，保留静态内容
    });
}
