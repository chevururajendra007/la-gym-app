export const ADMIN_ROLES = ["ADMIN", "GYM_ADMIN", "SUPER_ADMIN"] as const;
export const STAFF_ROLES = ["ADMIN", "GYM_ADMIN", "SUPER_ADMIN", "TRAINER"] as const;

export function isAdminRole(role: string) {
  return (ADMIN_ROLES as readonly string[]).includes(role);
}

export function isStaffRole(role: string) {
  return (STAFF_ROLES as readonly string[]).includes(role);
}

export function homeForRole(role: string) {
  if (role === "TRAINER") return "/trainer";
  if (isAdminRole(role)) return "/admin";
  return "/app";
}

export function roleLabel(role: string) {
  if (role === "SUPER_ADMIN") return "Super Admin";
  if (role === "GYM_ADMIN" || role === "ADMIN") return "Gym Admin";
  if (role === "TRAINER") return "Trainer";
  return "Member";
}
