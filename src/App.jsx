import React, { useState, Fragment } from "react";
import AddPaymentForm from "./forms/AddPaymentForm";
import EditPaymentForm from "./forms/EditPaymentForm";
import PaymentTable from "./tables/PaymentTable";

// 방 만들기 기능 전까지 쓰는 임시 방, 구성원 members 추후 fetch로 받아오기 (F2 제작 시 삭제)
const members = ["경호", "현서", "소연", "민수"];

const App = () => {
  // 기존 데이터. 추후에는 삭제 예정 (관리 테스트용)
  const paymentsData = [
    { id: 1, title: "숙소", payer: "경호", amount: 120000, excluded: [] },
    { id: 2, title: "", payer: "현서", amount: 32000, excluded: ["지영"] },
  ];

  // Setting state
  const [payments, setPayments] = useState(paymentsData);
  const [currentPayment, setCurrentPayment] = useState(null);
  const [editing, setEditing] = useState(false);
  const [nextID, setNextId] = useState(paymentsData.length + 1);

  // CRUD operations
  //C
  const addPayment = (payment) => {
    const newPayment = { ...payment, id: nextID };
    setPayments((prev) => [...prev, newPayment]);
	setNextId(nextID + 1);
	console.log(newPayment);
  };

  //D
  const deletePayment = (id) => {
    setEditing(false);
    setPayments((prev) => prev.filter((payment) => payment.id !== id));
  };

  //U
  const updatePayment = (id, updatedPayment) => {
    setEditing(false);
    setPayments((prev) =>
      prev.map((payment) => (payment.id === id ? updatedPayment : payment)),
    );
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
				setEditing={setEditing}
                currentPayment={currentPayment}
                updatePayment={updatePayment}
              />
            </Fragment>
          ) : (
            <Fragment>
              <h2>결제 내역 추가</h2>
              <AddPaymentForm members={members} addPayment={addPayment} />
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
      </div>
    </div>
  );
};

export default App;
