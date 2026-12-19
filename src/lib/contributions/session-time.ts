export function parseClockTime(value: string) {
  const match = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(value);
  if (!match) {
    return null;
  }
  return Number(match[1]) * 60 + Number(match[2]);
}

export function getContributionDurationMinutes(
  timeIn: string,
  timeOut: string,
) {
  const start = parseClockTime(timeIn);
  const end = parseClockTime(timeOut);
  return start === null || end === null ? null : end - start;
}
