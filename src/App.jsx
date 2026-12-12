import { Routes, Route } from 'react-router-dom'
import HomePage from './pages/HomePage'
import CreateRoomPage from './pages/CreateRoomPage'
import RoomPage from './pages/RoomPage'
import ResultPage from './pages/ResultPage'

function App() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/create" element={<CreateRoomPage />} />
      <Route path="/rooms/:roomCode" element={<RoomPage />} />
      <Route path="/rooms/:roomCode/result" element={<ResultPage />} />
      <Route path="*" element={<p>없는 페이지입니다.</p>} />
    </Routes>
  )
}

export default App
