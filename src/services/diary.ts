import { z } from 'zod'
import { addDays, format, parseISO, differenceInCalendarDays } from 'date-fns'
import { ru } from 'date-fns/locale'
export const day = (n = 0) => format(addDays(new Date(), n), 'yyyy-MM-dd')
export const pretty = (d: string, pattern = 'd MMMM') =>
  format(parseISO(d), pattern, { locale: ru })
export interface Subject {
  id: number
  name: string
  color: string
}
const names = [
  'Алгебра',
  'Геометрия',
  'Русский язык',
  'Литература',
  'Информатика',
  'Физика',
  'Химия',
  'Биология',
  'История',
  'Обществознание',
  'География',
  'Английский язык',
]
export const subjects: Subject[] = names.map((name, id) => ({
  id,
  name,
  color: [
    '#9470bb',
    '#5783a0',
    '#bd704e',
    '#95834b',
    '#547f91',
    '#548a7a',
    '#8974ad',
    '#738c46',
    '#af715c',
    '#637fb0',
    '#538c9b',
    '#b86d90',
  ][id],
}))
const assignments = [
  [
    'Решить квадратные уравнения № 245–250',
    'Построить графики трёх функций',
    'Разложить многочлены на множители',
  ],
  [
    'Доказать признаки подобия треугольников',
    'Вычислить площадь трапеции № 18',
    'Начертить вписанные углы',
  ],
  [
    'Выполнить упражнение № 132 о причастиях',
    'Разобрать пять сложных предложений',
    'Подготовить словарный диктант',
  ],
  [
    'Прочитать главу «Бэла»',
    'Составить характеристику Печорина',
    'Выучить стихотворение Лермонтова',
  ],
  [
    'Найти максимальный элемент массива',
    'Составить таблицу истинности',
    'Написать алгоритм сортировки',
  ],
  [
    'Изучить § 18 и решить задачи № 3 и 5',
    'Построить график движения',
    'Рассчитать сопротивление цепи',
  ],
  [
    'Уравнять реакции из § 12',
    'Записать формулы оксидов',
    'Сравнить свойства кислот',
  ],
  [
    'Подписать части клетки на схеме',
    'Описать этапы митоза',
    'Сравнить виды тканей',
  ],
  [
    'Ответить на вопросы к § 12',
    'Составить хронологию реформ',
    'Подготовить сообщение о земствах',
  ],
  [
    'Разобрать примеры социальных норм',
    'Составить план по теме «Государство»',
    'Привести примеры прав граждан',
  ],
  [
    'Нанести реки на контурную карту',
    'Сравнить климатические зоны',
    'Описать природные ресурсы Урала',
  ],
  [
    'Написать письмо другу по образцу',
    'Повторить неправильные глаголы',
    'Прочитать текст и ответить на вопросы',
  ],
]
const date = z.iso.date(),
  stamp = z.iso.datetime()
export const priorities = ['Низкий', 'Обычный', 'Высокий'] as const
const hw = z.object({
  id: z.string(),
  subject: z.number().int().min(0).max(11),
  text: z.string(),
  due: date,
  received: date,
  status: z.enum(['Не выполнено', 'В процессе', 'Выполнено']),
  priority: z.enum(priorities),
  note: z.string(),
  finished: date.nullable(),
})
export type Homework = z.infer<typeof hw>
export type HomeworkStatus = Homework['status'] | 'Просрочено'
export type HomeworkPriority = Homework['priority']
const notice = z.object({
  id: z.string(),
  text: z.string(),
  read: z.boolean(),
  time: stamp,
})
export type Notification = z.infer<typeof notice>
const settings = z.object({ dark: z.boolean(), reminders: z.boolean() })
export type UserSettings = z.infer<typeof settings>
export interface User {
  name: string
  grade: string
  school: string
}
export const user: User = {
  name: 'Саша Миронов',
  grade: '9 Б',
  school: 'Учебный лицей № 17',
}
export const schema = z.object({
  tasks: z.array(hw),
  alerts: z.array(notice),
  settings,
  session: z.boolean(),
  last: stamp.nullable(),
})
export type Data = z.infer<typeof schema>
export function seed(): Data {
  const tasks = Array.from({ length: 36 }, (_, i): Homework => {
    const past = i >= 24,
      offset = past
        ? -(i % 7)
        : [
            -1, 0, 0, 1, 2, 3, 4, 5, 1, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16,
            17, 18, 19, 20,
          ][i]
    return {
      id: 'hw-' + i,
      subject: i % 12,
      text: assignments[i % 12][Math.floor(i / 12)],
      due: day(offset),
      received: day(Math.min(offset - 2, -1)),
      priority: priorities[(i + 2) % 3],
      status: past ? 'Выполнено' : i % 4 === 1 ? 'В процессе' : 'Не выполнено',
      finished: past ? day(offset) : null,
      note: '',
    }
  })
  return {
    tasks,
    session: false,
    last: null,

    settings: { dark: false, reminders: true },
    alerts: [
      'Алгебра · Срок выполнения прошёл',
      'Геометрия · Задание на сегодня',
      'Литература · Сдать завтра',
      'Информатика · Получено задание',
    ].map((text, i) => ({
      id: 'notice-' + i,
      text,
      read: false,
      time: new Date().toISOString(),
    })),
  }
}
export const status = (t: Homework): HomeworkStatus =>
  t.status !== 'Выполнено' && t.due < day() ? 'Просрочено' : t.status
export function group(t: Homework) {
  if (t.status === 'Выполнено') return 'Выполненные'
  const n = differenceInCalendarDays(parseISO(t.due), new Date())
  return n < 0
    ? 'Просроченные'
    : (['Сегодня', 'Завтра', 'Послезавтра'][n] ?? 'Предстоящие')
}
export const pause = (ms: number) =>
  new Promise((resolve) => setTimeout(resolve, ms))
export async function fetchDemo() {
  await pause(700)
  if (!navigator.onLine)
    throw Error('Нет соединения. Повторите синхронизацию после подключения.')
  const physics: Homework = {
    id: 'physics-circuit',
    subject: 5,
    text: 'Начертить схему цепи и вычислить силу тока по закону Ома',
    due: day(1),
    received: day(),
    status: 'Не выполнено',
    priority: 'Обычный',
    note: '',
    finished: null,
  }
  return [physics]
}

// Оценки соответствуют порядку упражнений в исходном наборе.
const minutesById = new Map<string, number>(
  [
    35, 30, 20, 45, 30, 40, 20, 15, 25, 20, 30, 25, 30, 20, 35, 45, 20, 25, 15,
    25, 30, 30, 20, 20, 20, 15, 15, 35, 45, 30, 25, 20, 40, 15, 25, 30,
  ].map((minutes, index) => ['hw-' + index, minutes]),
)
minutesById.set('physics-circuit', 25)
export const estimateMinutes = (task: Homework) =>
  minutesById.get(task.id) ?? 30

const plural = new Intl.PluralRules('ru')
export function counted(n: number, one: string, few: string, many: string) {
  const form = plural.select(n)
  return n + ' ' + (form === 'one' ? one : form === 'few' ? few : many)
}
export function deadlineLabel(task: Homework) {
  const days = differenceInCalendarDays(parseISO(task.due), new Date())
  if (days === 0) return 'Сдать сегодня'
  if (days === 1) return 'Сдать завтра'
  const interval = counted(Math.abs(days), 'день', 'дня', 'дней')
  if (days < 0) return 'Просрочено на ' + interval
  return (plural.select(days) === 'one' ? 'Остался ' : 'Осталось ') + interval
}
