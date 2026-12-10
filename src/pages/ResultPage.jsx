import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getRoom, getPayments } from "../components/ApiActions";
import SettlementResult from "../components/SettlementResult";

const ResultPage = () => {
  const { roomId } = useParams();
  const navigate = useNavigate();
  const [members, setMembers] = useState([]);
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    /*
        정산 내역 불러오기 로딩 구현
        useState로 Loading, async
    */
    let flag = false;
    const load = async () => {
      try {
        const roomRes = await getRoom(roomId);
        const paymentRes = await getPayments(roomId);
        if (!flag) {
          setMembers(roomRes.data.members);
          setPayments(paymentRes.data);
        }
      } catch (err) {
        if (!flag) setError("정산 정보를 불러오지 못했습니다.");
      } finally {
        if (!flag) setLoading(false);
      }
    };

    load();

    return () => {
      flag = true;
    };
  }, [roomId]);

  if (loading) return <p>불러오는 중...</p>;
  if (error) return <p>{error}</p>;
  if (payments.length === 0) return <p>결제 내역이 없습니다.</p>;


  //결과 창. SettlementResult.jsx와 연결.
  return (
    <div className="container">
      <h1>정산 결과</h1>
      <SettlementResult members={members} payments={payments} />
      <button type="button" onClick={() => navigate(`/rooms/${roomId}`)}>
        내역 수정으로 돌아가기
      </button>
    </div>
  );
};

export default ResultPage;
