"use client"

import { RefreshCw } from "lucide-react"
import { useTransition } from "react"

import { reloadSchedule } from "@/app/actions"
import { Button } from "@/components/ui/button"

export function ReloadButton() {
  const [pending, startTransition] = useTransition()

  return (
    <Button
      type="button"
      variant="outline"
      disabled={pending}
      onClick={() => {
        startTransition(async () => {
          await reloadSchedule()
        })
      }}
    >
      <RefreshCw className={pending ? "animate-spin" : undefined} />
      {pending ? "불러오는 중" : "시트 다시 불러오기"}
    </Button>
  )
}
