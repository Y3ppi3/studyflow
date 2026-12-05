import { useEffect, useState } from 'react'

import { Routes, Route, NavLink, Navigate, useLocation } from 'react-router-dom'
import {
  LayoutDashboard,
  NotebookPen,
  CalendarDays,
  Library,
  ChartColumn,
  Bell,
  Settings as Cog,
  LogOut,
  Menu,
  X,
} from 'lucide-react'
import { Brand } from './components/UI'
import { Login } from './pages/Login'
import { Overview, Notifications, Settings, logout } from './pages/Overview'
import { Calendar, Subjects, Diary } from './pages/Planner'
import { useDiary } from './store'
import { user } from './services/diary'

const pages = [
  ['/', 'Главная', LayoutDashboard, <Overview />],
  ['/diary', 'Домашние задания', NotebookPen, <Diary />],
  ['/calendar', 'Календарь', CalendarDays, <Calendar />],
  ['/subjects', 'Учебные предметы', Library, <Subjects />],
  ['/statistics', 'Статистика', ChartColumn, <Overview stats />],
  ['/notifications', 'Уведомления', Bell, <Notifications />],
  ['/settings', 'Настройки', Cog, <Settings />],
] as const
export function App() {
  const { data, message, clear, save } = useDiary(),
    [open, setMenuOpen] = useState(false),
    path = useLocation().pathname
  useEffect(() => {
    document.documentElement.classList.toggle('dark', data.settings.dark)
  }, [data.settings.dark])
  useEffect(() => {
    if (message) {
      const t = setTimeout(clear, 2700)
      return () => clearTimeout(t)
    }
  }, [message, clear])
  const title = pages.find((p) => p[0] === path)?.[1] ?? 'Главная',
    unread = data.alerts.filter((a) => !a.read).length
  return (
    <>
      {!data.session ? (
        <>
          {path !== '/login' && <Navigate to="/login" replace />}
          <Login />
        </>
      ) : (
        <div className="app">
          <aside className={open ? 'opened' : ''}>
            <Brand />
            <button
              className="closemenu"
              aria-label="Закрыть меню"
              onClick={() => setMenuOpen(false)}
            >
              <X />
            </button>
            <nav>
              {pages.map(([url, label, Icon]) => (
                <NavLink
                  end
                  onClick={() => setMenuOpen(false)}
                  key={url}
                  to={url}
                >
                  <Icon size={19} />
                  {label}
                  {url === '/notifications' && unread > 0 && (
                    <sup>{unread}</sup>
                  )}
                </NavLink>
              ))}
            </nav>
            <div className="profile">
              <span>СМ</span>
              <div>
                <b>{user.name}</b>
                <small>{user.grade} класс</small>
              </div>
              <button aria-label="Выход" onClick={() => logout(save)}>
                <LogOut size={17} />
              </button>
            </div>
          </aside>
          {open && (
            <button
              aria-label="Свернуть меню"
              className="scrim"
              onClick={() => setMenuOpen(false)}
            />
          )}
          <main className="workspace">
            <header className="top">
              <button
                className="menubtn"
                aria-label="Меню"
                onClick={() => setMenuOpen(true)}
              >
                <Menu />
              </button>
              <small>Личный кабинет</small>
              <small className="mode">
                <i />
                Деморежим
              </small>
            </header>
            <div className="content">
              <h1>{title}</h1>
              <Routes>
                {pages.map(([url, , , el]) => (
                  <Route path={url} key={url} element={el} />
                ))}
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </div>
          </main>
        </div>
      )}
      {message && (
        <div className="toast" role="status">
          {message}
        </div>
      )}
    </>
  )
}
