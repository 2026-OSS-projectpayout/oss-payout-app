import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { findRoom } from "../components/ApiActions";
import logo from "../assets/logo.ico";

/*
  [첫 화면]
  - 방 만들기: 구성원 입력 페이지(/create)로 이동만 한다. 방은 거기서 "방 생성하기"를 눌러야 만들어진다.
  - 코드로 입장하기: 4자리 코드 검사 → 방이 있는지 확인 → /rooms/코드
*/
const HomePage = () => {
  const navigate = useNavigate();
  const [form, setForm] = useState({ code: "" });
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  // 입장 코드 검사: 오류 문자열을 돌려주고, 문제가 없으면 ""
  const validate = () => {
    const code = Number(form.code.trim());
    //isNaN = 숫자인지 아닌지
    if (form.code.trim() === "" || isNaN(code)) {
      return "방 코드는 숫자로 입력해 주세요.";
    }
    //소수, 4자리 수 판단
    if (code < 1000 || code > 9999 || code % 1 !== 0) {
      return "방 코드는 1000~9999 사이 4자리 숫자입니다.";
    }
    return "";
  };
  // handleSubmit에서는 const roomCode = Number(form.code.trim());

  const handleSubmit = async (event) => {
    event.preventDefault();

    const message = validate();
    if (message) {
      setError(message);
      return;
    }

    const roomCode = form.code.trim();
    setSaving(true);
    setError("");
    try {
      const room = await findRoom(roomCode);

      //방이 없을 시
      if (room === null) {
        setError("해당 코드의 방이 없습니다.");
        return;
      }
      navigate(`/rooms/${roomCode}`);
    } catch (err) {
      //에러 발생. 404
      setError("서버에 연결하지 못했습니다.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="container app-page-narrow py-4">
      <div className="text-center mb-4">
        <img src={logo} alt="Logo" className="app-logo mb-3"></img>
        <h1 className="fw-bold mb-0">모임 정산 도우미</h1>
        <p className="text-body-secondary mb-0">
          결제 내역을 입력하면 누가 누구에게 얼마 보낼지 알려드려요!
        </p>
      </div>

      <div className="card mb-3">
        <div className="card-body p-4">
          <h5 className="card-title fw-bold">새로운 정산 시작</h5>
          <p className="text-body-secondary small">
            구성원을 입력하면 4자리 방 코드를 드려요
          </p>
          <button
            type="button"
            className="btn btn-green btn-lg w-100"
            onClick={() => navigate("/create")}
          >
            방 만들기
          </button>
        </div>
      </div>

      <div className="card mb-3">
        <div className="card-body p-4">
          <h5 className="card-title fw-bold">방 코드로 들어가기</h5>
          <form className="d-flex gap-2" onSubmit={handleSubmit}>
            <label htmlFor="room-code" className="visually-hidden">
              방 코드
            </label>
            <input
              id="room-code"
              className="form-control form-control-lg text-center"
              type="text"
              name="code"
              inputMode="numeric"
              maxLength={4}
              placeholder="예: 4821"
              value={form.code}
              onChange={handleChange}
            />
            <button
              type="submit"
              className="btn btn-gray btn-lg text-nowrap"
              disabled={saving}
            >
              {saving ? "확인 중..." : "입장하기"}
            </button>
          </form>
          {error && <p className="text-danger small mt-2 mb-0">{error}</p>}
        </div>
      </div>
    </div>
  );
};

export default HomePage;
