import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_CONFIG,
  formatPrice,
  getSiteConfig,
  parsePrice,
  safeUrl,
} from '../src/config.js';

test('未配置时使用合理默认价格与入口', () => {
  const config = getSiteConfig();
  assert.equal(config.originalPrice, 199);
  assert.equal(config.currentPrice, 99);
  assert.equal(config.priceBadge, '首发特惠');
  assert.equal(config.purchaseUrl, DEFAULT_CONFIG.purchaseUrl);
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
