'use strict';

/** 할인 규칙 상수. 정산팀 합의 사항이라 값/순서를 바꾸려면 정산 배치도 같이 바꿔야 한다. */
const ROUND_UNIT = 10; // 할인액은 10원 단위 절사
const CAP_RATE = 0.5; // 총 할인은 주문금액의 50% 를 넘지 못한다
const GRD_RATE = { BASIC: 0, SILVER: 1, GOLD: 2, VIP: 3 }; // 등급 기본 할인(%) - 항상 마지막에 적용
const TYP_ORDER = { FIXED: 1, PERCENT: 2 }; // 정액 먼저, 정률은 정액 차감 후 금액 기준

function floorUnit(amt) {
  return Math.floor(amt / ROUND_UNIT) * ROUND_UNIT;
}

module.exports = { ROUND_UNIT, CAP_RATE, GRD_RATE, TYP_ORDER, floorUnit };
