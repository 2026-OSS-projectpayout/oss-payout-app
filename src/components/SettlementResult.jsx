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
      <div className="card mb-3">
        <div className="card-body p-4">
          <p className="text-body-secondary mb-0">
            결제 내역이 아직 등록되지 않았습니다.
          </p>
        </div>
      </div>
    );
  }
  //로직 계산
  const result = settle(members, payments);

  const won = (num) => num.toLocaleString() + "원";

  /*
    결과를 공유할 텍스트 만들기

    *목표 텍스트*
    [정산 결과]
    총 비용: ~ 원

    [송금 목록]
    김가상 → 이가상 , ~원.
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
      text.push(t.from + " → " + t.to + " , " + won(t.amount));
    }
    return text.join("\n");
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

  /*
    잔액 표를 위한 텍스트 함수
  */
  const balanceText = (balance) => {
    if (balance > 0) {
      return "+" + won(balance) + " (받을 돈)";
    }
    if (balance < 0) {
      return won(balance) + " (보낼 돈)";
    }
    return "0원 (정산 완료)";
  };

    /* 사람별 잔액 표 tbody 부문 텍스트
         - 멤버의 이름, 낸 돈, 부담액, 잔액
    */
  const balanceList = () => {
    return members.map((name) => (
      <tr key = {name}>
        <td>{name}</td>
        <td className="text-end">{won(result.paid[name])}</td>
        <td className="text-end">{won(result.owed[name])}</td>
        <td className="text-end">{balanceText(result.balances[name])}</td>
      </tr>
    ));
  };

  //송금 목록 문구 출력
  const transfersList = () => {
    if (result.transfers.length === 0) {
      return <p className="text-body-secondary mb-0">송금할 필요가 없습니다.</p>;
    }

    return (
      <ul className="list-group list-group-flush">
        {result.transfers.map((t, index) => (
          <li
            key={index}
            className="list-group-item d-flex justify-content-between px-0"
          >
            <span>
              {t.from} → {t.to}
            </span>
            <strong>{won(t.amount)}</strong>
          </li>
        ))}
      </ul>
    );
  };

  return (
    <div>
      {/* 요약: 총액 · 결제 건수 */}
      <div className="card mb-3">
        <div className="card-body p-4">
          <div className="row g-3">
            <div className="col-6">
              <p className="text-body-secondary small mb-0">총액</p>
              <p className="fs-3 fw-bold mb-0">{won(result.total)}</p>
            </div>
            <div className="col-6">
              <p className="text-body-secondary small mb-0">결제 건수</p>
              <p className="fs-3 fw-bold mb-0">{payments.length}건</p>
            </div>
          </div>
        </div>
      </div>

      {/* 송금 목록 */}
      <div className="card mb-3">
        <div className="card-body p-4">
          <h2 className="card-title fs-5 fw-bold">
            송금 목록 {result.transfers.length}건
          </h2>
          {transfersList()}
        </div>
      </div>

      {/* 인원별 잔액 */}
      <div className="card mb-3">
        <div className="card-body p-4">
          <h2 className="card-title fs-5 fw-bold">인원별 잔액</h2>
          <div className="table-responsive">
            <table className="table align-middle mb-0">
              <thead>
                <tr>
                  <th>이름</th>
                  <th className="text-end">결제 금액</th>
                  <th className="text-end">부담액</th>
                  <th className="text-end">잔액</th>
                </tr>
              </thead>
              <tbody>{balanceList()}</tbody>
            </table>
          </div>
        </div>
      </div>

      <div className="mb-3">
        <button type="button" className="btn btn-green w-100" onClick={handleCopy}>
          결과 복사
        </button>
        {/* copyMessage가 있을 시 출력. */}
        {copyMessage && (
          <p className="text-body-secondary small mt-2 mb-0">{copyMessage}</p>
        )}
      </div>
    </div>
  );
};

export default SettlementResult;
