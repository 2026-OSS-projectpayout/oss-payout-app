import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { findRoom, getPayments } from "../components/ApiActions";
import SettlementResult from "../components/SettlementResult";
import logo from "../assets/logo.png";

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
  if (loading) return <p>불러오는 중...</p>;
  if (error) return <p>{error}</p>;

  return (
    <div className="container">
      <div>
        <img src={logo} alt="Logo" className="app-logo"></img>
        <strong>모임 정산 도우미</strong>
      </div>
      <div>
        <h3>정산 결과</h3>
        <p>방 코드: {roomCode}</p>
        {payments.length === 0 ? (
          <p>결제 내역이 없습니다.</p>
        ) : (
          <SettlementResult members={members} payments={payments} />
        )}
        <button type="button" onClick={() => navigate(`/rooms/${roomCode}`)}>
          내역 수정으로 돌아가기
        </button>
      </div>
    </div>
  );
};

export default ResultPage;
