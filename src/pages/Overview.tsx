import { Link } from 'react-router-dom'
import {
  CalendarDays,
  Clock3,
  CircleCheck,
  TriangleAlert,
  RefreshCw,
  ArrowUpRight,
} from 'lucide-react'
import {
  counted,
  estimateMinutes,
  day,
  pretty,
  subjects,
  status,
  user,
  seed,
} from '../services/diary'
import { Tasks, Ring } from '../components/UI'
import { useDiary } from '../store'
export function Sync() {
  const { data, sync, syncState } = useDiary()
  return (
    <div className="row sync">
      <div>
        <b>
          <i />
          АСУ РСО · деморежим
        </b>
        <small>
          {syncState === 'error'
            ? 'Ошибка подключения'
            : data.last
              ? 'Обновлено ' + pretty(data.last, 'd MMM, HH:mm')
              : 'Готово к подключению'}
        </small>
      </div>
      <button disabled={syncState === 'loading'} onClick={sync}>
        <RefreshCw
          className={syncState === 'loading' ? 'spin' : ''}
          size={15}
        />
        Синхронизировать
      </button>
    </div>
  )
}
export function Overview({ stats = false }: { stats?: boolean }) {
  const { tasks, alerts } = useDiary((s) => s.data)
  const done = tasks.filter((t) => t.finished).length,
    active = tasks
      .filter((t) => !t.finished)
      .sort((a, b) => a.due.localeCompare(b.due)),
    late = active.filter((t) => status(t) === 'Просрочено').length,
    pct = Math.round((done * 100) / (tasks.length || 1))
  const today = active.filter((task) => task.due === day())
  const minutes = today.reduce((sum, task) => sum + estimateMinutes(task), 0)
  const cards = stats
    ? [
        ['Всего заданий', tasks.length],
        ['Активные', active.length],
        ['Выполнено', done],
        ['Просрочено', late],
      ]
    : [
        ['На сегодня', today.length],
        ['На завтра', active.filter((t) => t.due === day(1)).length],
        ['Выполнено', done],
        ['Просрочено', late],
      ]
  return (
    <>
      {!stats && (
        <section className="hero">
          <div>
            <small>{pretty(day(), 'EEEE, d MMMM')}</small>
            <h2>Привет, Саша!</h2>
            <p>
              {today.length
                ? 'Сегодня · ' +
                  counted(today.length, 'задание', 'задания', 'заданий') +
                  ' · около ' +
                  minutes +
                  ' мин'
                : 'На сегодня активных заданий нет'}
            </p>
          </div>
          <CalendarDays size={68} strokeWidth={1} />
        </section>
      )}
      <div className="metrics">
        {cards.map(([label, n], i) => {
          const Icon = [CalendarDays, Clock3, CircleCheck, TriangleAlert][i]
          return (
            <div className="panel metric" key={label}>
              <Icon size={19} />
              <strong>{n}</strong>
              <small>{label}</small>
            </div>
          )
        })}
      </div>
      <div className="columns">
        <section className="panel">
          <div className="row">
            <h2>{stats ? 'За последние 7 дней' : 'Ближайшие задания'}</h2>
            {!stats && (
              <Link to="/diary" aria-label="Все задания">
                <ArrowUpRight />
              </Link>
            )}
          </div>
          {stats ? (
            <div className="bars">
              {Array.from({ length: 7 }, (_, i) => {
                const d = day(i - 6),
                  n = tasks.filter((t) => t.finished === d).length,
                  max = Math.max(
                    1,
                    ...Array.from(
                      { length: 7 },
                      (_, j) =>
                        tasks.filter((t) => t.finished === day(j - 6)).length,
                    ),
                  )
                return (
                  <div key={d}>
                    <b>{n}</b>
                    <i style={{ height: (100 * n) / max + 2 }} />
                    <small>{pretty(d, 'EEEEEE')}</small>
                  </div>
                )
              })}
            </div>
          ) : (
            <Tasks items={active.slice(0, 5)} />
          )}
        </section>
        <div>
          <section className="panel">
            <h2>Общий прогресс</h2>
            <Ring value={pct} />
            <p className="center">
              {done} из {tasks.length} заданий выполнено
            </p>
          </section>
          {!stats && (
            <section className="panel">
              <h2>Уведомления</h2>
              {alerts.slice(0, 2).map((a) => (
                <p key={a.id}>{a.text}</p>
              ))}
              <Link to="/notifications">Все уведомления →</Link>
            </section>
          )}
        </div>
      </div>
      {stats ? (
        <section className="panel">
          <h2>По предметам</h2>
          {subjects.map((s) => {
            const ts = tasks.filter((t) => t.subject === s.id),
              n = ts.filter((t) => t.finished).length
            return (
              <div className="statline" key={s.id}>
                <b>{s.name}</b>
                <progress max={ts.length || 1} value={n} />
                <small>
                  {n} / {ts.length}
                </small>
              </div>
            )
          })}
        </section>
      ) : (
        <Sync />
      )}
    </>
  )
}
export function Notifications() {
  const {
    data: { alerts },
    save,
  } = useDiary()
  return (
    <section className="panel">
      <div className="row">
        <h2>Входящие · {alerts.length}</h2>
        <button
          disabled={!alerts.some((a) => !a.read)}
          onClick={() =>
            save(
              { alerts: alerts.map((a) => ({ ...a, read: true })) },
              'Все уведомления прочитаны',
            )
          }
        >
          Прочитать все
        </button>
      </div>
      {alerts.map((a) => (
        <div className="notice" key={a.id}>
          <div>
            <b>
              {!a.read && <i />}
              {a.text}
            </b>
            <small>{pretty(a.time, 'd MMMM, HH:mm')}</small>
          </div>
          <div>
            {!a.read && (
              <button
                onClick={() =>
                  save({
                    alerts: alerts.map((x) =>
                      a.id === x.id ? { ...x, read: true } : x,
                    ),
                  })
                }
              >
                Прочитано
              </button>
            )}
            <button
              onClick={() =>
                save(
                  { alerts: alerts.filter((x) => x.id !== a.id) },
                  'Уведомление удалено',
                )
              }
            >
              Удалить
            </button>
          </div>
        </div>
      ))}
      {!alerts.length && <p>Новых уведомлений нет</p>}
    </section>
  )
}
export function logout(save: ReturnType<typeof useDiary.getState>['save']) {
  if (confirm('Выйти из демонстрационного профиля?')) save({ session: false })
}
export function Settings() {
  const {
    data: { settings },
    save,
  } = useDiary()
  return (
    <>
      <section className="panel">
        <h2>Учебный профиль</h2>
        <b>{user.name}</b>
        <p>
          {user.grade} класс · {user.school}
        </p>
      </section>
      <Sync />
      <section className="panel">
        <h2>Предпочтения</h2>
        {(
          [
            ['dark', 'Тёмная тема'],
            ['reminders', 'Внутренние напоминания'],
          ] as const
        ).map(([key, label]) => (
          <label className="setting" key={key}>
            {label}
            <input
              type="checkbox"
              checked={settings[key]}
              onChange={(e) =>
                save(
                  { settings: { ...settings, [key]: e.target.checked } },
                  'Настройки сохранены',
                )
              }
            />
          </label>
        ))}
      </section>
      <section className="panel">
        <h2>Демонстрационные данные</h2>
        <p>Сброс восстанавливает задания, заметки, уведомления и оформление.</p>
        <button
          className="outlined"
          onClick={() => {
            if (
              confirm(
                'Восстановить исходные данные? Личные изменения будут удалены.',
              )
            )
              save(
                { ...seed(), session: true },
                'Исходные данные восстановлены',
              )
          }}
        >
          Сбросить данные
        </button>{' '}
        <button className="outlined" onClick={() => logout(save)}>
          Выйти
        </button>
      </section>
    </>
  )
}
