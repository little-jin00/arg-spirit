// 10-07 为历史会话中断日。当前调查发生在打印、维护与交接资料生成后。
export const STORY_BASE_MS = Date.UTC(2024, 9, 17, 1, 0, 0)

export function storyNow (startedAt, now = Date.now()) {
  return STORY_BASE_MS + Math.max(0, now - (startedAt ?? now))
}

export function formatStoryTime (ms) {
  const d = new Date(ms + 8 * 3600 * 1000)
  const p = (n) => String(n).padStart(2, '0')
  return `${d.getUTCFullYear()}-${p(d.getUTCMonth() + 1)}-${p(d.getUTCDate())} ${p(
    d.getUTCHours()
  )}:${p(d.getUTCMinutes())}:${p(d.getUTCSeconds())}`
}
