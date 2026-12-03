export type Role = "USER" | "STORE_ADMIN" | "SUPER_ADMIN";

export const ADMIN_ROLES: Role[] = ["SUPER_ADMIN", "STORE_ADMIN"];

export type User = {
  id: string;
  email: string;
  name: string | null;
  avatarUrl: string | null;
  role: Role;
  isVerified: boolean;
  store: { id: string; name: string } | null;
};

export const ROLE_LABEL: Record<Role, string> = {
  USER: "User",
  STORE_ADMIN: "Store Admin",
  SUPER_ADMIN: "Super Admin",
};
