import React, { useState, Fragment, useEffect } from "react";
import AddPaymentForm from "../forms/AddPaymentForm";
import EditPaymentForm from "../forms/EditPaymentForm";
import PaymentTable from "../tables/PaymentTable";
import { findRoom, getPayments, delPayment } from "../components/ApiActions";
import { useParams, useNavigate } from "react-router-dom";
import logo from "../assets/logo.ico";

/*
  [방 페이지] (/rooms/:roomCode)
  - 주소의 4자리 코드로 방을 찾고, 방의 MockAPI id로 결제 내역을 불러온다.
  - 결제 Form·표에는 roomId(MockAPI id)를 넘긴다 → Form·표 파일의 API 호출은 그대로.
  - 정산 결과 버튼은 방을 만든 브라우저(호스트)에서만 보인다.
  - 다른 사람이 추가·수정·삭제한 내역은 ReloadingTime마다 자동으로 다시 불러온다(폴링).
*/

// 자동 갱신 간격 (밀리초). 5000 = 5초
// test, 5초. API 사용량에 따라 조절.
const ReloadingTime = 5000;

const RoomPage = () => {
  const { roomCode } = useParams();
  const navigate = useNavigate();

  const [roomId, setRoomId] = useState(""); // MockAPI 방 id (결제 API 호출용)
  const [host, setHost] = useState("");
  const [members, setMembers] = useState([]);
  const [payments, setPayments] = useState([]);
  const [currentPayment, setCurrentPayment] = useState(null);
  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(true); // 첫 로드에만 사용
  const [error, setError] = useState("");
  const [copyMessage, setCopyMessage] = useState("");

  // 팀원에게 보낼 방 주소 (예: https://내사이트.vercel.app/rooms/1234)
  // AI Usage. 학습 후 진행.
  const roomLink = window.location.origin + "/rooms/" + roomCode;
  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(roomLink);
      setCopyMessage("방 주소를 복사했습니다. 팀원에게 붙여넣어 보내세요.");
    } catch (err) {
      setCopyMessage(
        "복사하지 못했습니다. 위 주소를 직접 선택해 복사해 주세요.",
      );
    }
  };

  // 방을 만든 브라우저인지 (CreateRoomPage에서 저장)
  const isHost = localStorage.getItem("host-" + roomCode) === "true";

  // [1] 처음 한 번: 방 코드로 방 찾기 → roomId·호스트·구성원 저장
  useEffect(() => {
    let ignore = false;

    const loadRoom = async () => {
      setLoading(true);
      setError("");
      try {
        const room = await findRoom(roomCode);
        if (ignore) return;
        if (room === null) {
          setError("해당 코드의 방이 없습니다.");
          setLoading(false);
          return;
        }
        setRoomId(room.id);
        setHost(room.host);
        setMembers(room.members);
        // loading은 [2]에서 첫 결제 목록을 받은 뒤 false로 바꾼다
      } catch (err) {
        if (!ignore) {
          setError("방 정보를 불러오지 못했습니다.");
          setLoading(false);
        }
      }
    };

    loadRoom();

    return () => {
      ignore = true;
    };
  }, [roomCode]);

  // [2] roomId가 정해지면: 결제 목록을 바로 한 번 불러오고, 이후 REFRESH_MS마다 다시 불러오기
  useEffect(() => {
    if (roomId === "") return; // 아직 방을 못 찾았으면 아무것도 안 함

    let ignore = false; // 페이지를 떠난 뒤 도착한 응답은 무시
    let busy = false; // 이전 요청이 아직 안 끝났으면 이번 차례는 건너뜀 (응답 순서 꼬임 방지)

    const loadPayments = async () => {
      if (busy) return;
      busy = true;
      try {
        const paymentRes = await getPayments(roomId);
        if (!ignore) setPayments(paymentRes.data);
      } catch (err) {
        // 결제가 하나도 없으면 MockAPI가 404를 줌 → 빈 목록
        if (err.response && err.response.status === 404) {
          if (!ignore) setPayments([]);
        }
        // 그 밖의 오류(네트워크 끊김 등)는 이전 목록을 그대로 두고 다음 차례에 다시 시도
      } finally {
        busy = false;
        if (!ignore) setLoading(false); // 첫 로드가 끝나면 화면 표시. 이후 갱신 때는 이미 false라 깜빡임 없음
      }
    };

    loadPayments();
    const timerId = setInterval(loadPayments, ReloadingTime);

    return () => {
      ignore = true;
      clearInterval(timerId);
    };
  }, [roomId]);

  // C
  const addPayment = (payment) => {
    setPayments((prev) => [...prev, payment]);
  };

  // D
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

  // U
  const updatePayment = (id, updatedPayment) => {
    setPayments((prev) =>
      prev.map((payment) => (payment.id === id ? updatedPayment : payment)),
    );
    setEditing(false);
  };

  // R
  const editRow = (payment) => {
    setEditing(true);
    setCurrentPayment(payment);
  };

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
        <button
          type="button"
          className="btn btn-gray"
          onClick={() => navigate("/")}
        >
          처음으로
        </button>
      </div>
    );
  }

  return (
    <div className="container app-page-wide py-4">
      <div className="mb-4">
        <div className="d-flex align-items-center gap-2 fw-bold mb-3">
          <img src={logo} alt="Logo" className="app-logo-sm"></img>
          <strong>모임 정산 도우미</strong>
        </div>

        <div className="d-flex flex-wrap align-items-center justify-content-between gap-3">
          <div>
            <h2 className="fw-bold mb-0">결제 내역 관리</h2>
            <p className="text-body-secondary mb-0">
              방 코드: <strong>{roomCode}</strong> · 호스트: {host}
            </p>
          </div>
          <div className="d-flex gap-2">
            <button
              type="button"
              className="btn btn-gray"
              onClick={handleCopyLink}
            >
              주소 복사
            </button>
            {isHost && (
              <button
                type="button"
                className="btn btn-green"
                onClick={() => navigate(`/rooms/${roomCode}/result`)}
              >
                정산 결과 보기 <span className="small fw-normal">(호스트)</span>
              </button>
            )}
          </div>
        </div>
        {/* 복사됨 / 복사 실패로 변경할 것. */}
        {copyMessage && (
          <p className="text-body-secondary small mt-2 mb-0">{copyMessage}</p>
        )}
      </div>

      <div className="row g-3">
        <div className="col-lg-5">
          <div className="card">
            <div className="card-body p-4">
              {editing ? (
                <Fragment>
                  <h4 className="card-title fs-5 fw-bold">결제 수정</h4>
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
                  <h4 className="card-title fs-5 fw-bold">결제 추가</h4>
                  <AddPaymentForm
                    members={members}
                    roomId={roomId}
                    addPayment={addPayment}
                  />
                </Fragment>
              )}
            </div>
          </div>
        </div>
        <div className="col-lg-7">
          <div className="card">
            <div className="card-body p-4">
              <PaymentTable
                payments={payments}
                editRow={editRow}
                deletePayment={deletePayment}
              />
              <p className="text-body-secondary small mt-3 mb-0">
                결제 내역은 {ReloadingTime / 1000}초마다 자동으로 갱신됩니다.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RoomPage;
