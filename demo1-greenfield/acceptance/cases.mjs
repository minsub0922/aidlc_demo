// Demo 1 인수 테스트 14건. 정책 번호(P1~P13)는 prompts/demo1/03-policy-answers.md 와 같다.
// 거절은 "4xx 인지"만 본다 (오류 코드 이름은 구현마다 다를 수 있다).
import { expect, is4xx } from '../../scripts/accept-lib.mjs';

const T0 = '2026-12-07T09:00:00+09:00';
const at = (date, time = '09:00:00') => `${date}T${time}+09:00`;

async function reserve(api, userId, equipmentId, from, to) {
  return api('POST', '/api/reservations', { equipmentId, userId, from, to, purpose: 'acceptance' });
}
async function mustReserve(api, ...args) {
  const r = await reserve(api, ...args);
  expect(r.status === 201, `예약 생성이 201 이 아님 (${r.status} ${r.json.error?.code || ''})`);
  return r.json;
}
async function must(api, method, path, body, what) {
  const r = await api(method, path, body);
  expect(r.status === 200, `${what} 가 200 이 아님 (${r.status} ${r.json.error?.code || ''})`);
  return r.json;
}
/** u-kim 이 eq-1 을 12-07 ~ 12-08 로 빌려 대여 중인 상태를 만든다. */
async function kimInUse(api) {
  const r = await mustReserve(api, 'u-kim', 'eq-1', '2026-12-07', '2026-12-08');
  await must(api, 'POST', `/api/reservations/${r.id}/approve`, { approverId: 'u-lee' }, '팀장 승인');
  await must(api, 'POST', `/api/reservations/${r.id}/checkout`, { userId: 'u-kim' }, '수령');
  return r.id;
}
async function moveTo(api, iso, ticks = 1) {
  await api('POST', '/api/_test/clock', { now: iso });
  for (let i = 0; i < ticks; i++) await api('POST', '/api/_jobs/tick');
}

export default {
  name: 'Demo 1 · 장비 대여 인수 테스트',
  async setup(api) {
    const r = await api('POST', '/api/_test/reset');
    expect(r.status === 200, '테스트 훅이 꺼져 있음 (DEMO_TEST_HOOKS=1 로 기동해야 함)');
    await api('POST', '/api/_test/clock', { now: T0 });
  },
  cases: [
    {
      id: 'A1', policy: 'P1', title: '예약은 승인 대기 상태로 시작한다',
      async run(api) {
        const r = await mustReserve(api, 'u-kim', 'eq-1', '2026-12-08', '2026-12-09');
        expect(r.status === 'PENDING_APPROVAL', `status=${r.status}`);
      },
    },
    {
      id: 'A2', policy: 'P1', title: '승인 전에는 장비를 수령할 수 없다',
      async run(api) {
        const r = await mustReserve(api, 'u-kim', 'eq-1', '2026-12-07', '2026-12-08');
        const c = await api('POST', `/api/reservations/${r.id}/checkout`, { userId: 'u-kim' });
        expect(is4xx(c), `승인 전 수령이 ${c.status} 로 통과됨`);
      },
    },
    {
      id: 'A3', policy: 'P2', title: '신청자 소속 부서의 팀장만 승인할 수 있다',
      async run(api) {
        const r = await mustReserve(api, 'u-kim', 'eq-1', '2026-12-08', '2026-12-09');
        const member = await api('POST', `/api/reservations/${r.id}/approve`, { approverId: 'u-park' });
        expect(is4xx(member), `일반 사원 승인이 ${member.status} 로 통과됨`);
        const other = await api('POST', `/api/reservations/${r.id}/approve`, { approverId: 'u-choi' });
        expect(is4xx(other), `다른 부서 팀장 승인이 ${other.status} 로 통과됨`);
        const own = await api('POST', `/api/reservations/${r.id}/approve`, { approverId: 'u-lee' });
        expect(own.status === 200 && own.json.status === 'APPROVED', `소속 팀장 승인 실패 (${own.status})`);
      },
    },
    {
      id: 'A4', policy: 'P2', title: '본인이 신청한 건은 본인이 승인할 수 없다',
      async run(api) {
        const r = await mustReserve(api, 'u-lee', 'eq-4', '2026-12-08', '2026-12-09');
        const self = await api('POST', `/api/reservations/${r.id}/approve`, { approverId: 'u-lee' });
        expect(is4xx(self), `셀프 승인이 ${self.status} 로 통과됨`);
        const admin = await api('POST', `/api/reservations/${r.id}/approve`, { approverId: 'u-admin' });
        expect(admin.status === 200, `관리자 승인 실패 (${admin.status})`);
      },
    },
    {
      id: 'A5', policy: 'P3', title: '승인 대기 건과도 기간이 겹치면 거절, 다음 날 시작은 허용',
      async run(api) {
        await mustReserve(api, 'u-kim', 'eq-1', '2026-12-08', '2026-12-10');
        const clash = await reserve(api, 'u-park', 'eq-1', '2026-12-10', '2026-12-12');
        expect(is4xx(clash), `겹치는 예약이 ${clash.status} 로 통과됨`);
        const next = await reserve(api, 'u-park', 'eq-1', '2026-12-11', '2026-12-12');
        expect(next.status === 201, `바로 다음 날 시작 예약이 거절됨 (${next.status})`);
      },
    },
    {
      id: 'A6', policy: 'P4', title: '대여 기간은 최대 14일',
      async run(api) {
        const long = await reserve(api, 'u-kim', 'eq-1', '2026-12-08', '2026-12-22');
        expect(is4xx(long), `15일 예약이 ${long.status} 로 통과됨`);
        const ok = await reserve(api, 'u-kim', 'eq-1', '2026-12-08', '2026-12-21');
        expect(ok.status === 201, `14일 예약이 거절됨 (${ok.status})`);
      },
    },
    {
      id: 'A7', policy: 'P5', title: '과거 날짜·뒤집힌 기간은 거절',
      async run(api) {
        const past = await reserve(api, 'u-kim', 'eq-1', '2026-12-06', '2026-12-08');
        expect(is4xx(past), `과거 시작일이 ${past.status} 로 통과됨`);
        const flip = await reserve(api, 'u-kim', 'eq-1', '2026-12-10', '2026-12-09');
        expect(is4xx(flip), `뒤집힌 기간이 ${flip.status} 로 통과됨`);
      },
    },
    {
      id: 'A8', policy: 'P6', title: '한 사람이 동시에 가질 수 있는 예약은 3건',
      async run(api) {
        for (const eq of ['eq-1', 'eq-2', 'eq-4']) await mustReserve(api, 'u-kim', eq, '2026-12-08', '2026-12-09');
        const fourth = await reserve(api, 'u-kim', 'eq-5', '2026-12-08', '2026-12-09');
        expect(is4xx(fourth), `4번째 예약이 ${fourth.status} 로 통과됨`);
      },
    },
    {
      id: 'A9', policy: 'P7', title: '연체 중인 사용자는 새로 예약할 수 없다',
      async run(api) {
        await kimInUse(api);
        await moveTo(api, at('2026-12-09'));
        const again = await reserve(api, 'u-kim', 'eq-2', '2026-12-10', '2026-12-11');
        expect(is4xx(again), `연체자의 새 예약이 ${again.status} 로 통과됨`);
      },
    },
    {
      id: 'A10', policy: 'P8', title: '연체 알림은 대여자에게 한 번만 간다 (배치를 두 번 돌려도)',
      async run(api) {
        const id = await kimInUse(api);
        await moveTo(api, at('2026-12-09'), 2);
        const n = await api('GET', '/api/notifications?userId=u-kim');
        const list = (n.json.notifications || []).filter((x) => x.type === 'OVERDUE' && x.reservationId === id);
        expect(list.length === 1, `대여자 연체 알림 ${list.length}건`);
      },
    },
    {
      id: 'A11', policy: 'P8', title: '연체 3일차에는 팀장에게도 알린다',
      async run(api) {
        const id = await kimInUse(api);
        await moveTo(api, at('2026-12-11'), 2);
        const n = await api('GET', '/api/notifications?userId=u-lee');
        const list = (n.json.notifications || []).filter((x) => x.type === 'OVERDUE' && x.reservationId === id);
        expect(list.length === 1, `팀장 연체 알림 ${list.length}건`);
      },
    },
    {
      id: 'A12', policy: 'P10', title: '48시간 안에 승인되지 않으면 만료되고 장비가 풀린다',
      async run(api) {
        const r = await mustReserve(api, 'u-kim', 'eq-1', '2026-12-10', '2026-12-11');
        await moveTo(api, at('2026-12-09', '09:01:00'));
        const cur = await api('GET', `/api/reservations/${r.id}`);
        expect(cur.json.status === 'EXPIRED', `48시간 뒤 status=${cur.json.status}`);
        const other = await reserve(api, 'u-park', 'eq-1', '2026-12-10', '2026-12-11');
        expect(other.status === 201, `만료 뒤 같은 기간 예약이 거절됨 (${other.status})`);
      },
    },
    {
      id: 'A13', policy: 'P12', title: '반납 처리는 대여자 본인 또는 관리자만',
      async run(api) {
        const id = await kimInUse(api);
        const other = await api('POST', `/api/reservations/${id}/return`, { userId: 'u-park' });
        expect(is4xx(other), `다른 사원의 반납 처리가 ${other.status} 로 통과됨`);
        const admin = await api('POST', `/api/reservations/${id}/return`, { userId: 'u-admin' });
        expect(admin.status === 200 && admin.json.status === 'RETURNED', `관리자 반납 처리 실패 (${admin.status})`);
      },
    },
    {
      id: 'A14', policy: 'P11', title: '부서별 현황은 장비 소유 부서 기준, 공용 장비는 따로 집계',
      async run(api) {
        await kimInUse(api);
        await moveTo(api, at('2026-12-09'));
        await mustReserve(api, 'u-park', 'eq-2', '2026-12-10', '2026-12-11');
        const want = {
          dev1: { total: 2, inUse: 1, overdue: 1, pendingApprovals: 0 },
          common: { total: 2, inUse: 0, overdue: 0, pendingApprovals: 1 },
          design: { total: 1, inUse: 0, overdue: 0, pendingApprovals: 0 },
        };
        for (const [dept, w] of Object.entries(want)) {
          const d = (await api('GET', `/api/dashboard?dept=${dept}`)).json;
          for (const k of Object.keys(w)) expect(d[k] === w[k], `${dept}.${k} = ${d[k]} (기대 ${w[k]})`);
        }
      },
    },
  ],
};
