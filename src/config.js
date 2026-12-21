// 占位图路径：仍保留，用于「还没放二维码」时显式降级
export const PLACEHOLDER_QRCODE = '/qrcode-placeholder.svg';

export const DEFAULT_CONFIG = Object.freeze({
  originalPrice: 199,
  currentPrice: 99,
  priceBadge: '首发特惠',
  purchaseUrl: '',
  qrcodeImage: '/qrcode.png',
  wechatHint: '扫码添加企业微信，或前往 B 站商品页购买',
  wechatCaption: '加入企业微信购买',
  bilibiliQrcodeImage: '/download-qrcode.png',
  bilibiliHint: 'B 站扫码购买',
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

export function safeImage(value, fallback) {
  const candidate = String(value || '').trim();
  if (/^\/[\w\-./]+\.(png|jpe?g|svg|webp)$/i.test(candidate)) return candidate;

  try {
    const url = new URL(candidate);
    return ['http:', 'https:'].includes(url.protocol) ? url.href : fallback;
  } catch {
    return fallback;
  }
}

function cleanLabel(value, fallback, max = 24) {
  const label = String(value || '').trim();
  return label ? label.slice(0, max) : fallback;
}

export function getSiteConfig(env = {}) {
  const rawQrcode = safeImage(env.VITE_QRCODE_IMAGE, DEFAULT_CONFIG.qrcodeImage);
  const rawBilibiliQrcode = safeImage(env.VITE_BILIBILI_QRCODE_IMAGE, DEFAULT_CONFIG.bilibiliQrcodeImage);

  return {
    originalPrice: parsePrice(env.VITE_PRICE_ORIGINAL, DEFAULT_CONFIG.originalPrice),
    currentPrice: parsePrice(env.VITE_PRICE_CURRENT, DEFAULT_CONFIG.currentPrice),
    priceBadge: cleanLabel(env.VITE_PRICE_BADGE, DEFAULT_CONFIG.priceBadge),
    purchaseUrl: safeUrl(env.VITE_PURCHASE_URL, DEFAULT_CONFIG.purchaseUrl),
    // 占位图路径是历史哨兵，不再是有效配置：指到它时回落到默认真实二维码
    qrcodeImage: rawQrcode.includes('qrcode-placeholder') ? DEFAULT_CONFIG.qrcodeImage : rawQrcode,
    wechatHint: cleanLabel(env.VITE_WECHAT_HINT, DEFAULT_CONFIG.wechatHint, 40),
    wechatCaption: cleanLabel(env.VITE_WECHAT_CAPTION, DEFAULT_CONFIG.wechatCaption, 24),
    bilibiliQrcodeImage: rawBilibiliQrcode.includes('qrcode-placeholder')
      ? DEFAULT_CONFIG.bilibiliQrcodeImage
      : rawBilibiliQrcode,
    bilibiliHint: cleanLabel(env.VITE_BILIBILI_HINT, DEFAULT_CONFIG.bilibiliHint, 24),
  };
}
