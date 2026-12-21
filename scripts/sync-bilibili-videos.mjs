// 构建前同步 B 站合集视频列表到 public/videos.json
// 失败时保留已有文件并正常退出，不阻断构建。
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');
const OUTPUT = path.join(ROOT, 'public', 'videos.json');

// 需要同步的 B 站合集（专辑）：新增专辑时在这里追加一项即可
const ALBUMS = [
  { mid: '1076334100', seasonId: '9833031' },
];

const UA =
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36';

function formatDuration(seconds) {
  const total = Math.max(0, Math.round(Number(seconds) || 0));
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

async function fetchAlbum({ mid, seasonId }) {
  const api = new URL('https://api.bilibili.com/x/polymer/web-space/seasons_archives_list');
  api.searchParams.set('mid', mid);
  api.searchParams.set('season_id', seasonId);
  api.searchParams.set('sort_reverse', 'false');
  api.searchParams.set('page_num', '1');
  api.searchParams.set('page_size', '50');

  const res = await fetch(api, {
    headers: {
      'User-Agent': UA,
      Referer: `https://space.bilibili.com/${mid}/lists/${seasonId}?type=season`,
    },
    signal: AbortSignal.timeout(15000),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const json = await res.json();
  if (json.code !== 0) throw new Error(`code ${json.code}: ${json.message}`);

  const meta = json.data?.meta || {};
  const archives = json.data?.archives || [];
  return {
    album: {
      title: meta.title || '河狸',
      mid,
      seasonId,
      url: `https://space.bilibili.com/${mid}/lists/${seasonId}?type=season`,
      cover: String(meta.cover || '').replace(/^http:/, 'https:'),
    },
    videos: archives.map((item) => ({
      bvid: item.bvid,
      title: item.title,
      duration: formatDuration(item.duration),
      durationSeconds: Number(item.duration) || 0,
      pubdate: item.pubdate,
      cover: String(item.pic || '').replace(/^http:/, 'https:'),
      url: `https://www.bilibili.com/video/${item.bvid}/`,
      embedUrl: `https://player.bilibili.com/player.html?isOutside=true&bvid=${item.bvid}&page=1&autoplay=0&danmaku=0`,
      albumTitle: meta.title || '河狸',
      albumUrl: `https://space.bilibili.com/${mid}/lists/${seasonId}?type=season`,
    })),
  };
}

async function main() {
  const albums = [];
  const videos = [];
  for (const config of ALBUMS) {
    try {
      const result = await fetchAlbum(config);
      albums.push(result.album);
      videos.push(...result.videos);
    } catch (error) {
      console.warn(`[sync-videos] 跳过专辑 ${config.seasonId}: ${error.message}`);
    }
  }
  if (videos.length === 0) {
    console.warn('[sync-videos] 未获取到视频，保留现有 videos.json');
    return;
  }

  let previous = null;
  try {
    previous = JSON.parse(await readFile(OUTPUT, 'utf8'));
  } catch {
    previous = null;
  }

  const sameVideos =
    previous &&
    JSON.stringify(previous.videos) === JSON.stringify(videos) &&
    JSON.stringify(previous.albums) === JSON.stringify(albums);

  const payload = {
    updatedAt: sameVideos && previous.updatedAt ? previous.updatedAt : new Date().toISOString(),
    albums,
    videos,
  };

  await mkdir(path.dirname(OUTPUT), { recursive: true });
  await writeFile(OUTPUT, `${JSON.stringify(payload, null, 2)}\n`);
  console.log(`[sync-videos] 已同步 ${videos.length} 个视频${sameVideos ? '（无变化）' : ''}`);
}

await main();
