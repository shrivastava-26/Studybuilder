export const Role = {
  ADMIN:  'ADMIN',
  VIEWER: 'VIEWER',
} as const;

export type Role = (typeof Role)[keyof typeof Role];

/** Returns true if the role has write access. */
export const canWrite = (role: string): boolean => role === Role.ADMIN;

/** Returns true if the role has read access (all authenticated roles). */
export const canRead = (role: string): boolean =>
  role === Role.ADMIN || role === Role.VIEWER;
