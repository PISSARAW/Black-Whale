const labels: Record<string, string> = {
  Day: 'اليوم',
  Monday: 'الإثنين',
  Tuesday: 'الثلاثاء',
  Wednesday: 'الأربعاء',
  Thursday: 'الخميس',
  Friday: 'الجمعة',
  Saturday: 'السبت',
  Sunday: 'الأحد',
}
export function arabicHour(hour: string) {
  return hour.replace(/[a-z]+/gi, (word) => labels[word] ?? word)
}
