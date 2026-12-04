import { Navigate, Route, Routes } from 'react-router-dom'
import Layout from './components/Layout'
import DayPage from './pages/DayPage'
import TodoListPage from './pages/TodoListPage'
import AboutPage from './pages/AboutPage'
import AchievementsPage from './pages/AchievementsPage'
import NotFoundPage from './pages/NotFoundPage'
import { todayKey } from './dates'

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Navigate to={`/day/${todayKey()}`} replace />} />
        <Route path="day/:date" element={<DayPage />} />
        <Route path="all" element={<TodoListPage filter="all" />} />
        <Route path="active" element={<TodoListPage filter="active" />} />
        <Route path="completed" element={<TodoListPage filter="completed" />} />
        <Route path="achievements" element={<AchievementsPage />} />
        <Route path="about" element={<AboutPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  )
}
