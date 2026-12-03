import { Route, Routes } from 'react-router'
import Home from './pages/Home'
import Tracker from './pages/Tracker'
import HouseDetail from './pages/HouseDetail'

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/tracker" element={<Tracker />} />
      <Route path="/house/:id" element={<HouseDetail />} />
      <Route path="*" element={<Home />} />
    </Routes>
  )
}
