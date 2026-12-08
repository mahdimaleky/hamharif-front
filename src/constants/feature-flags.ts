export const FEATURE_FLAGS = {
  /**
   * Backend Gap (Domain 5): PlayerDevice CRUD controller is not exposed in hamharif-player yet.
   * Keep personal device creation/editing behind this flag until backend support lands.
   */
  ENABLE_PERSONAL_DEVICE_CRUD:
    process.env.NEXT_PUBLIC_FEATURE_PERSONAL_DEVICES === 'true',
} as const;

