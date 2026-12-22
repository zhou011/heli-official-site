function createVideoCard(video) {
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
  return card;
}

// 读取构建时同步的 B 站合集列表；失败时保留 HTML 里的静态内容
export function initVideoList(grid, { onData } = {}) {
  if (!grid) return;
  fetch('/videos.json', { cache: 'no-store' })
    .then((res) => (res.ok ? res.json() : Promise.reject(new Error(`HTTP ${res.status}`))))
    .then((data) => {
      const videos = Array.isArray(data?.videos) ? data.videos : [];
      if (videos.length === 0) return;

      const fragment = document.createDocumentFragment();
      for (const video of videos) {
        if (!video?.bvid || !video?.embedUrl) continue;
        fragment.append(createVideoCard(video));
      }
      if (fragment.childNodes.length > 0) grid.replaceChildren(fragment);

      const albums = Array.isArray(data?.albums) ? data.albums : [];
      if (albums[0]?.url) {
        for (const link of document.querySelectorAll('[data-album-link]')) {
          link.href = albums[0].url;
        }
      }
      for (const el of document.querySelectorAll('[data-video-count]')) {
        el.textContent = String(videos.length);
      }
      onData?.(data);
    })
    .catch(() => {
      // 静默失败，保留静态内容
    });
}
