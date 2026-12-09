"use client"

import { cn } from "@/lib/utils"
import {
  compareEvents,
  departmentDotClass,
  monthDays,
  timeLabel,
  toDateKey,
} from "@/lib/schedule"
import type { ScheduleEvent } from "@/lib/types"
import { Badge } from "@/components/ui/badge"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"

const WEEKDAYS = ["월", "화", "수", "목", "금", "토", "일"]
const VISIBLE_EVENTS = 2

type MonthCalendarProps = {
  monthKey: string
  todayKey: string
  selectedKey: string
  events: ScheduleEvent[]
  onSelect: (dateKey: string) => void
}

export function MonthCalendar({
  monthKey,
  todayKey,
  selectedKey,
  events,
  onSelect,
}: MonthCalendarProps) {
  const days = monthDays(monthKey)
  const [year, month] = monthKey.split("-").map(Number)

  return (
    <div className="overflow-hidden rounded-2xl bg-border ring-1 ring-foreground/10">
      <div className="grid grid-cols-7 gap-px">
        {WEEKDAYS.map((label, index) => (
          <div
            key={label}
            className={cn(
              "bg-muted px-2 py-2 text-center text-xs font-medium",
              index >= 5 ? "text-muted-foreground" : "text-foreground"
            )}
          >
            {label}
          </div>
        ))}
        {days.map((day) => {
          const dateKey = toDateKey(day)
          const inMonth =
            day.getFullYear() === year && day.getMonth() === month - 1
          const dayEvents = events
            .filter((event) => event.date === dateKey)
            .sort(compareEvents)
          const hiddenCount = Math.max(0, dayEvents.length - VISIBLE_EVENTS)
          const isToday = dateKey === todayKey
          const isSelected = dateKey === selectedKey
          const isWeekend = day.getDay() === 0 || day.getDay() === 6
          const label = `${day.getMonth() + 1}월 ${day.getDate()}일, 일정 ${dayEvents.length}건`

          return (
            <div
              key={dateKey}
              role="button"
              tabIndex={0}
              aria-label={label}
              aria-pressed={isSelected}
              onClick={() => onSelect(dateKey)}
              onKeyDown={(event) => {
                if (event.key === "Enter" || event.key === " ") {
                  event.preventDefault()
                  onSelect(dateKey)
                }
              }}
              className={cn(
                "flex min-h-28 cursor-pointer flex-col gap-1 bg-card p-1.5 text-left outline-none focus-visible:relative focus-visible:z-10 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset sm:min-h-36 sm:p-2",
                !inMonth && "bg-muted/60",
                isSelected && "relative z-10 ring-2 ring-primary ring-inset"
              )}
            >
              <div className="flex items-center justify-between">
                <span
                  className={cn(
                    "inline-flex size-6 items-center justify-center rounded-full text-xs font-medium",
                    isToday && "bg-primary text-primary-foreground",
                    !isToday && (isWeekend || !inMonth) && "text-muted-foreground"
                  )}
                >
                  {day.getDate()}
                </span>
              </div>
              <div className="flex flex-col gap-1">
                {dayEvents.slice(0, VISIBLE_EVENTS).map((item) => (
                  <Tooltip key={item.id}>
                    <TooltipTrigger asChild>
                      <div
                        className={cn(
                          "flex min-w-0 items-center gap-1 rounded-md px-1 py-0.5 text-[11px] leading-tight",
                          item.done
                            ? "text-muted-foreground opacity-70"
                            : "bg-muted/80 text-foreground"
                        )}
                      >
                        <span
                          className={cn(
                            "size-1.5 shrink-0 rounded-full",
                            departmentDotClass(item.department)
                          )}
                        />
                        {item.allDay ? (
                          <Badge
                            variant="secondary"
                            className="h-4 shrink-0 px-1 text-[10px]"
                          >
                            종일
                          </Badge>
                        ) : (
                          <span className="shrink-0 tabular-nums text-muted-foreground">
                            {timeLabel(item)}
                          </span>
                        )}
                        <span className="truncate">{item.title}</span>
                      </div>
                    </TooltipTrigger>
                    <TooltipContent>
                      {timeLabel(item)} {item.title}
                    </TooltipContent>
                  </Tooltip>
                ))}
                {hiddenCount > 0 ? (
                  <span className="px-1 text-[11px] text-muted-foreground">
                    +{hiddenCount}
                  </span>
                ) : null}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
