'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { reset, db } = require('../src/store');
const { findUsrCpn } = require('../src/coupon/couponRepo');
const orderService = require('../src/order/orderService');

const items = [{ sku: 'S1', price: 12775, qty: 2 }];

test.beforeEach(() => reset());

test('L6 주문이 성공하면 쿠폰이 사용 처리된다', () => {
  const ord = orderService.placeOrder({ usrId: 'u3', items, cpns: ['F3000', 'P10'] });
  assert.equal(ord.totalAmt, 19900);
  assert.equal(findUsrCpn('u3', 'F3000').usedYn, 'Y');
  assert.equal(findUsrCpn('u3', 'P10').usedOrdNo, ord.ordNo);
});

test('L6 결제가 거절되면 쿠폰 사용 처리까지 롤백된다', () => {
  assert.throws(() => orderService.placeOrder({ usrId: 'u3', items, cpns: ['F3000'], payMthd: 'FAIL_TEST' }), {
    code: 'PAY_DECLINED',
  });
  assert.equal(findUsrCpn('u3', 'F3000').usedYn, 'N');
  assert.equal(db.ordList.length, 0);
});

test('견적은 상태를 바꾸지 않는다', () => {
  orderService.quote({ usrId: 'u3', items, cpns: ['F3000'] });
  assert.equal(findUsrCpn('u3', 'F3000').usedYn, 'N');
});
