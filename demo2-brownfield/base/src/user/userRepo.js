'use strict';
const { db } = require('../store');
const { BizError } = require('../errors');

function findUsr(usrId) {
  const u = db.usrList.find((x) => x.usrId === usrId);
  if (!u) throw new BizError('USR_NOT_FOUND', '회원을 찾을 수 없습니다', 404);
  return u;
}

/** 회원 등급. (getUserGrade 아님 - 2019년 네이밍 그대로) */
function getUsrGrd(usrId) {
  return findUsr(usrId).grd;
}

module.exports = { findUsr, getUsrGrd };
