import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { currentPage } from './lib/page'
import { AboutPage } from './pages/AboutPage'
import { HomePage } from './pages/HomePage'
import { ProjectPage } from './pages/ProjectPage'
import { ProjectsPage } from './pages/ProjectsPage'

const pages = { home: HomePage, about: AboutPage, projects: ProjectsPage, project: ProjectPage }
const Page = pages[currentPage]

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App>
      <Page />
    </App>
  </StrictMode>,
)
