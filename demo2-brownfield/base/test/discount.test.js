'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { reset, getToday } = require('../src/store');
const { findUsr } = require('../src/user/userRepo');
const { findUsrCpn } = require('../src/coupon/couponRepo');
const { calcDiscount } = require('../src/discount/engine');

const calc = (usrId, subtotal, cds) =>
  calcDiscount(findUsr(usrId), subtotal, cds.map((cd) => findUsrCpn(usrId, cd)), getToday());
const code = (fn) => {
  try {
    fn();
  } catch (e) {
    return e.code;
  }
  return null;
};

test.beforeEach(() => reset());

test('L1 정액 -> 정률 -> 등급 순서로 적용한다 (요청 순서와 무관)', () => {
  const r = calc('u3', 25550, ['P10', 'F3000']);
  assert.deepEqual(r.dscList.map((d) => d.cd), ['F3000', 'P10', 'GRD_GOLD']);
  assert.equal(r.totalAmt, 19900);
});

test('L2 각 할인액은 10원 단위로 절사한다', () => {
  const r = calc('u3', 25550, ['P10', 'F3000']);
  assert.deepEqual(r.dscList.map((d) => d.amt), [3000, 2250, 400]);
});

test('L3 단독 사용 쿠폰은 다른 쿠폰과 함께 쓸 수 없다', () => {
  assert.equal(code(() => calc('u3', 30000, ['EX20', 'F3000'])), 'EXCL_CPN');
});

test('L3 단독 사용 쿠폰 1장만 쓰는 것은 된다', () => {
  assert.equal(calc('u1', 30000, ['EX20']).totalAmt, 24000);
});

test('L4 최소 주문금액 미달 쿠폰은 거절한다', () => {
  assert.equal(code(() => calc('u3', 9000, ['F3000'])), 'MIN_ORD_AMT');
});

test('L5 총 할인은 주문금액의 50% 를 넘지 않는다', () => {
  const r = calc('u3', 10000, ['F5000', 'P10']);
  assert.equal(r.dscAmt, 5000);
  assert.equal(r.totalAmt, 5000);
});

test('L7 만료된 쿠폰은 거절한다', () => {
  assert.equal(code(() => calc('u3', 20000, ['OLD'])), 'CPN_EXPIRED');
});

test('L7 이미 사용한 쿠폰은 거절한다', () => {
  assert.equal(code(() => calc('u3', 20000, ['SOON3U'])), 'CPN_USED');
});

test('L8 등급 할인은 쿠폰이 없어도 적용된다', () => {
  assert.equal(calc('u4', 10000, []).totalAmt, 9700);
});
