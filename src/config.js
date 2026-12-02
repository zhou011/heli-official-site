export const DEFAULT_CONFIG = Object.freeze({
  originalPrice: 199,
  currentPrice: 99,
  priceBadge: '首发特惠',
  purchaseUrl: 'https://github.com/zhou011/xhs-tools',
  githubUrl: 'https://github.com/zhou011/xhs-tools',
});

export function parsePrice(value, fallback) {
  if (value === undefined || value === null || String(value).trim() === '') {
    return fallback;
  }

  const normalized = String(value).replace(/[¥￥,\s]/g, '');
  const price = Number(normalized);
  return Number.isFinite(price) && price >= 0 ? price : fallback;
}

export function formatPrice(value) {
  return new Intl.NumberFormat('zh-CN', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(value);
}

export function safeUrl(value, fallback) {
  const candidate = String(value || '').trim();
  if (/^#[a-zA-Z][\w-]*$/.test(candidate)) return candidate;

  try {
    const url = new URL(candidate);
    return ['http:', 'https:'].includes(url.protocol) ? url.href : fallback;
  } catch {
    return fallback;
  }
}

function cleanLabel(value, fallback) {
  const label = String(value || '').trim();
  return label ? label.slice(0, 24) : fallback;
}

export function getSiteConfig(env = {}) {
  return {
    originalPrice: parsePrice(env.VITE_PRICE_ORIGINAL, DEFAULT_CONFIG.originalPrice),
    currentPrice: parsePrice(env.VITE_PRICE_CURRENT, DEFAULT_CONFIG.currentPrice),
    priceBadge: cleanLabel(env.VITE_PRICE_BADGE, DEFAULT_CONFIG.priceBadge),
    purchaseUrl: safeUrl(env.VITE_PURCHASE_URL, DEFAULT_CONFIG.purchaseUrl),
    githubUrl: safeUrl(env.VITE_GITHUB_URL, DEFAULT_CONFIG.githubUrl),
  };
}
