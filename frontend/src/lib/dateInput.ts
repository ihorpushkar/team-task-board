export function clampDueDateInput(value: string) {
  if (!value) {
    return "";
  }

  const segments = value.split("-");
  const year = segments[0] ?? "";

  if (year.length > 4) {
    segments[0] = year.slice(0, 4);
    return segments.join("-").slice(0, 10);
  }

  return value;
}

export function isDueDateYearValid(value: string) {
  if (!value) {
    return true;
  }

  const year = value.split("-")[0];
  return Boolean(year && year.length === 4 && /^\d{4}$/.test(year));
}
