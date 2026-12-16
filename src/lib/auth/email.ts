const allowedEmailDomains = new Set([
  "wethinkcode.co.za",
  "student.wethinkcode.co.za",
]);

export function isWeThinkCodeEmail(email: string) {
  const domain = getEmailDomain(email);
  return domain !== null && allowedEmailDomains.has(domain);
}

export function isWeThinkCodeStudentEmail(email: string) {
  return getEmailDomain(email) === "student.wethinkcode.co.za";
}

function getEmailDomain(email: string) {
  const parts = email.trim().toLowerCase().split("@");
  if (parts.length !== 2 || !parts[0] || !parts[1]) {
    return null;
  }
  return parts[1];
}
