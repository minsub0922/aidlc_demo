// Demo 2 인수 테스트 12건.
//  R1~R6: 기존 동작(회귀) — 기능을 추가해도 그대로여야 한다
//  N1~N6: 새 기능 — VIP 등급별 중복 할인 제한 + 만료 알림 (prompts/demo2/03-policy-answers.md)
import { expect } from '../../scripts/accept-lib.mjs';

const quote = (api, usrId, total, cpns) =>
  api('POST', '/orders/quote', { usrId, items: [{ sku: 'S1', price: total, qty: 1 }], cpns });
const code = (res) => res.json.error?.code || `HTTP ${res.status}`;

export default {
  name: 'Demo 2 · 주문/쿠폰 API 인수 테스트',
  async setup(api) {
    const r = await api('POST', '/_test/reset');
    expect(r.status === 200, '테스트 훅이 꺼져 있음 (DEMO_TEST_HOOKS=1 로 기동해야 함)');
    await api('POST', '/_test/clock', { today: '2026-12-07' });
  },
  cases: [
    {
      id: 'R1', policy: '기존 L1·L2', title: '정액 → 정률 → 등급 순서, 10원 절사 (요청 순서와 무관)',
      async run(api) {
        const r = await quote(api, 'u3', 25550, ['P10', 'F3000']);
        expect(r.status === 200, `견적 실패 (${code(r)})`);
        expect(r.json.totalAmt === 19900, `totalAmt=${r.json.totalAmt} (기대 19900)`);
      },
    },
    {
      id: 'R2', policy: '기존 L3', title: '단독 사용 쿠폰은 다른 쿠폰과 함께 쓸 수 없다',
      async run(api) {
        const r = await quote(api, 'u3', 30000, ['EX20', 'F3000']);
        expect(r.status === 422 && code(r) === 'EXCL_CPN', `응답 ${code(r)}`);
      },
    },
    {
      id: 'R3', policy: '기존 L4', title: '최소 주문금액 미달 쿠폰 거절',
      async run(api) {
        const r = await quote(api, 'u3', 9000, ['F3000']);
        expect(r.status === 422 && code(r) === 'MIN_ORD_AMT', `응답 ${code(r)}`);
      },
    },
    {
      id: 'R4', policy: '기존 L5', title: '총 할인은 주문금액의 50% 까지',
      async run(api) {
        const r = await quote(api, 'u3', 10000, ['F5000', 'P10']);
        expect(r.status === 200, `견적 실패 (${code(r)})`);
        expect(r.json.dscAmt === 5000, `dscAmt=${r.json.dscAmt} (기대 5000)`);
      },
    },
    {
      id: 'R5', policy: '기존 L6', title: '결제가 거절되면 쿠폰 사용 처리도 되돌린다',
      async run(api) {
        const o = await api('POST', '/orders', { usrId: 'u3', items: [{ sku: 'S1', price: 20000, qty: 1 }], cpns: ['F3000'], payMthd: 'FAIL_TEST' });
        expect(o.status === 402, `결제 거절 응답이 ${o.status}`);
        const c = await api('GET', '/users/u3/coupons');
        const f = c.json.cpns.find((x) => x.cpnCd === 'F3000');
        expect(f.usedYn === 'N', `결제 거절 뒤 쿠폰 usedYn=${f.usedYn}`);
      },
    },
    {
      id: 'R6', policy: '기존 L7', title: '만료·사용한 쿠폰 거절',
      async run(api) {
        const a = await quote(api, 'u3', 20000, ['OLD']);
        expect(code(a) === 'CPN_EXPIRED', `만료 쿠폰 응답 ${code(a)}`);
        const b = await quote(api, 'u3', 20000, ['SOON3U']);
        expect(code(b) === 'CPN_USED', `사용한 쿠폰 응답 ${code(b)}`);
      },
    },
    {
      id: 'N1', policy: '신규 N1', title: 'BASIC 등급은 쿠폰 1장까지',
      async run(api) {
        const r = await quote(api, 'u1', 30000, ['F3000', 'P10']);
        expect(r.status === 422 && code(r) === 'STACK_LIMIT_EXCEEDED', `응답 ${code(r)}`);
      },
    },
    {
      id: 'N2', policy: '신규 N1', title: 'GOLD 등급은 2장까지 (3장은 거절)',
      async run(api) {
        const ok = await quote(api, 'u3', 30000, ['F3000', 'P10']);
        expect(ok.status === 200, `2장 견적 실패 (${code(ok)})`);
        const no = await quote(api, 'u3', 30000, ['F3000', 'F5000', 'P10']);
        expect(code(no) === 'STACK_LIMIT_EXCEEDED', `3장 응답 ${code(no)}`);
      },
    },
    {
      id: 'N3', policy: '신규 N1', title: 'VIP 등급은 3장까지 (4장은 거절)',
      async run(api) {
        const ok = await quote(api, 'u4', 30000, ['F3000', 'F5000', 'P10']);
        expect(ok.status === 200, `3장 견적 실패 (${code(ok)})`);
        const no = await quote(api, 'u4', 30000, ['F3000', 'F5000', 'P10', 'P15']);
        expect(code(no) === 'STACK_LIMIT_EXCEEDED', `4장 응답 ${code(no)}`);
      },
    },
    {
      id: 'N4', policy: '신규 N3', title: '만료 D-3, D-1 인 미사용 쿠폰을 알린다',
      async run(api) {
        const j = await api('POST', '/jobs/coupon-expiry/run', {});
        expect(j.status === 200, `배치 실행 실패 (${code(j)})`);
        const n = await api('GET', '/users/u4/notifications');
        const got = (n.json.ntfs || []).map((x) => x.cpnCd).sort().join(',');
        expect(got === 'SOON1,SOON3', `u4 알림 대상 = [${got}] (기대 SOON1,SOON3)`);
      },
    },
    {
      id: 'N5', policy: '신규 N3', title: '배치를 다시 돌려도 알림이 중복되지 않는다',
      async run(api) {
        await api('POST', '/jobs/coupon-expiry/run', {});
        await api('POST', '/jobs/coupon-expiry/run', {});
        const n = await api('GET', '/users/u4/notifications');
        expect((n.json.ntfs || []).length === 2, `u4 알림 ${(n.json.ntfs || []).length}건 (기대 2건)`);
      },
    },
    {
      id: 'N6', policy: '신규 N3', title: '탈퇴 회원에게는 알리지 않는다',
      async run(api) {
        await api('POST', '/jobs/coupon-expiry/run', {});
        const n = await api('GET', '/users/u5/notifications');
        expect((n.json.ntfs || []).length === 0, `탈퇴 회원 알림 ${(n.json.ntfs || []).length}건`);
      },
    },
  ],
};
