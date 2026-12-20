import { ALARM_DURATION, playAlarm, triggerVibration } from '../lib/alarm'

export const alarm = $state({ on: false })

/** Alarme anti-triche (son, vibration, flash) puis `onDone` ; ignorée si une alarme sonne déjà. */
export function ring(onDone: () => void): void {
  if (alarm.on) return
  alarm.on = true
  triggerVibration()
  playAlarm(ALARM_DURATION)
  setTimeout(() => {
    alarm.on = false
    onDone()
  }, ALARM_DURATION)
}
