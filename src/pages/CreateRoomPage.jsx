import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { findRoom, createRoom } from "../components/ApiActions";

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
        1. 빈 배열인지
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
            await createRoom({ roomcode: roomCode, host: members[0], members: members });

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
        <div className="container">
            <h1>구성원 입력</h1>

            <form onSubmit={handleAdd}>
                <label>이름</label>
                <input
                    type="text"
                    name="name"
                    placeholder="예: 경호"
                    value={form.name}
                    onChange={handleChange}
                />
                <button type="submit">입력하기</button>
            </form>

            <h2>구성원 ({members.length}명)</h2>
            {members.length === 0 ? (
                <p>아직 입력한 구성원이 없습니다. 첫 번째로 입력한 사람이 호스트가 됩니다.</p>
            ) : (
                <ul>
                    {members.map((member, index) => (
                        <li key={member}>
                            {member} {index === 0 && "(호스트)"}
                            <button
                                type="button"
                                className="button muted-button"
                                onClick={() => handleRemove(member)}
                            >
                                삭제
                            </button>
                        </li>
                    ))}
                </ul>
            )}

            {error && <p style={{ color: "red" }}>{error}</p>}

            <button type="button" onClick={handleCreate} disabled={saving}>
                {saving ? "방 만드는 중..." : "방 생성하기"}
            </button>
            <button type="button" className="button muted-button" onClick={() => navigate("/")}>
                처음으로
            </button>
        </div>
    );
};

export default CreateRoomPage;
