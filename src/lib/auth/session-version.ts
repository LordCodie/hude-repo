export function isSessionVersionCurrent(
  tokenVersion: unknown,
  databaseVersion: number,
) {
  return tokenVersion === databaseVersion;
}
