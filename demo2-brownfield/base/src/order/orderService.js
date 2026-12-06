'use strict';
const { db, tx, getToday } = require('../store');
const { BizError } = require('../errors');
const { findUsr } = require('../user/userRepo');
const { findUsrCpn, markUsed } = require('../coupon/couponRepo');
const { calcDiscount } = require('../discount/engine');
const pg = require('./pg');

function calcSubtotal(items) {
  if (!Array.isArray(items) || items.length === 0) throw new BizError('ITEMS_EMPTY', '주문 상품이 없습니다');
  let sum = 0;
  for (const it of items) {
    if (!Number.isInteger(it.price) || !Number.isInteger(it.qty) || it.price < 0 || it.qty < 1) {
      throw new BizError('ITEM_INVALID', '상품 금액/수량 오류');
    }
    sum += it.price * it.qty;
  }
  return sum;
}

/** 할인 견적. 상태를 바꾸지 않는다. */
function quote(req) {
  const usr = findUsr(req.usrId);
  const subtotal = calcSubtotal(req.items);
  const cpnCds = [...new Set(req.cpns || [])];
  const cpns = cpnCds.map((cd) => findUsrCpn(usr.usrId, cd));
  const r = calcDiscount(usr, subtotal, cpns, getToday());
  return { usrId: usr.usrId, subtotal, dscList: r.dscList, dscAmt: r.dscAmt, totalAmt: r.totalAmt };
}

/**
 * 주문 생성. 쿠폰 사용 처리 -> 결제 승인 -> 주문 저장이 한 트랜잭션이다.
 * 결제가 거절되면 쿠폰 사용 처리까지 롤백된다.
 */
function placeOrder(req) {
  tx.begin();
  try {
    const q = quote(req);
    const ordNo = `O${String(++db.seq).padStart(6, '0')}`;
    for (const d of q.dscList) {
      if (d.typ !== 'GRADE') markUsed(q.usrId, d.cd, ordNo);
    }
    const pay = pg.approve(req.payMthd, q.totalAmt);
    const ord = { ordNo, ...q, items: req.items, pay, crtDt: getToday() };
    db.ordList.push(ord);
    tx.commit();
    return ord;
  } catch (e) {
    tx.rollback();
    throw e;
  }
}

module.exports = { quote, placeOrder, calcSubtotal };
