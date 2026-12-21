import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_CONFIG,
  formatPrice,
  getSiteConfig,
  parsePrice,
  safeImage,
  safeUrl,
} from '../src/config.js';

test('未配置时使用合理默认价格与扫码入口', () => {
  const config = getSiteConfig();
  assert.equal(config.originalPrice, 199);
  assert.equal(config.currentPrice, 99);
  assert.equal(config.priceBadge, '首发特惠');
  assert.equal(config.qrcodeImage, DEFAULT_CONFIG.qrcodeImage);
  assert.equal(config.wechatHint, DEFAULT_CONFIG.wechatHint);
  assert.equal(config.wechatCaption, DEFAULT_CONFIG.wechatCaption);
  assert.equal(config.bilibiliQrcodeImage, DEFAULT_CONFIG.bilibiliQrcodeImage);
  assert.equal(config.bilibiliHint, DEFAULT_CONFIG.bilibiliHint);
  assert.equal(config.purchaseUrl, '');
});

test('右侧 B 站二维码及两侧说明文字可配置', () => {
  const config = getSiteConfig({
    VITE_WECHAT_CAPTION: '加企微购买',
    VITE_BILIBILI_QRCODE_IMAGE: '/download-qrcode.png',
    VITE_BILIBILI_HINT: 'B 站下单',
  });
  assert.equal(config.wechatCaption, '加企微购买');
  assert.equal(config.bilibiliQrcodeImage, '/download-qrcode.png');
  assert.equal(config.bilibiliHint, 'B 站下单');
});

test('原价和现价均从环境变量读取', () => {
  const config = getSiteConfig({
    VITE_PRICE_ORIGINAL: '399',
    VITE_PRICE_CURRENT: '129.9',
    VITE_PRICE_BADGE: '限时优惠',
  });
  assert.equal(config.originalPrice, 399);
  assert.equal(config.currentPrice, 129.9);
  assert.equal(config.priceBadge, '限时优惠');
});

test('二维码与引导文案可配置', () => {
  const config = getSiteConfig({
    VITE_QRCODE_IMAGE: '/qrcode.png',
    VITE_WECHAT_HINT: '扫码添加微信，备注河狸',
    VITE_PURCHASE_URL: 'https://example.com/buy',
  });
  assert.equal(config.qrcodeImage, '/qrcode.png');
  assert.equal(config.wechatHint, '扫码添加微信，备注河狸');
  assert.equal(config.purchaseUrl, 'https://example.com/buy');
});

test('空值、负数和非数字价格安全回退', () => {
  assert.equal(parsePrice('', 199), 199);
  assert.equal(parsePrice('-1', 199), 199);
  assert.equal(parsePrice('abc', 199), 199);
  assert.equal(parsePrice('0', 199), 0);
  assert.equal(parsePrice('¥1,299.50', 199), 1299.5);
});

test('价格格式适合人民币展示', () => {
  assert.equal(formatPrice(99), '99');
  assert.equal(formatPrice(1299.5), '1,299.5');
});

test('行动链接仅接受 http、https 或页内锚点', () => {
  assert.equal(safeUrl('https://example.com/buy', '#pricing'), 'https://example.com/buy');
  assert.equal(safeUrl('#pricing', 'https://example.com'), '#pricing');
  assert.equal(safeUrl('javascript:alert(1)', '#pricing'), '#pricing');
  assert.equal(safeUrl('not a url', '#pricing'), '#pricing');
});

test('二维码地址仅接受站内图片路径或 http/https 链接', () => {
  assert.equal(safeImage('/qrcode.png', '/fallback.svg'), '/qrcode.png');
  assert.equal(safeImage('https://example.com/qr.webp', '/fallback.svg'), 'https://example.com/qr.webp');
  assert.equal(safeImage('javascript:alert(1)', '/fallback.svg'), '/fallback.svg');
  assert.equal(safeImage('qrcode.png', '/fallback.svg'), '/fallback.svg');
  assert.equal(safeImage('/qrcode.exe', '/fallback.svg'), '/fallback.svg');
});
