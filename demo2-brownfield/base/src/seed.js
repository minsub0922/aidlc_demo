'use strict';

/** 데모/테스트용 기준 데이터. 기준일은 2026-12-07 로 고정한다. */
function seed() {
  const today = '2026-12-07';
  const usrList = [
    { usrId: 'u1', nm: '김베이직', grd: 'BASIC', wthdrwYn: 'N' },
    { usrId: 'u2', nm: '이실버', grd: 'SILVER', wthdrwYn: 'N' },
    { usrId: 'u3', nm: '박골드', grd: 'GOLD', wthdrwYn: 'N' },
    { usrId: 'u4', nm: '최브이아이피', grd: 'VIP', wthdrwYn: 'N' },
    { usrId: 'u5', nm: '탈퇴회원', grd: 'VIP', wthdrwYn: 'Y' },
  ];
  // 사용자마다 같은 구성의 쿠폰을 발급해 둔다. cpnCd 는 사용자 내에서만 유일.
  const tpl = [
    { cpnCd: 'F3000', typ: 'FIXED', val: 3000, minOrdAmt: 10000, exclYn: 'N', expDt: '2027-03-31' },
    { cpnCd: 'F5000', typ: 'FIXED', val: 5000, minOrdAmt: 10000, exclYn: 'N', expDt: '2027-03-31' },
    { cpnCd: 'P10', typ: 'PERCENT', val: 10, minOrdAmt: 0, exclYn: 'N', expDt: '2027-03-31' },
    { cpnCd: 'P15', typ: 'PERCENT', val: 15, minOrdAmt: 30000, exclYn: 'N', expDt: '2027-03-31' },
    { cpnCd: 'EX20', typ: 'PERCENT', val: 20, minOrdAmt: 0, exclYn: 'Y', expDt: '2027-03-31' },
    { cpnCd: 'OLD', typ: 'FIXED', val: 1000, minOrdAmt: 0, exclYn: 'N', expDt: '2026-11-30' },
    { cpnCd: 'SOON1', typ: 'FIXED', val: 2000, minOrdAmt: 0, exclYn: 'N', expDt: '2026-12-08' },
    { cpnCd: 'SOON3', typ: 'FIXED', val: 2000, minOrdAmt: 0, exclYn: 'N', expDt: '2026-12-10' },
    { cpnCd: 'SOON3U', typ: 'FIXED', val: 2000, minOrdAmt: 0, exclYn: 'N', expDt: '2026-12-10', usedYn: 'Y' },
  ];
  const cpnList = [];
  for (const u of usrList) {
    for (const t of tpl) {
      cpnList.push({ usedYn: 'N', usedOrdNo: null, ...t, usrId: u.usrId });
    }
  }
  return { today, usrList, cpnList };
}

module.exports = { seed };
