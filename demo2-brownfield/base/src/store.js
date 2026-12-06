'use strict';

/**
 * 인메모리 저장소 + 단순 트랜잭션.
 * begin() 시점 스냅샷을 떠 두고 rollback() 에서 통째로 되돌린다.
 * (운영에서는 Oracle 이지만 데모용으로 동일한 인터페이스만 남겼다.)
 */
const { seed } = require('./seed');

const db = { usrList: [], cpnList: [], ordList: [], seq: 0, today: null };
let snap = null;

function reset() {
  const s = seed();
  db.usrList = s.usrList;
  db.cpnList = s.cpnList;
  db.ordList = [];
  db.seq = 0;
  db.today = s.today;
  snap = null;
}

const tx = {
  begin() {
    if (snap) throw new Error('nested tx not supported');
    snap = JSON.stringify({ cpnList: db.cpnList, ordList: db.ordList, seq: db.seq });
  },
  commit() {
    snap = null;
  },
  rollback() {
    if (!snap) return;
    const s = JSON.parse(snap);
    db.cpnList = s.cpnList;
    db.ordList = s.ordList;
    db.seq = s.seq;
    snap = null;
  },
  active() {
    return snap !== null;
  },
};

/** 기준일 (YYYY-MM-DD). 테스트 훅으로만 바꾼다. */
function getToday() {
  return db.today || new Date().toISOString().slice(0, 10);
}
function setToday(d) {
  db.today = d;
}

reset();

module.exports = { db, tx, reset, getToday, setToday };
