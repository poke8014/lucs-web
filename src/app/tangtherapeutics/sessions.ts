// Prices and lengths, shared by the page copy and the booking embed.
// `minutes` is hands-on massage time. `bookedMinutes` is the Cal.com duration,
// which also covers intake and setup; it must match a duration on the event type.
export const SESSIONS = [
  { minutes: 60, bookedMinutes: 75, price: 70 },
  { minutes: 75, bookedMinutes: 90, price: 80 },
] as const

// One Cal.com event type per schedule (weekdays and weekends).
export const SCHEDULES = [
  { slug: 'weekdaymassage', label: 'Weekdays', days: 'Monday – Friday', hours: '5:30 pm – 8:30 pm' },
  { slug: 'weekendmassage', label: 'Weekends', days: 'Saturday – Sunday', hours: '9:00 am – 6:00 pm' },
] as const
