"use server"

import { refresh, updateTag } from "next/cache"

/** 시트 캐시를 현재 화면에서 바로 비운다. */
export async function reloadSchedule() {
  updateTag("schedule")
  refresh()
}
