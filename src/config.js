// 占位图路径：仍保留，用于「还没放二维码」时显式降级
export const PLACEHOLDER_QRCODE = '/qrcode-placeholder.svg';

export const DEFAULT_CONFIG = Object.freeze({
  purchaseUrl: '',
  qrcodeImage: '/qrcode.png',
  wechatHint: '扫码添加企业微信，或者去 B 站获取',
  wechatCaption: '加入企业微信购买',
  bilibiliQrcodeImage: '/download-qrcode.png',
  bilibiliHint: 'B 站扫码获取',
});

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
