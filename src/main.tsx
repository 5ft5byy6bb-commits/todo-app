import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { TodoProvider } from './context/TodoContext'
import AuthGate from './components/AuthGate'
import Intro from './components/Intro'
import App from './App'
import '@fontsource-variable/geist/wght.css'
import '@fontsource/instrument-serif/400.css'
import '@fontsource/instrument-serif/400-italic.css'
import './index.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AuthGate>
      {() => (
        <Intro>
          <BrowserRouter basename={import.meta.env.BASE_URL.replace(/\/$/, '') || '/'}>
            <TodoProvider>
              <App />
            </TodoProvider>
          </BrowserRouter>
        </Intro>
      )}
    </AuthGate>
  </StrictMode>,
)
