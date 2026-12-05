import { useState } from 'react'
import {
  Eye,
  EyeOff,
  ArrowRight,
  ShieldCheck,
  BookOpen,
  Check,
  CalendarDays,
  LoaderCircle,
  NotebookPen,
} from 'lucide-react'
import { Brand } from '../components/UI'
import { pause, pretty, day } from '../services/diary'
import { useDiary } from '../store'
export function Login() {
  const [login, setLogin] = useState('student'),
    [pass, setPassword] = useState('studyflow'),
    [show, setShowPassword] = useState(false),
    [step, setStep] = useState(-1),
    [err, setError] = useState('')
  const save = useDiary((s) => s.save)
  const stages = [
    'Проверка учётных данных',
    'Соединение с АСУ РСО',
    'Получение предметов',
    'Загрузка домашних заданий',
    'Завершение синхронизации',
  ]
  return (
    <div className="loginpage">
      <header>
        <Brand />
        <small className="mode">
          <i />
          Демонстрационный режим
        </small>
      </header>
      <main className="loginboard">
        <section className="cover">
          <div className="coverlabel">
            <BookOpen size={17} /> Электронный дневник
          </div>
          <h1>
            Домашние задания
            <br />
            <em>под контролем.</em>
          </h1>
          <p>
            Планируй занятия, следи за сроками
            <br />и отмечай свой прогресс.
          </p>
          <div className="illustration" aria-hidden="true">
            <div className="sheet back"></div>
            <div className="sheet">
              <div className="spirals">
                {Array.from({ length: 8 }, (_, i) => (
                  <i key={i} />
                ))}
              </div>
              <small>УЧЕБНЫЙ ПЛАН</small>
              <h2>Мой дневник</h2>
              {['Алгебра', 'Литература', 'Информатика'].map((x, i) => (
                <div className="paperrow" key={x}>
                  <span>{i === 0 && <Check size={14} />}</span>
                  {x}
                </div>
              ))}
            </div>
            <div className="stamp">
              <CalendarDays size={22} />
              <b>{pretty(day(), 'd MMMM')}</b>
            </div>
          </div>
        </section>
        <section className="signin">
          <span className="loginicon">
            <NotebookPen />
          </span>
          <h2>Вход в дневник</h2>
          <p>Подключи учебный профиль АСУ РСО.</p>
          <form
            onSubmit={async (e) => {
              e.preventDefault()
              if (login !== 'student' || pass !== 'studyflow') {
                setError('Для демовхода используй student и пароль studyflow.')
                return
              }
              setError('')
              for (let i = 0; i < 5; i++) {
                setStep(i)
                await pause(380)
              }
              save({ session: true, last: new Date().toISOString() })
            }}
          >
            <label>
              Логин
              <input
                required
                autoComplete="off"
                value={login}
                onChange={(e) => setLogin(e.target.value)}
              />
            </label>
            <label>
              Пароль
              <div className="pass">
                <input
                  aria-label="Пароль"
                  required
                  autoComplete="off"
                  type={show ? 'text' : 'password'}
                  value={pass}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <button
                  type="button"
                  aria-label={show ? 'Скрыть пароль' : 'Показать пароль'}
                  onClick={() => setShowPassword(!show)}
                >
                  {show ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </label>
            {err && <p role="alert">{err}</p>}
            <button className="primary" disabled={step >= 0}>
              {step >= 0 ? (
                <>
                  <LoaderCircle className="spin" />
                  Имитация · {stages[step]}
                </>
              ) : (
                <>
                  Войти в дневник
                  <ArrowRight size={18} />
                </>
              )}
            </button>
            {step >= 0 && (
              <div
                className="skeleton"
                aria-label="Загрузка учебного профиля"
              />
            )}
          </form>
          <div className="infobox">
            <ShieldCheck size={20} />
            <div>
              <b>Демонстрационный доступ</b>
              <p>
                Данные для входа уже заполнены. Используй только учебный
                профиль. Не вводи настоящий логин или пароль.
              </p>
            </div>
          </div>
        </section>
      </main>
      <footer>Studyflow · Электронный дневник домашних заданий</footer>
    </div>
  )
}
