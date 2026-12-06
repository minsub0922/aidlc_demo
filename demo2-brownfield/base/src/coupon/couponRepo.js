'use strict';
const { db, tx } = require('../store');
const { BizError } = require('../errors');

function listUsrCpn(usrId) {
  return db.cpnList.filter((c) => c.usrId === usrId);
}

function findUsrCpn(usrId, cpnCd) {
  const c = db.cpnList.find((x) => x.usrId === usrId && x.cpnCd === cpnCd);
  if (!c) throw new BizError('CPN_NOT_FOUND', `쿠폰 없음: ${cpnCd}`, 404);
  return c;
}

/**
 * 쿠폰 사용 처리. 반드시 주문 트랜잭션 안에서만 호출한다.
 * (트랜잭션 밖에서 호출하면 결제 실패 시 쿠폰만 사용 처리된 채 남는다 - 2021-03 장애 원인)
 */
function markUsed(usrId, cpnCd, ordNo) {
  if (!tx.active()) throw new Error('markUsed must run inside order tx');
  const c = findUsrCpn(usrId, cpnCd);
  c.usedYn = 'Y';
  c.usedOrdNo = ordNo;
}

module.exports = { listUsrCpn, findUsrCpn, markUsed };
