import { Navigate, Route, Routes } from 'react-router-dom'
import Layout from './components/Layout'
import DayPage from './pages/DayPage'
import TodoListPage from './pages/TodoListPage'
import AboutPage from './pages/AboutPage'
import GuidePage from './pages/GuidePage'
import AchievementsPage from './pages/AchievementsPage'
import NotFoundPage from './pages/NotFoundPage'
import { StudyGuidePage, StudyGuidesPage } from './pages/StudyGuidesPage'
import { todayKey } from './dates'

// Works out "today" each time it's shown, not once when the app starts.
const TodayRedirect = () => <Navigate to={`/day/${todayKey()}`} replace />

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<TodayRedirect />} />
        <Route path="day/:date" element={<DayPage />} />
        <Route path="all" element={<TodoListPage filter="all" />} />
        <Route path="active" element={<TodoListPage filter="active" />} />
        <Route path="completed" element={<TodoListPage filter="completed" />} />
        <Route path="achievements" element={<AchievementsPage />} />
        <Route path="about" element={<AboutPage />} />
        <Route path="guide" element={<GuidePage />} />
        <Route path="study" element={<StudyGuidesPage />} />
        <Route path="study/:id" element={<StudyGuidePage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  )
}
