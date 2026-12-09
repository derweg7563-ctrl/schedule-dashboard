"use client"

import { ChevronLeft, ChevronRight } from "lucide-react"
import { useEffect, useMemo, useState } from "react"

import { AgendaList } from "@/components/agenda-list"
import { DayAgenda } from "@/components/day-agenda"
import { MonthCalendar } from "@/components/month-calendar"
import { ReloadButton } from "@/components/reload-button"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { SHEET_EDIT_URL } from "@/lib/constants"
import { cn } from "@/lib/utils"
import {
  compareEvents,
  departmentDotClass,
  departmentLabel,
  formatMonthLabel,
  matchesFilters,
  preferredDay,
  shiftMonth,
} from "@/lib/schedule"
import type { ScheduleEvent, StatusFilter } from "@/lib/types"

type ScheduleDashboardProps = {
  events: ScheduleEvent[]
  todayKey: string
  initialMonth: string
  initialSelected: string
}

const STATUS_OPTIONS: { value: StatusFilter; label: string }[] = [
  { value: "all", label: "전체" },
  { value: "open", label: "미완료" },
  { value: "done", label: "완료" },
]

export function ScheduleDashboard({
  events,
  todayKey,
  initialMonth,
  initialSelected,
}: ScheduleDashboardProps) {
  const [monthKey, setMonthKey] = useState(initialMonth)
  const [selectedKey, setSelectedKey] = useState(initialSelected)
  const [department, setDepartment] = useState<string | null>(null)
  const [status, setStatus] = useState<StatusFilter>("all")
  const [query, setQuery] = useState("")
  const [tab, setTab] = useState("calendar")
  // 브라우저가 서버 HTML에 속성을 끼워 넣으면 hydration 경고가 난다. 첫 화면은 비우고 붙인 뒤에 그린다.
  const [ready, setReady] = useState(false)

  useEffect(() => {
    setReady(true)
  }, [])

  const filters = { department, status, query }
  const filtered = useMemo(
    () => events.filter((event) => matchesFilters(event, filters)),
    [events, department, status, query]
  )
  const monthEvents = useMemo(
    () => events.filter((event) => event.date.startsWith(monthKey)),
    [events, monthKey]
  )
  const filteredMonth = useMemo(
    () => filtered.filter((event) => event.date.startsWith(monthKey)),
    [filtered, monthKey]
  )
  const selectedEvents = useMemo(
    () =>
      filtered
        .filter((event) => event.date === selectedKey)
        .sort(compareEvents),
    [filtered, selectedKey]
  )
  const departments = useMemo(() => {
    const names = new Set(monthEvents.map((event) => event.department))
    // 다른 달로 옮겨도 선택한 부서가 목록에서 빠지지 않게 한다.
    if (department) {
      names.add(department)
    }
    return [...names].sort((a, b) =>
      departmentLabel(a).localeCompare(departmentLabel(b), "ko")
    )
  }, [monthEvents, department])

  const summaryEvents = useMemo(
    () =>
      monthEvents.filter((event) =>
        matchesFilters(event, { department, status: "all", query })
      ),
    [monthEvents, department, query]
  )
  const doneCount = summaryEvents.filter((event) => event.done).length

  function moveMonth(delta: number) {
    const nextMonth = shiftMonth(monthKey, delta)
    setMonthKey(nextMonth)
    setSelectedKey(preferredDay(nextMonth, filtered, todayKey))
  }

  function selectDay(dateKey: string) {
    setSelectedKey(dateKey)
    setMonthKey(dateKey.slice(0, 7))
  }

  function goToday() {
    setMonthKey(todayKey.slice(0, 7))
    setSelectedKey(todayKey)
    setTab("calendar")
  }

  function openDayFromList(dateKey: string) {
    selectDay(dateKey)
    setTab("calendar")
  }

  if (!ready) {
    return null
  }

  return (
    <Tabs
      value={tab}
      onValueChange={setTab}
      className="mx-auto flex w-full max-w-7xl flex-col gap-5 px-4 py-6 sm:px-6"
    >
      <header className="flex flex-col gap-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="max-w-2xl">
            <h1 className="text-2xl font-semibold tracking-tight">
              일정 대시보드
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              구글 시트를 직접 읽습니다. 고치면 최대 1분 안에 반영되고, 버튼으로
              바로 다시 불러올 수 있습니다.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" asChild>
              <a href={SHEET_EDIT_URL} target="_blank" rel="noreferrer">
                시트 열기
              </a>
            </Button>
            <ReloadButton />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="icon"
            aria-label="이전 달"
            onClick={() => moveMonth(-1)}
          >
            <ChevronLeft />
          </Button>
          <h2 className="min-w-36 text-center text-lg font-medium">
            {formatMonthLabel(monthKey)}
          </h2>
          <Button
            type="button"
            variant="outline"
            size="icon"
            aria-label="다음 달"
            onClick={() => moveMonth(1)}
          >
            <ChevronRight />
          </Button>
          <Button type="button" variant="secondary" onClick={goToday}>
            오늘
          </Button>
          <TabsList className="sm:ml-auto">
            <TabsTrigger value="calendar">달력</TabsTrigger>
            <TabsTrigger value="list">목록</TabsTrigger>
          </TabsList>
        </div>
      </header>

      <p className="text-sm text-muted-foreground">
        총{" "}
        <span className="font-medium text-foreground tabular-nums">
          {summaryEvents.length}
        </span>
        개 일정 중 완료{" "}
        <span className="font-medium text-foreground tabular-nums">
          {doneCount}
        </span>
        개
      </p>

      <section className="flex flex-col gap-3">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <div className="flex flex-wrap gap-2">
            {STATUS_OPTIONS.map((option) => (
              <Button
                key={option.value}
                type="button"
                size="sm"
                variant={status === option.value ? "default" : "outline"}
                aria-pressed={status === option.value}
                onClick={() => setStatus(option.value)}
              >
                {option.label}
              </Button>
            ))}
          </div>
          <Select
            value={department ?? "all"}
            onValueChange={(value) =>
              setDepartment(value === "all" ? null : value)
            }
          >
            <SelectTrigger className="w-full sm:w-52" aria-label="부서">
              <SelectValue placeholder="모든 부서" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">모든 부서</SelectItem>
              {departments.map((name) => (
                <SelectItem key={name} value={name}>
                  <span
                    className={cn(
                      "size-1.5 rounded-full",
                      departmentDotClass(name)
                    )}
                  />
                  {departmentLabel(name)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="일정, 비고 검색"
            aria-label="일정, 비고 검색"
            className="sm:ml-auto sm:max-w-xs"
          />
        </div>
      </section>

      <TabsContent value="calendar" className="mt-0">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start">
          <DayAgenda
            dateKey={selectedKey}
            events={selectedEvents}
            className="order-1 lg:order-2 lg:w-96 lg:shrink-0"
          />
          <div className="order-2 min-w-0 flex-1 lg:order-1">
            <MonthCalendar
              monthKey={monthKey}
              todayKey={todayKey}
              selectedKey={selectedKey}
              events={filtered}
              onSelect={selectDay}
            />
          </div>
        </div>
      </TabsContent>

      <TabsContent value="list" className="mt-0">
        <AgendaList events={filteredMonth} onOpenDay={openDayFromList} />
      </TabsContent>
    </Tabs>
  )
}
