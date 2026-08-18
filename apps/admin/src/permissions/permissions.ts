export type UserRole =
  | "Owner"
  | "Manager"
  | "Staff";

export type AppPermission =
  // Page access
  | "view_dashboard"
  | "view_live_floor"
  | "view_bookings"
  | "view_activity"
  | "view_expenses"
  | "view_budget_settings"
  | "view_reports"
  | "view_billing"
  | "view_backup_restore"
  | "view_users"
  | "view_system_configuration"

  // Gaming operations
  | "start_session"
  | "end_session"

  // Booking operations
  | "create_booking"
  | "check_in_booking"
  | "cancel_booking"

  // Billing operations
  | "create_bill"
  | "collect_payment"
  | "apply_discount"
  | "issue_refund"

  // Expense operations
  | "create_expense"
  | "edit_expense"
  | "delete_expense"

  // Data operations
  | "export_data"

  // Administrative operations
  | "manage_users"
  | "manage_backup_restore"
  | "manage_system_configuration";

const rolePermissions: Record<
  UserRole,
  AppPermission[]
> = {
  Owner: [
    "view_dashboard",
    "view_live_floor",
    "view_bookings",
    "view_activity",
    "view_expenses",
    "view_budget_settings",
    "view_reports",
    "view_billing",
    "view_backup_restore",
    "view_users",
    "view_system_configuration",

    "start_session",
    "end_session",

    "create_booking",
    "check_in_booking",
    "cancel_booking",

    "create_bill",
    "collect_payment",
    "apply_discount",
    "issue_refund",

    "create_expense",
    "edit_expense",
    "delete_expense",

    "export_data",

    "manage_users",
    "manage_backup_restore",
    "manage_system_configuration",
  ],

  Manager: [
    "view_dashboard",
    "view_live_floor",
    "view_bookings",
    "view_activity",
    "view_expenses",
    "view_reports",
    "view_billing",

    "start_session",
    "end_session",

    "create_booking",
    "check_in_booking",
    "cancel_booking",

    "create_bill",
    "collect_payment",
    "apply_discount",

    "create_expense",
    "edit_expense",

    "export_data",
  ],

  Staff: [
    "view_dashboard",
    "view_live_floor",
    "view_bookings",
    "view_activity",
    "view_billing",

    "start_session",
    "end_session",

    "create_booking",
    "check_in_booking",

    "create_bill",
    "collect_payment",
  ],
};

export function hasPermission(
  role: UserRole,
  permission: AppPermission,
): boolean {
  return rolePermissions[
    role
  ].includes(permission);
}

export function getPermissionsForRole(
  role: UserRole,
): AppPermission[] {
  return rolePermissions[role];
}