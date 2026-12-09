import { SHEET_CSV_URL } from "@/lib/constants"
import type { ScheduleEvent } from "@/lib/types"

export class SheetError extends Error {
  constructor(message: string) {
    super(message)
    this.name = "SheetError"
  }
}

const COLUMNS = {
  date: "날짜",
  weekday: "요일",
  time: "시간",
  title: "주요 일정/내용",
  department: "담당 부서",
  done: "진행 상태 (완료 여부)",
  note: "비고",
} as const

/**
 * 따옴표 안의 쉼표와 줄바꿈을 유지하는 CSV 파서.
 * 비고 열에 쉼표가 들어 있어 단순 split 은 쓸 수 없다.
 */
export function parseCsv(text: string): string[][] {
  const source = text.replace(/^\uFEFF/, "")
  const rows: string[][] = []
  let row: string[] = []
  let cell = ""
  let inQuotes = false

  for (let index = 0; index < source.length; index += 1) {
    const char = source[index]

    if (inQuotes) {
      if (char === '"') {
        if (source[index + 1] === '"') {
          cell += '"'
          index += 1
        } else {
          inQuotes = false
        }
      } else {
        cell += char
      }
      continue
    }

    if (char === '"') {
      inQuotes = true
      continue
    }

    if (char === ",") {
      row.push(cell.trim())
      cell = ""
      continue
    }

    if (char === "\n" || char === "\r") {
      if (char === "\r" && source[index + 1] === "\n") {
        index += 1
      }
      row.push(cell.trim())
      cell = ""
      if (row.some((value) => value.length > 0)) {
        rows.push(row)
      }
      row = []
      continue
    }

    cell += char
  }

  row.push(cell.trim())
  if (row.some((value) => value.length > 0)) {
    rows.push(row)
  }

  return rows
}

function columnIndex(headers: string[], name: string) {
  const index = headers.findIndex((header) => header.trim() === name)
  if (index < 0) {
    throw new SheetError(`시트에 '${name}' 열이 없습니다.`)
  }
  return index
}

function parseDateKey(value: string) {
  const match = value.trim().match(/^(\d{4})\.\s*(\d{1,2})\.\s*(\d{1,2})\.?$/)
  if (!match) {
    return null
  }

  const year = Number(match[1])
  const month = Number(match[2])
  const day = Number(match[3])
  const date = new Date(year, month - 1, day)

  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    return null
  }

  const monthText = String(month).padStart(2, "0")
  const dayText = String(day).padStart(2, "0")
  return `${year}-${monthText}-${dayText}`
}

function parseDone(value: string) {
  const normalized = value.trim().toLowerCase()
  return (
    normalized === "true" ||
    normalized === "1" ||
    normalized === "yes" ||
    normalized === "완료"
  )
}

export function parseScheduleCsv(text: string): ScheduleEvent[] {
  const trimmed = text.trimStart()
  if (trimmed.startsWith("<")) {
    throw new SheetError(
      "시트가 공개되어 있지 않아 데이터를 읽지 못했습니다."
    )
  }

  const rows = parseCsv(text)
  if (rows.length === 0) {
    throw new SheetError("시트에 데이터가 없습니다.")
  }

  const headers = rows[0]
  const dateIndex = columnIndex(headers, COLUMNS.date)
  const weekdayIndex = columnIndex(headers, COLUMNS.weekday)
  const timeIndex = columnIndex(headers, COLUMNS.time)
  const titleIndex = columnIndex(headers, COLUMNS.title)
  const departmentIndex = columnIndex(headers, COLUMNS.department)
  const doneIndex = columnIndex(headers, COLUMNS.done)
  const noteIndex = columnIndex(headers, COLUMNS.note)

  const events: ScheduleEvent[] = []

  rows.slice(1).forEach((row, index) => {
    const date = parseDateKey(row[dateIndex] ?? "")
    const title = (row[titleIndex] ?? "").trim()
    if (!date || !title) {
      return
    }

    const time = (row[timeIndex] ?? "").trim()
    events.push({
      id: `${date}-${index}`,
      date,
      weekday: (row[weekdayIndex] ?? "").trim(),
      time,
      allDay: time === "종일",
      title,
      department: (row[departmentIndex] ?? "").trim(),
      done: parseDone(row[doneIndex] ?? ""),
      note: (row[noteIndex] ?? "").trim(),
      order: index,
    })
  })

  return events
}

export async function getSchedule(): Promise<ScheduleEvent[]> {
  const response = await fetch(SHEET_CSV_URL, {
    next: { revalidate: 60, tags: ["schedule"] },
  })

  if (!response.ok) {
    throw new SheetError(
      `시트를 불러오지 못했습니다 (${response.status}).`
    )
  }

  return parseScheduleCsv(await response.text())
}
