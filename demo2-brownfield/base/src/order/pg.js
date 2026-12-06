'use strict';
const { BizError } = require('../errors');

/** 결제 대행(PG) 스텁. payMthd 가 FAIL_TEST 면 승인 거절을 흉내 낸다. */
function approve(payMthd, amt) {
  if (payMthd === 'FAIL_TEST') throw new BizError('PAY_DECLINED', '결제 승인 거절', 402);
  return { apprNo: `A${amt}`, payMthd: payMthd || 'CARD' };
}

module.exports = { approve };
