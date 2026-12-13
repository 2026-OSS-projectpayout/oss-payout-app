import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { findRoom, getPayments } from "../components/ApiActions";
import SettlementResult from "../components/SettlementResult";
import logo from "../assets/logo.ico";

/*
  [정산 결과 페이지] (/rooms/:roomCode/result)
  - 코드로 방을 찾고, 방 id로 결제 내역을 불러와 SettlementResult에 Props로 넘김.
*/
const ResultPage = () => {
  const { roomCode } = useParams();
  const navigate = useNavigate();
  const [members, setMembers] = useState([]);
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let ignore = false;

    const load = async () => {
      try {
        const room = await findRoom(roomCode);
        if (room === null) {
          if (!ignore) setError("해당 코드의 방이 없습니다.");
          return;
        }

        //data 받아오기 (room.id로)
        let list = [];
        try {
          const paymentRes = await getPayments(room.id);
          list = paymentRes.data;
        } catch (err) {
          // 결제가 없을 때 MockAPI가 404를 줄 수 있어 빈 목록으로 처리
          if (!(err.response && err.response.status === 404)) {
            throw err;
          }
        }

        //member, payments 세팅
        if (!ignore) {
          setMembers(room.members);
          setPayments(list);
        }
      } catch (err) {
        if (!ignore) setError("정산 정보를 불러오지 못했습니다.");
      } finally {
        if (!ignore) setLoading(false);
      }
    };

    load();

    return () => {
      ignore = true;
    };
  }, [roomCode]);

  //로딩 / 에러 표시
  if (loading) {
    return (
      <div className="container app-page py-4">
        <p className="text-body-secondary">불러오는 중...</p>
      </div>
    );
  }
  if (error) {
    return (
      <div className="container app-page py-4">
        <p className="text-danger">{error}</p>
      </div>
    );
  }

  return (
    <div className="container app-page py-4">
      <div className="mb-4">
        <div className="d-flex align-items-center gap-2 fw-bold mb-3">
          <img src={logo} alt="Logo" className="app-logo-sm"></img>
          <strong>모임 정산 도우미</strong>
        </div>
        <div>
          <h3 className="fw-bold mb-0">정산 결과</h3>
          <p className="text-body-secondary mb-0">방 코드: {roomCode}</p>
        </div>
      </div>

      {payments.length === 0 ? (
        <div className="card mb-3">
          <div className="card-body p-4">
            <p className="text-body-secondary mb-0">결제 내역이 없습니다.</p>
          </div>
        </div>
      ) : (
        <SettlementResult members={members} payments={payments} />
      )}

      <div className="d-flex gap-2">
        <button
          type="button"
          className="btn btn-gray"
          onClick={() => navigate(`/rooms/${roomCode}`)}
        >
          내역 수정으로 돌아가기
        </button>
      </div>
    </div>
  );
};

export default ResultPage;
