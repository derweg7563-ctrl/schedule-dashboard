import { NoteText } from "@/components/note-text"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ScrollArea } from "@/components/ui/scroll-area"
import { cn } from "@/lib/utils"
import {
  compareEvents,
  departmentDotClass,
  departmentLabel,
  formatDayLabel,
  timeLabel,
} from "@/lib/schedule"
import type { ScheduleEvent } from "@/lib/types"

type DayAgendaProps = {
  dateKey: string
  events: ScheduleEvent[]
  className?: string
}

export function DayAgenda({ dateKey, events, className }: DayAgendaProps) {
  const sorted = [...events].sort(compareEvents)
  const allDay = sorted.filter((event) => event.allDay)
  const timed = sorted.filter((event) => !event.allDay)

  return (
    <Card className={cn("w-full lg:sticky lg:top-4", className)}>
      <CardHeader>
        <CardTitle>{formatDayLabel(dateKey)}</CardTitle>
        <p className="text-sm text-muted-foreground">
          {sorted.length === 0
            ? "이 날의 일정이 없습니다."
            : `${sorted.length}건`}
        </p>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-72 lg:h-[36rem]">
          {sorted.length === 0 ? (
            <p className="rounded-xl bg-muted px-3 py-6 text-center text-sm text-muted-foreground">
              일정 없음
            </p>
          ) : (
            <div className="flex flex-col gap-4 pr-3">
              {allDay.length > 0 ? (
                <section className="flex flex-col gap-2">
                  <h3 className="text-xs font-medium text-muted-foreground">
                    하루 종일
                  </h3>
                  {allDay.map((event) => (
                    <EventBlock key={event.id} event={event} />
                  ))}
                </section>
              ) : null}
              {timed.length > 0 ? (
                <ol className="flex flex-col gap-3 border-l border-border pl-4">
                  {timed.map((event) => (
                    <li key={event.id} className="relative">
                      <span
                        className={cn(
                          "absolute top-3 -left-[1.28rem] size-2.5 rounded-full ring-2 ring-card",
                          departmentDotClass(event.department)
                        )}
                      />
                      <EventBlock event={event} />
                    </li>
                  ))}
                </ol>
              ) : null}
            </div>
          )}
        </ScrollArea>
      </CardContent>
    </Card>
  )
}

function EventBlock({ event }: { event: ScheduleEvent }) {
  return (
    <article
      className={cn(
        "rounded-xl bg-muted/60 px-3 py-2.5",
        event.done && "text-muted-foreground"
      )}
    >
      <div className="mb-1 flex flex-wrap items-center gap-2">
        <span className="text-xs font-medium tabular-nums text-muted-foreground">
          {timeLabel(event)}
        </span>
        <Badge variant={event.done ? "secondary" : "default"}>
          {event.done ? "완료" : "미완료"}
        </Badge>
      </div>
      <h3
        className={cn(
          "text-sm leading-snug font-medium",
          event.done && "font-normal text-muted-foreground"
        )}
      >
        {event.title}
      </h3>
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
        <div className="mt-2">
          <NoteText text={event.note} />
        </div>
      ) : null}
    </article>
  )
}
