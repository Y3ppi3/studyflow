import {
  BookOpen,
  Triangle,
  Ruler,
  Feather,
  Library,
  Code,
  Atom,
  FlaskConical,
  Leaf,
  Landmark,
  Users,
  Globe,
  Languages,
  ChevronDown,
} from 'lucide-react'
import { useState } from 'react'
import {
  subjects,
  pretty,
  estimateMinutes,
  deadlineLabel,
  priorities,
  day,
  type Homework,
} from '../services/diary'
import { useDiary } from '../store'
export function Brand() {
  return (
    <div className="brand">
      <span>
        <BookOpen />
      </span>
      Studyflow
    </div>
  )
}
const icons = [
  Ruler,
  Triangle,
  Feather,
  Library,
  Code,
  Atom,
  FlaskConical,
  Leaf,
  Landmark,
  Users,
  Globe,
  Languages,
]
export function Emblem({ id }: { id: number }) {
  const Icon = icons[id],
    color = subjects[id].color
  return (
    <span className="emblem" style={{ color, background: color + '19' }}>
      <Icon size={20} />
    </span>
  )
}
export function Task({ t }: { t: Homework }) {
  const edit = useDiary((s) => s.edit),
    [open, toggle] = useState(false),
    done = t.status === 'Выполнено'
  return (
    <article className={'task ' + (done ? 'done' : '')}>
      <div className="taskrow">
        <input
          aria-label={'Выполнено: ' + t.text}
          type="checkbox"
          checked={done}
          onChange={(e) =>
            edit(t.id, {
              status: e.target.checked ? 'Выполнено' : 'Не выполнено',
              finished: e.target.checked ? day() : null,
            })
          }
        />
        <Emblem id={t.subject} />
        <button
          className="taskmain"
          onClick={() => toggle(!open)}
          aria-expanded={open}
        >
          <b>{subjects[t.subject].name}</b>
          <span>{t.text}</span>
        </button>
        <small>{pretty(t.due, 'd MMM')}</small>
        <button aria-label="Подробности" onClick={() => toggle(!open)}>
          <ChevronDown size={16} />
        </button>
      </div>
      <div className="tags">
        {!done && (
          <small
            className={
              t.due < day()
                ? 'deadline-late'
                : t.due === day()
                  ? 'deadline-today'
                  : undefined
            }
          >
            {deadlineLabel(t)}
          </small>
        )}
        {(done || t.status === 'В процессе' || t.due >= day()) && (
          <small>{t.status}</small>
        )}
        <small>≈ {estimateMinutes(t)} мин</small>
        <small>{t.priority} приоритет</small>
      </div>
      {open && (
        <div className="details">
          <small>
            Получено {pretty(t.received)} · Сдать {pretty(t.due)}
          </small>
          <label>
            Приоритет
            <select
              aria-label="Приоритет"
              value={t.priority}
              onChange={(e) =>
                edit(t.id, { priority: e.target.value as Homework['priority'] })
              }
            >
              {priorities.map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
          </label>
          <label>
            Статус
            <select
              aria-label="Статус"
              value={t.status}
              onChange={(e) =>
                edit(t.id, {
                  status: e.target.value as Homework['status'],
                  finished: e.target.value === 'Выполнено' ? day() : null,
                })
              }
            >
              {['Не выполнено', 'В процессе', 'Выполнено'].map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
          </label>
          <label>
            Личная заметка
            <textarea
              value={t.note}
              onChange={(e) => edit(t.id, { note: e.target.value })}
            />
          </label>
        </div>
      )}
    </article>
  )
}
export function Tasks({ items }: { items: Homework[] }) {
  return items.length ? (
    <div>
      {items.map((t) => (
        <Task key={t.id} t={t} />
      ))}
    </div>
  ) : (
    <p className="empty">Заданий нет</p>
  )
}
export function Ring({ value }: { value: number }) {
  return (
    <div
      className="ring"
      style={{
        background:
          'conic-gradient(var(--green) ' + value + '%, var(--line) 0)',
      }}
    >
      <strong>{value}%</strong>
    </div>
  )
}
