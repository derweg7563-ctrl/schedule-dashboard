import { ScheduleDashboard } from "@/components/schedule-dashboard"
import { ReloadButton } from "@/components/reload-button"
import { getSchedule, SheetError } from "@/lib/sheet"
import { initialView, seoulToday } from "@/lib/schedule"

export default async function Page() {
  try {
    const events = await getSchedule()
    const view = initialView(events, seoulToday())

    return (
      <main className="min-h-svh bg-background" suppressHydrationWarning>
        <ScheduleDashboard
          events={events}
          todayKey={view.todayKey}
          initialMonth={view.monthKey}
          initialSelected={view.selectedKey}
        />
      </main>
    )
  } catch (error) {
    const message =
      error instanceof SheetError
        ? error.message
        : "시트를 불러오지 못했습니다. 잠시 후 다시 시도해 주세요."

    return (
      <main className="mx-auto flex min-h-svh max-w-lg flex-col justify-center gap-4 px-6">
        <h1 className="text-xl font-semibold">일정을 불러오지 못했습니다</h1>
        <p className="text-sm text-muted-foreground">{message}</p>
        <div>
          <ReloadButton />
        </div>
      </main>
    )
  }
}
