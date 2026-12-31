import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BIO_MAX_LENGTH,
  calculateCartItemCount,
  calculateCartSubtotal,
  calculateDeliveryFee,
  clampBioText,
  filterProducts,
  formatCallDuration,
  formatMMK,
  getProductPriceForSize,
  normalizeMyanmarPhone,
  normalizeUsername,
  searchUsersByUsername,
  updateCartItemQty,
  upsertCartItem,
  validateAuthIdentifier,
  validateCheckoutForm,
  validateUsername,
  verifyOtpCode,
} from './appLogic';
import { INITIAL_PRODUCTS, SEEDED_COMMUNITY_USERS } from '../data/seedData';

test('formatMMK prints exact integer MMK values', () => {
  assert.equal(formatMMK(42750), '42,750 MMK');
  assert.equal(formatMMK(158950), '158,950 MMK');
  assert.equal(formatMMK(0), '0 MMK');
});

test('size-based pricing updates accurately per selected size', () => {
  const shirt = INITIAL_PRODUCTS[0];
  assert.equal(getProductPriceForSize(shirt, 'S'), 42750);
  assert.equal(getProductPriceForSize(shirt, 'M'), 45900);
  assert.equal(getProductPriceForSize(shirt, 'L'), 48325);
  assert.equal(getProductPriceForSize(shirt, 'XL'), 51850);
});

test('cart upsert, qty update, subtotal, and free delivery threshold', () => {
  const shirt = INITIAL_PRODUCTS[0];
  let cart = upsertCartItem([], shirt, 'S', 1);
  cart = upsertCartItem(cart, shirt, 'L', 2);
  assert.equal(cart.length, 2);
  assert.equal(calculateCartItemCount(cart), 3);
  assert.equal(calculateCartSubtotal(cart), 42750 + 48325 * 2);
  assert.equal(calculateDeliveryFee(calculateCartSubtotal(cart), 3500, 95000), 0);
  assert.equal(calculateDeliveryFee(42750, 3500, 95000), 3500);

  cart = updateCartItemQty(cart, `${shirt.id}__S`, 0);
  assert.equal(cart.length, 1);
});

test('filterProducts filters by category and bilingual search query', () => {
  assert.equal(filterProducts(INITIAL_PRODUCTS, '', 'all').length, 6);
  assert.equal(filterProducts(INITIAL_PRODUCTS, '', 'men').length, 2);
  assert.equal(filterProducts(INITIAL_PRODUCTS, '', 'women').length, 2);
  assert.equal(filterProducts(INITIAL_PRODUCTS, '', 'accessories').length, 2);
  assert.equal(filterProducts(INITIAL_PRODUCTS, 'လင်နင်', 'all').length, 1);
  assert.equal(filterProducts(INITIAL_PRODUCTS, 'jade', 'women').length, 1);
});

test('username normalization and duplicate prevention', () => {
  assert.equal(normalizeUsername('@Su_Myat '), 'su_myat');
  const existing = ['su_myat', 'shop_support'];

  const dup = validateUsername('@SU_MYAT', existing);
  assert.equal(dup.valid, false);
  assert.equal(dup.errorKey, 'usernameTaken');

  const invalid = validateUsername('a!', existing);
  assert.equal(invalid.valid, false);
  assert.equal(invalid.errorKey, 'usernameInvalid');

  const ok = validateUsername('@AyeChan_26', existing);
  assert.equal(ok.valid, true);
  assert.equal(ok.normalized, 'ayechan_26');
});

test('Myanmar phone normalization and auth identifier validation', () => {
  assert.equal(normalizeMyanmarPhone('09777888999'), '+959777888999');
  assert.equal(normalizeMyanmarPhone('+959 777 888 999'), '+959777888999');
  assert.equal(normalizeMyanmarPhone('12345'), null);

  assert.deepEqual(validateAuthIdentifier('User@Gmail.com'), {
    valid: true,
    type: 'email',
    normalized: 'user@gmail.com',
  });
  assert.deepEqual(validateAuthIdentifier('09450112233'), {
    valid: true,
    type: 'phone',
    normalized: '+959450112233',
  });
  assert.equal(validateAuthIdentifier('invalid').valid, false);
});

test('OTP verification enforces exact 6-digit match', () => {
  assert.equal(verifyOtpCode('482910', '482910'), true);
  assert.equal(verifyOtpCode('482910', '482911'), false);
  assert.equal(verifyOtpCode('482910', '4829'), false);
});

test('checkout validation enforces receipt upload for digital payments', () => {
  const validInfo = {
    customerName: 'Aye Chan May',
    phone: '09777112233',
    address: 'No 12, Bahan Township, Yangon',
  };

  assert.equal(validateCheckoutForm(validInfo, 'cod').valid, true);
  const digitalNoReceipt = validateCheckoutForm(validInfo, 'digital', '');
  assert.equal(digitalNoReceipt.valid, false);
  assert.equal(digitalNoReceipt.errors.receipt, 'receiptMissing');

  const digitalWithReceipt = validateCheckoutForm(
    validInfo,
    'digital',
    'data:image/png;base64,abc'
  );
  assert.equal(digitalWithReceipt.valid, true);
});

test('chat friend search by @username excludes self', () => {
  const results = searchUsersByUsername(SEEDED_COMMUNITY_USERS, '@aung', 'user_su_myat');
  assert.equal(results.length, 1);
  assert.equal(results[0].username, 'aung_kyaw');
});

test('call duration formatter formats MM:SS cleanly', () => {
  assert.equal(formatCallDuration(0), '00:00');
  assert.equal(formatCallDuration(65), '01:05');
  assert.equal(formatCallDuration(3605), '60:05');
});

test('profile bio clamps to 150 characters and allows keeping own username', () => {
  const longBio = 'a'.repeat(220);
  assert.equal(clampBioText(longBio).length, BIO_MAX_LENGTH);
  assert.equal(clampBioText('Hello Mandalay'), 'Hello Mandalay');

  const existing = ['su_myat', 'aung_kyaw'];
  assert.equal(validateUsername('su_myat', existing, 'su_myat').valid, true);
  assert.equal(validateUsername('aung_kyaw', existing, 'su_myat').errorKey, 'usernameTaken');
});
