import { matchPath } from "react-router-dom";

// Sidebar widths on large screens
export const NAV_WIDTH = 280;
export const NAV_COLLAPSED_WIDTH = 88;

export const HEADER_MOBILE = 64;
export const HEADER_DESKTOP = 80;

// Remembered between visits
export const COLLAPSE_STORAGE_KEY = "pocketgym.sidebarCollapsed";

// Main navigation (icons are Iconify names)
export const NAV = [
  {
    subheader: "Overview",
    items: [
      { title: "Dashboard", path: "/dashboard/app", icon: "eva:pie-chart-2-fill" },
      { title: "Attendance", path: "/dashboard/attendance", icon: "eva:person-done-fill" },
      { title: "Calendar", path: "/dashboard/callender", icon: "eva:calendar-fill" },
    ],
  },
  {
    subheader: "Management",
    items: [
      { title: "Members", path: "/dashboard/members", icon: "eva:people-fill" },
      { title: "Trainers", path: "/dashboard/trainers", icon: "mdi:whistle" },
      { title: "Sport types", path: "/dashboard/sportType", icon: "eva:grid-fill" },
      { title: "Payments", path: "/dashboard/payment", icon: "eva:credit-card-fill" },
      { title: "Products", path: "/dashboard/products", icon: "eva:shopping-bag-fill" },
    ],
  },
  {
    subheader: "Administration",
    adminOnly: true,
    items: [{ title: "Staff accounts", path: "/dashboard/staff", icon: "eva:person-add-fill" }],
  },
];

// Pages reachable from the account menu rather than the sidebar
const ACCOUNT_PAGES = [
  { title: "Profile", path: "/dashboard/profil" },
  { title: "Settings", path: "/dashboard/settings" },
];

export const isActivePath = (path, pathname) => !!matchPath({ path, end: false, caseSensitive: false }, pathname);

// { section, title } for the breadcrumb in the top bar
export function locate(pathname) {
  const match = NAV.flatMap((group) => group.items.map((item) => ({ section: group.subheader, title: item.title, path: item.path }))).find(
    (entry) => isActivePath(entry.path, pathname)
  );
  if (match) return { section: match.section, title: match.title };
  const account = ACCOUNT_PAGES.find((p) => isActivePath(p.path, pathname));
  if (account) return { section: "Account", title: account.title };
  return null;
}
