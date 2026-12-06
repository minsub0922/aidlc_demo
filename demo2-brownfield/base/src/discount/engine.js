'use strict';
const { BizError } = require('../errors');
const { CAP_RATE, GRD_RATE, TYP_ORDER, floorUnit } = require('./rules');

/** 쿠폰 1장의 사용 가능 여부 검증. */
function assertUsable(cpn, subtotal, today) {
  if (cpn.usedYn === 'Y') throw new BizError('CPN_USED', `이미 사용한 쿠폰: ${cpn.cpnCd}`);
  if (cpn.expDt < today) throw new BizError('CPN_EXPIRED', `만료된 쿠폰: ${cpn.cpnCd}`);
  if (subtotal < cpn.minOrdAmt) {
    throw new BizError('MIN_ORD_AMT', `최소 주문금액 미달: ${cpn.cpnCd}`, 422, { minOrdAmt: cpn.minOrdAmt });
  }
}

/**
 * 할인 계산.
 *  1) 쿠폰별 사용 가능 검증
 *  2) 단독 사용(exclYn=Y) 쿠폰은 다른 쿠폰과 함께 쓸 수 없다
 *  3) 적용 순서: 정액(FIXED) -> 정률(PERCENT, 남은 금액 기준) -> 등급 기본 할인
 *  4) 각 할인액 10원 단위 절사
 *  5) 총 할인 상한 = 주문금액의 50% (넘으면 마지막에 적용된 것부터 깎는다)
 */
function calcDiscount(usr, subtotal, cpns, today) {
  for (const c of cpns) assertUsable(c, subtotal, today);

  if (cpns.length > 1 && cpns.some((c) => c.exclYn === 'Y')) {
    throw new BizError('EXCL_CPN', '단독 사용 쿠폰은 다른 쿠폰과 함께 쓸 수 없습니다');
  }

  const sorted = [...cpns].sort((a, b) => TYP_ORDER[a.typ] - TYP_ORDER[b.typ] || b.val - a.val);
  const dscList = [];
  let remain = subtotal;

  for (const c of sorted) {
    const raw = c.typ === 'FIXED' ? c.val : (remain * c.val) / 100;
    const amt = Math.min(floorUnit(raw), remain);
    dscList.push({ cd: c.cpnCd, typ: c.typ, amt });
    remain -= amt;
  }

  const grdRate = GRD_RATE[usr.grd] || 0;
  if (grdRate > 0) {
    const amt = floorUnit((remain * grdRate) / 100);
    dscList.push({ cd: `GRD_${usr.grd}`, typ: 'GRADE', amt });
    remain -= amt;
  }

  const cap = floorUnit(subtotal * CAP_RATE);
  let dscAmt = dscList.reduce((s, d) => s + d.amt, 0);
  for (let i = dscList.length - 1; i >= 0 && dscAmt > cap; i--) {
    const cut = Math.min(dscList[i].amt, dscAmt - cap);
    dscList[i].amt -= cut;
    dscAmt -= cut;
  }

  return { dscList: dscList.filter((d) => d.amt > 0), dscAmt, totalAmt: subtotal - dscAmt };
}

module.exports = { calcDiscount, assertUsable };
