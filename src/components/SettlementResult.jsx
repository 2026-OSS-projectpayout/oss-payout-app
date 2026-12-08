import React, { useState } from "react";
import { settle } from "../utils/settle";

/*
    [정산 결과 화면]
    - members, payments를 Props로 받음
    - 결과는 State로 저장 X. 바뀔 때마다 계산
*/

const SettlementResult = ({ members, payments }) => {
  //구성원 X, 결과 X 시 계산 말고 문구만

  //복사하는 메시지
  const [copyMessage, setCopyMessage] = useState("");

  if (members.length === 0 || payments.length === 0) {
    return (
      <div>
        <h2>정산 결과</h2>
        <p>결제 내역이 아직 등록되지 않았습니다.</p>
      </div>
    );
  }
  //로직 계산
  const result = settle(members, payments);

  const won = (num) => num.toLocateString() + "원";

  /*
    결과를 공유할 텍스트 만들기

    *목표 텍스트*
    [정산 결과]
    총 비용: ~ 원

    [송금 목록]
    김가상 → 이가상 : ~원.
    ..
    ..

  */
  const makeCopyText = () => {
    const text = [];
    text.push("[정산 결과]");
    text.push("총 비용: " + won(result.total));
    text.push("");
    text.push("[송금 목록]");
    if (result.transfers.length === 0) {
      text.push("송금 필요 없음");
    }
    for (let i = 0; i < result.transfers.length; i++) {
      const t = result.transfers[i];
      text.push(t.from + " → " + t.to + " " + won(t.amount));
    }
    text.push("\n");
    return text;
  };

  //결과 복사 버튼
  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(makeCopyText());
      setCopyMessage("결과를 복사했습니다.");
    } catch (error) {
      setCopyMessage("복사하지 못했습니다. 다시 시도해 주세요.");
    }
  };

  return (
    <div>
      <h2>정산 결과</h2>
      <p>
        총 비용: <p>{won(result.total)}</p>
      </p>
      <p>결제 {payments.length} 건</p>

      <h3>인원 별 잔액</h3>
      <table>
        <thead>
          <tr>
            <th>이름</th>
            <th>결제 금액</th>
            <th>부담액</th>
            <th>잔액</th>
          </tr>
        </thead>
        <tbody>{/* result.paid, owed, balances */}</tbody>
      </table>

      <h3>송금 목록 (송금 {result.transfers.length}회)</h3>
      {result.transfers.length === 0 ? (
        <p>송금 필요가 없습니다.</p>
      ) : (
        <ul>{/* 송금 내역 */}</ul>
      )}
      <button onClick={handleCopy}>결과 복사</button>
      {/* copyMessage가 있을 시 출력. */}
      {copyMessage && <p>{copyMessage}</p>}
    </div>
  );
};

export default SettlementResult;
