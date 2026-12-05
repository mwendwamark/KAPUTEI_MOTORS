export const ADMIN_NAV_ITEMS = [
  { key: "dashboard", label: "Dashboard", href: "/admin" },
  { key: "vehicles", label: "Vehicles", href: "/admin/vehicles" },
  { key: "enquiries", label: "Enquiries", href: "/admin/enquiries" },
  { key: "settings", label: "Settings", href: "/admin/settings" },
] as const;

export type AdminNavKey = (typeof ADMIN_NAV_ITEMS)[number]["key"];
