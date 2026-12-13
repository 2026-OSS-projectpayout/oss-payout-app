import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { findRoom, createRoom } from "../components/ApiActions";
import logo from "../assets/logo.ico";

/*
  [구성원 입력 , 방 생성 페이지] (/create)
  - '입력하기'로 구성원을 한 명씩 추가, 목록에서 삭제 가능
  - 첫 번째로 입력한 사람을 호스트로, 호스트는 정산 결과 버튼 동작 가능
  - "방 생성하기": 1000~9999 코드 생성 → 중복 확인 → 방 저장 → 이 브라우저를 호스트로 기록 → /rooms/코드
*/

// 1000~9999 사이 무작위 숫자
const makeRoomCode = () => {
  return Math.floor(Math.random() * 9000) + 1000;
};

const CreateRoomPage = () => {
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "" });
  const [members, setMembers] = useState([]);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  /* 
        [구성원 이름 검사]
        1. 빈 배열이 아닌지
        2. 10자 미만으로
        3. 중복 이름인지
    */
  const validateName = () => {
    const name = form.name.trim();
    if (name === "") {
      return "이름을 입력해 주세요.";
    }
    if (name.length > 10) {
      return "이름은 10자 이하로 입력해 주세요.";
    }
    if (members.includes(name)) {
      return "이미 입력한 이름입니다.";
    }
    return "";
  };

  // 입력하기 버튼: 구성원 한 명 추가
  const handleAdd = (event) => {
    event.preventDefault();

    const message = validateName();
    if (message) {
      setError(message);
      return;
    }

    setMembers((prev) => [...prev, form.name.trim()]);
    setForm({ name: "" });
    setError("");
  };

  // 구성원 D
  const handleRemove = (name) => {
    setMembers((prev) => prev.filter((member) => member !== name));
  };

  /* 
        [방 생성하기]
        - 구성원은 2명 이상일 것.

    */
  const handleCreate = async () => {
    if (members.length < 2) {
      setError("구성원을 2명 이상 입력해 주세요.");
      return;
    }

    setSaving(true);
    setError("");
    try {
      let roomCode = 0;
      //5번의 랜덤 코드 시도. 5번 다 중복일 경우 다시 시도 요청.
      for (let tries = 0; tries < 5; tries++) {
        const candidate = makeRoomCode();
        const room = await findRoom(candidate);
        if (room === null) {
          roomCode = candidate;
          break;
        }
      }
      if (roomCode === 0) {
        setError("방 코드를 만들지 못했습니다. 다시 시도해 주세요.");
        return;
      }

      // 보내지 않은 필드는 MockAPI가 랜덤 값으로 채우므로 roomcode·host·members를 모두 post
      await createRoom({
        roomcode: roomCode,
        host: members[0],
        members: members,
      });

      // 이 브라우저가 방을 만든 호스트라는 표시 (RoomPage에서 정산 결과 버튼을 보여줄지 판단)
      //+ AI Usage. localStorage 기능 학습 후 진행.
      localStorage.setItem("host-" + roomCode, "true");

      //RoomPage로 이동.
      navigate(`/rooms/${roomCode}`);
    } catch (err) {
      setError("방을 만들지 못했습니다. 서버 연결을 확인해 주세요.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="container app-page py-4">
      <div className="mb-4">
        <div className="d-flex align-items-center gap-2 fw-bold mb-3">
          <img src={logo} alt="Logo" className="app-logo-sm"></img>
          <strong>모임 정산 도우미</strong>
        </div>
        <div>
          <h2 className="fw-bold mb-0">구성원 입력</h2>
          <p className="text-body-secondary mb-0">첫 번째로 입력한 사람이 호스트가 돼요</p>
        </div>
      </div>

      <div className="card mb-3">
        <div className="card-body p-4">
          <form className="d-flex gap-2" onSubmit={handleAdd}>
            <label htmlFor="member-name" className="visually-hidden">
              이름
            </label>
            <input
              id="member-name"
              className="form-control"
              type="text"
              name="name"
              placeholder="이름 입력"
              value={form.name}
              onChange={handleChange}
            />
            <button type="submit" className="btn btn-green text-nowrap">
              입력하기
            </button>
          </form>
        </div>
      </div>

      <div className="card mb-4">
        <div className="card-body p-4">
          <h2 className="card-title fs-5 fw-bold">구성원 ({members.length}명)</h2>
          {members.length === 0 ? (
            <p className="text-body-secondary small mb-0">
              아직 입력한 구성원이 없습니다. 첫 번째로 입력한 사람이 호스트가
              됩니다.
            </p>
          ) : (
            <ul className="list-group list-group-flush">
              {members.map((member, index) => (
                <li
                  key={member}
                  className="list-group-item d-flex align-items-center justify-content-between px-0"
                >
                  <span>
                    {member}{" "}
                    {index === 0 && (
                      <span className="badge rounded-pill bg-success-subtle text-success-emphasis">
                        호스트
                      </span>
                    )}
                  </span>
                  <button
                    type="button"
                    className="btn btn-red btn-sm"
                    onClick={() => handleRemove(member)}
                  >
                    삭제
                  </button>
                </li>
              ))}
            </ul>
          )}
          {error && <p className="text-danger small mt-2 mb-0">{error}</p>}
        </div>
      </div>

      <div className="d-flex gap-2">
        <button
          type="button"
          className="btn btn-gray"
          onClick={() => navigate("/")}
        >
          취소
        </button>

        <button
          type="button"
          className="btn btn-green flex-grow-1"
          onClick={handleCreate}
          disabled={saving}
        >
          {saving ? "방 만드는 중..." : "방 생성하기"}
        </button>
      </div>
    </div>
  );
};

export default CreateRoomPage;
