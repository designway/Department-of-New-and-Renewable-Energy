import type { Role } from "./mock-data";

/** Portal pages that each role can open. The first match applies, and a page that is not in the list is closed. */
const rules: [path: string, roles: Role[]][] = [
  ["/portal/dashboard", ["applicant", "officer", "admin", "installer"]],
  ["/portal/no-access", ["applicant", "officer", "admin", "installer"]],
  ["/portal/admin", ["admin"]],
  ["/portal/applications/new", ["applicant"]],
  ["/portal/applications", ["applicant", "officer", "admin"]],
  ["/portal/review", ["officer"]],
  ["/portal/sanctions", ["applicant", "admin"]],
  ["/portal/clearances/new", ["applicant"]],
  ["/portal/clearances", ["applicant", "officer", "admin"]],
  ["/portal/inspections", ["installer", "officer", "admin"]],
  ["/portal/installers", ["installer", "officer", "admin"]],
  ["/portal/grievances", ["officer", "admin"]],
];

export const canOpen = (role: Role, path: string) =>
  rules.find(([p]) => path === p || path.startsWith(`${p}/`))?.[1].includes(role) ?? false;
