export function boardUserInitials(user: { firstName: string; lastName: string }) {
  const first = Array.from(user.firstName.trim())[0] ?? "";
  const last = Array.from(user.lastName.trim())[0] ?? "";
  return (first + last).toLocaleUpperCase("en-US");
}
