import {
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  startOfMonth,
  startOfWeek,
} from "date-fns"
import { ko } from "date-fns/locale"

import type { ScheduleEvent, StatusFilter } from "@/lib/types"

const DEPARTMENT_DOTS = [
  "bg-chart-1",
  "bg-chart-2",
  "bg-chart-3",
  "bg-chart-4",
  "bg-chart-5",
] as const

export function seoulToday(now = new Date()) {
  const key = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Seoul",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now)

  return parseDateKey(key)
}

export function parseDateKey(dateKey: string) {
  const [year, month, day] = dateKey.split("-").map(Number)
  return new Date(year, month - 1, day)
}

export function toDateKey(date: Date) {
  const month = String(date.getMonth() + 1).padStart(2, "0")
  const day = String(date.getDate()).padStart(2, "0")
  return `${date.getFullYear()}-${month}-${day}`
}

export function toMonthKey(date: Date) {
  return toDateKey(date).slice(0, 7)
}

export function shiftMonth(monthKey: string, delta: number) {
  const [year, month] = monthKey.split("-").map(Number)
  return toMonthKey(new Date(year, month - 1 + delta, 1))
}

export function formatMonthLabel(monthKey: string) {
  return format(parseDateKey(`${monthKey}-01`), "yyyy년 M월", { locale: ko })
}

export function formatDayLabel(dateKey: string) {
  return format(parseDateKey(dateKey), "M월 d일 EEEE", { locale: ko })
}

export function formatDayShort(dateKey: string) {
  return format(parseDateKey(dateKey), "M월 d일", { locale: ko })
}

export function departmentLabel(department: string) {
  const trimmed = department.trim()
  if (!trimmed || trimmed === "-") {
    return "미지정"
  }
  return trimmed
}

export function departmentDotClass(department: string) {
  let hash = 0
  for (const char of department) {
    hash = (hash * 31 + char.charCodeAt(0)) >>> 0
  }
  return DEPARTMENT_DOTS[hash % DEPARTMENT_DOTS.length]
}

export function timeMinutes(event: ScheduleEvent) {
  if (event.allDay) {
    return -1
  }

  const match = event.time.match(/^(\d{1,2}):(\d{2})/)
  if (!match) {
    return 24 * 60
  }

  return Number(match[1]) * 60 + Number(match[2])
}

export function timeLabel(event: ScheduleEvent) {
  if (event.allDay) {
    return "종일"
  }
  if (!event.time) {
    return "시간 미정"
  }
  return event.time
}

export function compareEvents(a: ScheduleEvent, b: ScheduleEvent) {
  if (a.date !== b.date) {
    return a.date.localeCompare(b.date)
  }

  const timeGap = timeMinutes(a) - timeMinutes(b)
  if (timeGap !== 0) {
    return timeGap
  }

  return a.order - b.order
}

export function matchesFilters(
  event: ScheduleEvent,
  filters: {
    department: string | null
    status: StatusFilter
    query: string
  }
) {
  if (filters.department && event.department !== filters.department) {
    return false
  }

  if (filters.status === "done" && !event.done) {
    return false
  }

  if (filters.status === "open" && event.done) {
    return false
  }

  const query = filters.query.trim().toLowerCase()
  if (!query) {
    return true
  }

  return (
    event.title.toLowerCase().includes(query) ||
    event.note.toLowerCase().includes(query)
  )
}

export function monthDays(monthKey: string) {
  const cursor = parseDateKey(`${monthKey}-01`)
  const start = startOfWeek(startOfMonth(cursor), { weekStartsOn: 1 })
  const end = endOfWeek(endOfMonth(cursor), { weekStartsOn: 1 })
  return eachDayOfInterval({ start, end })
}

export function preferredDay(
  monthKey: string,
  events: ScheduleEvent[],
  todayKey: string
) {
  if (todayKey.startsWith(monthKey)) {
    return todayKey
  }

  const first = events
    .filter((event) => event.date.startsWith(monthKey))
    .sort(compareEvents)[0]

  return first?.date ?? `${monthKey}-01`
}

export function initialView(events: ScheduleEvent[], today: Date) {
  const todayKey = toDateKey(today)
  const hasToday = events.some((event) => event.date === todayKey)
  const latest = [...events].sort(compareEvents).at(-1)
  const monthKey =
    hasToday || !latest ? toMonthKey(today) : latest.date.slice(0, 7)

  return {
    todayKey,
    monthKey,
    selectedKey: preferredDay(monthKey, events, todayKey),
  }
}

export function groupByDate(events: ScheduleEvent[]) {
  const groups: { date: string; events: ScheduleEvent[] }[] = []

  for (const event of [...events].sort(compareEvents)) {
    const last = groups.at(-1)
    if (!last || last.date !== event.date) {
      groups.push({ date: event.date, events: [event] })
    } else {
      last.events.push(event)
    }
  }

  return groups
}
