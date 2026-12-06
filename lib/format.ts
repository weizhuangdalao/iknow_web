/** 后端时间是不带时区的 "YYYY-MM-DDTHH:mm:ss" / "YYYY-MM-DD HH:mm:ss"，
 *  直接截取日期部分，避免被浏览器时区改成前一天。 */
export function formatDotDate(value?: string | null): string {
  if (!value) return "——";
  const date = value.slice(0, 10);
  return /^\d{4}-\d{2}-\d{2}$/.test(date) ? date.replaceAll("-", ".") : date;
}

export function padIndex(value: number, size = 3): string {
  return String(value).padStart(size, "0");
}

export function shortHash(value: string, length = 6): string {
  return value.replace(/-/g, "").slice(0, length).toUpperCase();
}
