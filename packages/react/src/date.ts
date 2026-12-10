/* Calendar days are handled as local Dates; these move them into and out of a time zone. */
function parts(d: Date, timeZone: string) {
  const p: Record<string, number> = {};
  for (const x of new Intl.DateTimeFormat('en-US', { timeZone, calendar: 'gregory', hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', second: 'numeric' }).formatToParts(d)) p[x.type] = Number(x.value);
  return p;
}
/** The day that `instant` falls on in `timeZone`, as a local Date at midnight. */
function toDay(instant: Date | null | undefined, timeZone?: string): any {
  if (!instant || !timeZone) return instant;
  const p = parts(instant, timeZone);
  return new Date(p.year, p.month - 1, p.day);
}
/** Midnight in `timeZone` on the calendar day of `day`. */
function fromDay(day: Date | null | undefined, timeZone?: string): any {
  if (!day || !timeZone) return day;
  const wall = Date.UTC(day.getFullYear(), day.getMonth(), day.getDate());
  let t = wall;
  // Twice: the offset at the first guess can differ from the one at midnight across a DST change.
  for (let i = 0; i < 2; i++) {
    const p = parts(new Date(t), timeZone);
    t = wall - (Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second) - t);
  }
  return new Date(t);
}
/** Applies `f` to a date or to both ends of a range. */
function eachDay(value: any, f: (d: any) => any): any {
  return value && value.start !== undefined ? { start: f(value.start), end: value.end ? f(value.end) : value.end } : value ? f(value) : value;
}
/** ISO 8601 calendar date. */
function isoDay(day: Date | null | undefined) {
  if (!day) return '';
  const two = (n: number) => (n < 10 ? '0' : '') + n;
  return day.getFullYear() + '-' + two(day.getMonth() + 1) + '-' + two(day.getDate());
}
/** First day of the week, 0 = Sunday. Monday without a locale. */
function weekStart(locale?: string): number {
  if (!locale) return 1;
  try {
    const l: any = new (Intl as any).Locale(locale);
    const info = l.getWeekInfo ? l.getWeekInfo() : l.weekInfo;
    if (info) return info.firstDay % 7;
    // Browsers without weekInfo (Firefox).
    const region = l.maximize().region;
    if (/^(US|CA|MX|BR|JP|IN|IL|ZA|PH|KR|TW|HK|PK|ID|TH|PE|CO|VE|SA)$/.test(region)) return 0;
    if (/^(AF|DZ|BH|DJ|EG|IQ|IR|JO|KW|LY|OM|QA|SD|SY)$/.test(region)) return 6;
  } catch (e) { /* an unknown tag */ }
  return 1;
}

export { eachDay, fromDay, isoDay, toDay, weekStart };
