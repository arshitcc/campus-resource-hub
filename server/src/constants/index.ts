export const UserRolesEnum = {
  ADMIN: "ADMIN",
  USER: "USER",
} as const;

export const UserAuthType = {
  CREDENTIALS: "CREDENTIALS",
} as const;

export const AvailableUserRoles = Object.values(UserRolesEnum);
export const AvailableAuthTypes = Object.values(UserAuthType);

export type AvailableUserRoles = (typeof AvailableUserRoles)[number];
export type AvailableAuthTypes = (typeof AvailableAuthTypes)[number];
