export const adminLinks = [
  { href: "/admin", label: "Dashboard", exact: true },
  { href: "/admin/gallery", label: "Gallery", exact: false },
  { href: "/admin/winners", label: "Winners", exact: false },
  { href: "/admin/guests", label: "Guests", exact: false },
  { href: "/admin/settings", label: "Settings", exact: false },
] as const;
