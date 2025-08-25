import { useEffect } from 'react'
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import { Toaster } from '@/components/ui/toaster'
import { ThemeProvider } from '@/components/theme-provider'
import { CommandPalette } from '@/components/command-palette'
import { Layout } from '@/components/layout'
import { TasksPage } from '@/features/tasks/pages/tasks-page'
import { CalendarPage } from '@/features/calendar/pages/calendar-page'
import { FocusPage } from '@/features/focus/pages/focus-page'
import { AnalyticsPage } from '@/features/analytics/pages/analytics-page'
import { SettingsPage } from '@/features/settings/pages/settings-page'
import { useSettingsStore } from '@/stores/settings'
import { seedData } from '@/lib/seed'

function App() {
  const { loadSettings } = useSettingsStore()

  useEffect(() => {
    // Load settings and seed data on app start
    loadSettings()
    seedData()
  }, [loadSettings])

  return (
    <ThemeProvider>
      <Router>
        <Layout>
          <Routes>
            <Route path="/" element={<TasksPage />} />
            <Route path="/tasks" element={<TasksPage />} />
            <Route path="/calendar" element={<CalendarPage />} />
            <Route path="/focus" element={<FocusPage />} />
            <Route path="/analytics" element={<AnalyticsPage />} />
            <Route path="/settings" element={<SettingsPage />} />
          </Routes>
        </Layout>
        <CommandPalette />
        <Toaster />
      </Router>
    </ThemeProvider>
  )
}

export default App