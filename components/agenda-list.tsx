"use client"

import { NoteText } from "@/components/note-text"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import {
  departmentDotClass,
  departmentLabel,
  formatDayLabel,
  groupByDate,
  timeLabel,
} from "@/lib/schedule"
import type { ScheduleEvent } from "@/lib/types"

type AgendaListProps = {
  events: ScheduleEvent[]
  onOpenDay: (dateKey: string) => void
}

export function AgendaList({ events, onOpenDay }: AgendaListProps) {
  const groups = groupByDate(events)

  if (groups.length === 0) {
    return (
      <p className="rounded-2xl bg-muted px-4 py-10 text-center text-sm text-muted-foreground">
        이 조건에 맞는 일정이 없습니다.
      </p>
    )
  }

  return (
    <div className="flex flex-col gap-6">
      {groups.map((group) => (
        <section key={group.date} className="flex flex-col gap-2">
          <div className="flex items-center justify-between gap-3">
            <h3 className="text-sm font-medium">{formatDayLabel(group.date)}</h3>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => onOpenDay(group.date)}
            >
              달력에서 보기
            </Button>
          </div>
          <ul className="overflow-hidden rounded-2xl bg-card ring-1 ring-foreground/10">
            {group.events.map((event) => (
              <li
                key={event.id}
                className="grid grid-cols-[4.5rem_minmax(0,1fr)] gap-3 border-b border-border px-4 py-3 last:border-b-0 sm:grid-cols-[4.5rem_minmax(0,1fr)_auto]"
              >
                <div className="pt-0.5 text-sm font-medium tabular-nums">
                  {event.allDay ? (
                    <Badge variant="secondary">종일</Badge>
                  ) : (
                    timeLabel(event)
                  )}
                </div>
                <div className="min-w-0">
                  <p
                    className={cn(
                      "text-sm leading-snug font-medium",
                      event.done && "font-normal text-muted-foreground"
                    )}
                  >
                    {event.title}
                  </p>
                  <p className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground">
                    <span
                      className={cn(
                        "size-1.5 rounded-full",
                        departmentDotClass(event.department)
                      )}
                    />
                    {departmentLabel(event.department)}
                  </p>
                  {event.note ? (
                    <div className="mt-1.5">
                      <NoteText text={event.note} />
                    </div>
                  ) : null}
                </div>
                <Badge
                  variant={event.done ? "secondary" : "default"}
                  className="col-start-2 w-fit sm:col-start-3 sm:justify-self-end"
                >
                  {event.done ? "완료" : "미완료"}
                </Badge>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  )
}
