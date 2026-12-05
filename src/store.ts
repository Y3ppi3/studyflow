import { create } from 'zustand'
import {
  day,
  fetchDemo,
  subjects,
  schema,
  seed,
  type Data,
  type Homework,
} from './services/diary'
const key = 'studyflow.v1'
let initial = seed(),
  warning = ''
try {
  const raw = localStorage.getItem(key)
  if (raw) {
    initial = schema.parse(JSON.parse(raw))
  }
} catch {
  warning = 'Данные дневника восстановлены из демонабора.'
}
export type SyncState = 'idle' | 'loading' | 'error'
interface Store {
  data: Data
  syncState: SyncState
  message: string
  save: (patch: Partial<Data>, msg?: string) => void
  edit: (id: string, p: Partial<Homework>) => void
  sync: () => Promise<void>
  clear: () => void
}
export const useDiary = create<Store>((set, get) => ({
  data: initial,
  syncState: 'idle',
  message: warning,
  clear: () => set({ message: '' }),
  save: (patch, msg = '') => {
    const data = { ...get().data, ...patch }
    try {
      localStorage.setItem(key, JSON.stringify(data))
      set({ data, message: msg })
    } catch {
      set({
        data,
        message:
          'Хранилище недоступно. Изменения действуют до закрытия страницы.',
      })
    }
  },
  edit: (id, p) =>
    get().save(
      {
        tasks: get().data.tasks.map((t) => (t.id === id ? { ...t, ...p } : t)),
      },
      'Задание обновлено',
    ),
  sync: async () => {
    if (get().syncState === 'loading') return
    set({ syncState: 'loading' })
    try {
      const incoming = await fetchDemo()
      const { tasks, alerts, settings, session } = get().data
      if (!session) {
        set({ syncState: 'idle' })
        return
      }
      const last = new Date().toISOString()
      const additions = incoming.filter(
        (item) => !tasks.some((task) => task.id === item.id),
      )
      const merged = [...tasks, ...additions]
      const result = additions.length
        ? 'Добавлено 1 задание по физике'
        : 'Новых заданий нет'
      const reminders = merged
        .filter((task) => !task.finished && task.due <= day(1))
        .map((task) => ({
          id: 'reminder-' + day() + '-' + task.id,
          text:
            subjects[task.subject].name +
            ' · ' +
            (task.due < day()
              ? 'Срок выполнения прошёл'
              : task.due === day()
                ? 'Сдать сегодня'
                : 'Сдать завтра') +
            ': ' +
            task.text,
          read: false,
          time: last,
        }))
        .filter((item) => !alerts.some((alert) => alert.id === item.id))
      get().save(
        {
          last,
          tasks: merged,
          alerts: settings.reminders
            ? [
                {
                  id: crypto.randomUUID(),
                  text: 'Синхронизация завершена · ' + result,
                  read: false,
                  time: last,
                },
                ...reminders,
                ...alerts,
              ]
            : alerts,
        },
        result,
      )
      set({ syncState: 'idle' })
    } catch (e) {
      set({
        syncState: 'error',
        message: e instanceof Error ? e.message : 'Ошибка подключения',
      })
    }
  },
}))
