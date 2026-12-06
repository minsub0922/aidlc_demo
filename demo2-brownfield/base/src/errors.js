'use strict';

/** 업무 오류. code 는 클라이언트(앱/정산 배치)가 분기에 쓰므로 바꾸면 안 된다. */
class BizError extends Error {
  constructor(code, msg, http, extra) {
    super(msg);
    this.code = code;
    this.http = http || 422;
    this.extra = extra || {};
  }
}

module.exports = { BizError };
