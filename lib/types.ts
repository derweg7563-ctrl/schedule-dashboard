export type ScheduleEvent = {
  id: string
  /** YYYY-MM-DD */
  date: string
  /** 시트에 적힌 요일. 화면 표기는 날짜로 다시 계산한다. */
  weekday: string
  time: string
  allDay: boolean
  title: string
  department: string
  done: boolean
  note: string
  /** 시트에 나온 순서. 같은 시각이면 이 순서를 유지한다. */
  order: number
}

export type StatusFilter = "all" | "done" | "open"
