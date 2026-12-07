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
  [1인당 금액 계산]
  - 1인당 금액 = (금액 / 인원)을 10원 단위로
  - 자투리 = 금액 - (1인당 금액 * 인원)
  - 자투리는 10원씩 구성원이 돌아가면서 부담.

*/
export function splitAmount() {

}

/*
  [사람 별 낸 돈의 합계]

  결제 목록을 한바퀴 돌며 결제자 칸에 금액을 더함.
*/
export function calcPaid() {

}

/*
  [사람 별 부담해야 할 돈의 합계 계산]
    - 결제마다 splitAmount로 나눈 금액을 사람별로 더함
    - offset 관리
*/
export function calcOwed() {

}

/*
  [사람 별 잔액 계산]
    - 잔액 = 낸 돈 - 부담액
    - 양수면 돌려 받을 사람, 음수면 보낼 사람, 0이면 정산 필요 X
*/
export function calcBalance() {

}

/*
  [금액 배열에서, 0보다 큰 값 중 가장 큰 값의 위치 반환]
    - 같은 금액이 여러 개면 젤 앞에 것

*/
export function findMaxIndex() {

}

/*
  [모든 사람의 잔액을 0으로 만드는 목록 제작 로직] - 송금 횟수를 줄이는 방식(Greedy Algorithm 참고)
    1. 보낼 사람과 받을 사람을 나눈다.
    2. 보낼 금액과 받을 금액이 같은 사람은 1:1로 송금
    3. 남은 사람 중, "가장 많이 보낼 사람 -> 가장 많이 받을 사람"으로 둘 중 작은 금액을 보낸다. 모두 잔액이 0원이 될 때까지 반복한다.

    - 모든 정산은 10원 단위
*/
export function makeTransfers() {

}

/*
  [결과 검증 로직]
    - 부담액 합계가 총액과 같은지
    - 모든 송금 금액이 10원 단위인지
    - 송금을 모두 하면 모든 구성원의 잔액이 0원이 되는지
*/
export function verifyTransfers() {

}


/*
  [정산 로직 실행 Main 함수]
    총액 -> 낸 돈 -> 부담액 -> 잔액 -> 송금 목록 -> 검증 순서
*/
