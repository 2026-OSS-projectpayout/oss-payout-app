import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
});

/*
    [방(rooms)]
    - MockAPI의 id와 사람이 쓰는 4자리 방 코드(roomcode)는 다른 값
    - 주소(/rooms/1234)와 입장은 roomcode, 결제 API 호출은 id를 사용.
*/

// 방 만들기: { roomcode: 1234, host: "GH", members: ["GH", "HS"] }
export const createRoom = (room) => api.post("rooms", room);

// rooms?roomcode=1234
export const findRoomByCode = (roomCode) =>
  api.get("rooms", { params: { roomcode: roomCode } });

/* 
    [4자리 코드로 방 하나를 찾아 돌려줌. 없으면 null]
    - roomcode가 정확히 같은 방만 고른다.
    - 방이 없으면 null, 서버 오류는 호출한 쪽 catch로 감
*/
export const findRoom = async (roomCode) => {
  try {
    const response = await api.get(`rooms?roomcode=${roomCode}`);
    const found = response.data.filter((room) => Number(room.roomcode) === Number(roomCode));
    if (found.length === 0) {
      return null;
    }
    return found[0];
  } catch (err) {
    // MockAPI는 검색 결과가 없으면 404를 줌을 확인. 방 없음으로 처리
    if (err.response && err.response.status === 404) {
      return null;
    }
    throw err; // 404가 아닌 오류는 호출한 쪽 catch로 넘김
  }
};

//결제(payments) : roomId = MockAPI 방 id
export const getPayments = (roomId) => api.get(`rooms/${roomId}/payments`);

export const submitPayment = (roomId, payment) =>
  api.post(`rooms/${roomId}/payments`, payment);

export const putPayment = (roomId, paymentId, payment) =>
  api.put(`rooms/${roomId}/payments/${paymentId}`, payment);

export const delPayment = (roomId, paymentId) =>
  api.delete(`rooms/${roomId}/payments/${paymentId}`);
