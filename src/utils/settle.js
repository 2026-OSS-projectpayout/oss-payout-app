//정산 계산 로직
/*
  Data Structure
    members  : ex) ["GH", "HS", "MS"]   (배열 순서 = 나머지 10원 배분 순서)
    payment  : { id, title, payer, amount, excluded: [] }
*/

//제외 인원 뺀 참여자목록 (순서 유지)
export function getParticipants(members, excluded) {
  return members.filter((name) => !excluded.includes(name));
}

/*
  숫자에 천 단위 쉼표와 "원"을 붙여 화면에 보여줄 문자열로 바꾼다.
*/
export function formatWon(n) {
  return n.toLocaleString("ko-KR") + "원";
}
/*
  [1인당 금액 계산]
  - 1인당 금액 = (금액 / 인원)을 10원 단위로
  - 자투리 = 금액 - (1인당 금액 * 인원)
  - 자투리는 10원씩 구성원이 돌아가면서 부담.

*/
export function splitAmount(amount, participants, payer, offset) {
  const count = participants.length;
  const share = Math.floor(amount / count / 10) * 10; // 인당 부담금액(일의 자리 절사)
  const left = amount - share * count;
  const tenCount = Math.floor(left / 10); // 10원 묶음 개수
  const oneCount = left % 10; // 1원 묶음 개수

  //구성원 기본 부담금액 할당
  const shares = {};
  for (let i = 0; i < count; i++) {
    shares[participants[i]] = share;
  }

  //자투리 할당
  for (let i = 0; i < tenCount; i++) {
    const name = participants[(offset + i) % count];
    shares[name] = shares[name] + 10;
  }

  //끝자리 1~9₩은 결제자가 부담
  if (shares[payer] === undefined) {
    shares[payer] = 0;
  }
  shares[payer] = shares[payer] + oneCount;

  return shares;
}

/*
  [사람 별 낸 돈의 합계]

  결제 목록을 한바퀴 돌며 결제자 칸에 금액을 더함.
  사람 별로 낸 돈의 합계를 구함.
  - members = 구성원 배열
  - payments = 결제 배열
*/
export function calcPaid(members, payments) {
  const paid = {};
  for (let i = 0; i < members.length; i++) {
    paid[members[i]] = 0;
  }

  for (let i = 0; i < payments.length; i++) {
    const pay = payments[i];
    paid[pay.payer] = paid[pay.payer] + pay.amount;
  }

  return paid;
}

/*
  [사람 별 부담해야 할 돈의 합계 계산]
    - 결제마다 splitAmount로 나눈 금액을 사람별로 더함
    - offset 관리
*/
export function calcOwed(members, payments) {
  const owed = {};
  for (let i = 0; i < members.length; i++) {
    owed[members[i]] = 0;
  }
  for (let i = 0; i < payments.length; i++) {
    const p = payments[i];
    const participants = getParticipants(members, p.excluded);
    const shares = splitAmount(p.amount, participants, p.payer, i);
    for (const name in shares) {
      owed[name] += shares[name];
    }
  }
  return owed;
}

/*
  [사람 별 잔액 계산]
    - 잔액 = 낸 돈 - 부담액
    - 양수면 돌려 받을 사람, 음수면 보낼 사람, 0이면 정산 필요 X

    - paid = {이름: 낸 돈}
    - owed = {이름: 부담액}
    - members = 구성원 배열
*/
export function calcBalances(paid, owed, members) {
  const balances = {};
  for (let i = 0; i < members.length; i++) {
    const name = members[i];
    balances[name] = paid[name] - owed[name];
  }
  return balances;
}

/*
  [금액 배열에서, 0보다 큰 값 중 가장 큰 값의 위치 반환]
    - 같은 금액이 여러 개면 젤 앞에 것

    - amounts = 금액 배열
*/
export function findMaxIndex(amounts) {
  let max = -1;
  for (let i = 0; i < amounts.length; i++) {
    if (amounts[i] > 0) {
      if (max === -1 || amounts[i] > amounts[max]) {
        max = i;
      }
    }
  }
  return max;
}

/*
  [모든 사람의 잔액을 0으로 만드는 목록 제작 로직] - 송금 횟수를 줄이는 방식(Greedy Algorithm 참고)
    1. 보낼 사람과 받을 사람을 나눈다.
    2. 보낼 금액과 받을 금액이 같은 사람은 1:1로 송금
    3. 남은 사람 중, "가장 많이 보낼 사람 -> 가장 많이 받을 사람"으로 둘 중 작은 금액을 보낸다. 모두 잔액이 0원이 될 때까지 반복한다.

    - 모든 정산은 10원 단위
*/
export function makeTransfers(balances, members) {
  const senderNames = [];
  const senderAmounts = [];
  const receiverNames = [];
  const receiverAmounts = [];

  // 1. 받을 사람 / 보낼 사람 구분
  for (let i = 0; i < members.length; i++) {
    const name = members[i];

    if (balances[name] < 0) {
      senderNames.push(name);
      senderAmounts.push(-balances[name]); //보낼 금액은 양수
    } else if (balances[name] > 0) {
      receiverNames.push(name);
      receiverAmounts.push(balances[name]);
    }
  }

  const transfers = [];

  // 2. 같은 사람끼리 1:1 송금

  for (let i = 0; i < senderNames.length; i++) {
    for (let j = 0; j < receiverNames.length; j++) {
      if (senderAmounts[i] > 0 && senderAmounts[i] === receiverAmounts[j]) {
        transfers.push({
          from: senderNames[i],
          to: receiverNames[j],
          amount: senderAmounts[i],
        });
        senderAmounts[i] = 0;
        receiverAmounts[j] = 0;
      }
    }
  }

  // 3. 가장 많이 보낼 사람 -> 가장 많이 받을 사람

  while (true) {
    const s = findMaxIndex(senderAmounts);
    const r = findMaxIndex(receiverAmounts);

    if (s === -1 || r === -1) {
      break; // 더 이상의 받을 사람이나 보낼 사람이 없으면 끝
    }
    const money = Math.min(senderAmounts[s], receiverAmounts[r]);

    transfers.push({
      from: senderNames[s],
      to: receiverNames[r],
      amount: money,
    });

    senderAmounts[s] -= money;
    receiverAmounts[r] -= money;
  }
  return transfers;
}

/*
  [결과 검증 로직]
    - 부담액 합계가 총액과 같은지
    - 모든 송금 금액이 10원 단위인지
    - 송금을 모두 하면 모든 구성원의 잔액이 0원이 되는지

    - balances = {이름: 잔액}
    - transfers = [{from: ~ , to: ~ , amount: ~}]
    - owed = {이름: 부담액}
    - total = 총액
*/
export function verifyTransfers(balances, transfers, owed, total) {
  // 1. 부담액 합계 = 총액
  let owedSum = 0;
  for (const name in owed) {
    owedSum += owed[name];
  }

  if (owedSum !== total) {
    return {
      ok: false,
      messege: "검증 오류: 부담액 합계가 총액과 다릅니다",
    };
  }

  // 3. 송금을 반영한 뒤, 잔액이 모두 0인지
  const left = { ...balances };
  for (let i = 0; i < transfers.length; i++) {
    const t = transfers[i];
    left[t.from] += t.amount; // 보낸 사람은 부담액이 줄어듦.
    left[t.to] -= t.amount; // 받을 사람은 받을 돈이 줄어듦.
  }
  for (const name in left) {
    if (left[name] !== 0) {
      return {
        ok: false,
        messege:
          "검증 오류: " +
          name +
          "의 잔액이 " +
          formatWon(left[name]) +
          " 남았습니다.",
      };
    }
  }
  return {
    ok: true,
    message: "검증 완료: 모든 잔액 0원",
  };
}

/*
  [정산 로직 실행 Main 함수]
    총액 -> 낸 돈 -> 부담액 -> 잔액 -> 송금 목록 -> 검증 순서
*/

export function settle(members, payments) {
  let total = 0;
  for (const p of payments) {
    total += p.amount;
  }
  const paid = calcPaid(members, payments);
  const owed = calcOwed(members,payments);
  const balances = calcBalances(paid, owed, members);
  const transfers = makeTransfers(balances, members);
  const check = verifyTransfers(balances, transfers, owed, total);

  return {
    members,
    payments,
    total,
    paid,
    owed,
    balances,
    transfers,
    verified: check.ok,
    message: check.message,
  };
}
