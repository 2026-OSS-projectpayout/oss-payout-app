import React, { useState, Fragment, useEffect } from "react";
import AddPaymentForm from "../forms/AddPaymentForm";
import EditPaymentForm from "../forms/EditPaymentForm";
import PaymentTable from "../tables/PaymentTable";
import { getRoom, getPayments, delPayment } from "../components/ApiActions";
import { useParams, useNavigate } from "react-router-dom";

const RoomPage = () => {
  // 기존 데이터. 추후에는 삭제 예정 (관리 테스트용)

  const [members, setMembers] = useState([]);
  //roomID를, useParams로 받아오기.
  const { roomId } = useParams();
  const navigate = useNavigate();

  // Setting state
  const [payments, setPayments] = useState([]);
  const [currentPayment, setCurrentPayment] = useState(null);
  const [editing, setEditing] = useState(false);

  useEffect(() => {
    getRoom(roomId)
      .then((response) => {
        setMembers(response.data.members);
      })

      .catch((error) => console.error("구성원을 불러오지 못했습니다", error));

    getPayments(roomId)
      .then((response) => setPayments(response.data))
      .catch((error) =>
        console.error("결제 내역을 불러오지 못했습니다", error),
      );
  }, [roomId]);

  // CRUD operations
  //C
  const addPayment = (payment) => {
    setPayments((prev) => [...prev, payment]);
  };

  //D
  const deletePayment = async (id) => {
    if (!window.confirm("이 결제 내역을 삭제하시겠습니까?")) return;

    try {
      await delPayment(roomId, id);
      setPayments((prev) => prev.filter((payment) => payment.id !== id));
      setEditing(false);
    } catch (err) {
      alert("결제 내역을 삭제하지 못했습니다!");
    }
  };

  //U
  const updatePayment = (id, updatedPayment) => {
    setPayments((prev) =>
      prev.map((payment) => (payment.id === id ? updatedPayment : payment)),
    );
    setEditing(false);
  };

  //R
  const editRow = (payment) => {
    setEditing(true);
    setCurrentPayment(payment);
  };

  return (
    <div className="container">
      <h1>단체 정산 도우미</h1>
      <div className="flex-row">
        <div className="flex-large">
          {editing ? (
            <Fragment>
              <h2>결제 수정</h2>
              <EditPaymentForm
                members={members}
                roomId={roomId}
                setEditing={setEditing}
                currentPayment={currentPayment}
                updatePayment={updatePayment}
              />
            </Fragment>
          ) : (
            <Fragment>
              <h2>결제 내역 추가</h2>
              <AddPaymentForm
                members={members}
                roomId={roomId}
                addPayment={addPayment}
              />
            </Fragment>
          )}
        </div>
        <div className="flex-large">
          <h2>결제 내역</h2>
          <PaymentTable
            payments={payments}
            editRow={editRow}
            deletePayment={deletePayment}
          />
        </div>
        <div>
          <button onClick={() => navigate(`/rooms/${roomId}/result`)}>
            정산 결과
          </button>
        </div>
      </div>
    </div>
  );
};
export default RoomPage;
