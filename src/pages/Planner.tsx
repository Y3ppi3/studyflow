import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import {
  addMonths,
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  eachDayOfInterval,
  format,
} from 'date-fns'
import { ChevronLeft, ChevronRight, Search } from 'lucide-react'
import {
  subjects,
  priorities,
  group,
  status,
  pretty,
  day,
  type Homework,
} from '../services/diary'
import { useDiary } from '../store'
import { Tasks, Emblem } from '../components/UI'
export function Diary() {
  const tasks = useDiary((s) => s.data.tasks),
    [q, setQuery] = useState(''),
    [subject, setSubject] = useState(''),
    [st, setStatus] = useState(''),
    [pr, setPriority] = useState(''),
    [due, setDue] = useState(''),
    [sort, setSort] = useState('По сроку')
  const groups = [
    'Просроченные',
    'Сегодня',
    'Завтра',
    'Послезавтра',
    'Предстоящие',
    'Выполненные',
  ]
  const list = tasks
    .filter(
      (t) =>
        (!subject || subjects[t.subject].name === subject) &&
        (!st || status(t) === st) &&
        (!pr || t.priority === pr) &&
        (!due || group(t) === due) &&
        [t.text, t.note, subjects[t.subject].name]
          .join(' ')
          .toLowerCase()
          .includes(q.toLowerCase()),
    )
    .sort((a, b) =>
      sort === 'По сроку'
        ? a.due.localeCompare(b.due)
        : sort === 'По приоритету'
          ? priorities.indexOf(b.priority) - priorities.indexOf(a.priority)
          : subjects[a.subject].name.localeCompare(
              subjects[b.subject].name,
              'ru',
            ),
    )
  return (
    <>
      <div className="panel">
        <label className="search">
          <Search size={18} />
          <input
            placeholder="Поиск по заданиям и заметкам"
            value={q}
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>
        <div className="filters">
          {(
            [
              [
                subject,
                setSubject,
                'Все предметы',
                subjects.map((s) => s.name),
              ],
              [
                st,
                setStatus,
                'Все статусы',
                ['Выполнено', 'Не выполнено', 'В процессе', 'Просрочено'],
              ],
              [pr, setPriority, 'Все приоритеты', priorities],
              [due, setDue, 'Все сроки', groups],
              [
                sort,
                setSort,
                'Сортировка',
                ['По сроку', 'По приоритету', 'По предмету'],
              ],
            ] as const
          ).map(([v, set, label, items]) => (
            <select
              aria-label={label}
              key={label}
              value={v}
              onChange={(e) => set(e.target.value)}
            >
              {label !== 'Сортировка' && <option value="">{label}</option>}
              {items.map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
          ))}
        </div>
      </div>
      {groups
        .filter((g) => list.some((t) => group(t) === g))
        .map((g) => (
          <section key={g} className="panel">
            <h2>{g}</h2>
            <Tasks items={list.filter((t) => group(t) === g)} />
          </section>
        ))}
      {!list.length && <p className="empty">По этим условиям заданий нет</p>}
    </>
  )
}
export function Calendar() {
  const tasks = useDiary((s) => s.data.tasks),
    [month, setMonth] = useState(new Date()),
    [selected, setSelected] = useState(day())
  const cells = eachDayOfInterval({
    start: startOfWeek(startOfMonth(month), { weekStartsOn: 1 }),
    end: endOfWeek(endOfMonth(month), { weekStartsOn: 1 }),
  })
  return (
    <>
      <section className="panel">
        <div className="row">
          <h2>{pretty(format(month, 'yyyy-MM-dd'), 'LLLL yyyy')}</h2>
          <div>
            {[-1, 1].map((n) => (
              <button
                key={n}
                aria-label={n < 0 ? 'Предыдущий месяц' : 'Следующий месяц'}
                onClick={() => {
                  const d = startOfMonth(addMonths(month, n))
                  setMonth(d)
                  setSelected(format(d, 'yyyy-MM-dd'))
                }}
              >
                {n < 0 ? <ChevronLeft /> : <ChevronRight />}
              </button>
            ))}
          </div>
        </div>
        <div className="calendar">
          {'Пн Вт Ср Чт Пт Сб Вс'.split(' ').map((x) => (
            <small key={x}>{x}</small>
          ))}
          {cells.map((d) => {
            const k = format(d, 'yyyy-MM-dd'),
              ts = tasks.filter((t) => t.due === k)
            return (
              <button
                key={k}
                className={
                  (k === selected ? 'selected ' : '') +
                  (k === day() ? 'today ' : '') +
                  (d.getMonth() !== month.getMonth() ? 'muted' : '')
                }
                onClick={() => setSelected(k)}
              >
                {d.getDate()}
                {ts.length > 0 && (
                  <small>
                    {ts.filter((t) => t.finished).length} ✓ ·{' '}
                    {ts.filter((t) => !t.finished).length} ○
                  </small>
                )}
              </button>
            )
          })}
        </div>
        <small>✓ Выполнено · ○ Активно</small>
      </section>
      <section className="panel">
        <h2>{pretty(selected)}</h2>
        <Tasks items={tasks.filter((t) => t.due === selected)} />
      </section>
    </>
  )
}
export function Subjects() {
  const [params, set] = useSearchParams(),
    id = params.get('id'),
    tasks = useDiary((s) => s.data.tasks)
  const selected = subjects.find((s) => String(s.id) === id)
  const summary = (list: Homework[]) => {
    const active = list
        .filter((t) => !t.finished)
        .sort((a, b) => a.due.localeCompare(b.due)),
      done = list.length - active.length
    return (
      <>
        <p>
          {active.length} активных · {done} выполнено
        </p>
        <progress value={done} max={list.length || 1} />
        <small>
          Ближайший срок · {active[0] ? pretty(active[0].due) : 'нет заданий'}
        </small>
      </>
    )
  }
  return selected ? (
    <section className="panel">
      <button onClick={() => set({})}>← Все предметы</button>
      <h2>{selected.name}</h2>
      {summary(tasks.filter((t) => t.subject === selected.id))}
      <Tasks items={tasks.filter((t) => t.subject === selected.id)} />
    </section>
  ) : (
    <div className="subjectgrid">
      {subjects.map((s) => (
        <button
          className="panel subject"
          key={s.id}
          onClick={() => set({ id: String(s.id) })}
        >
          <Emblem id={s.id} />
          <h2>{s.name}</h2>
          {summary(tasks.filter((t) => t.subject === s.id))}
        </button>
      ))}
    </div>
  )
}
