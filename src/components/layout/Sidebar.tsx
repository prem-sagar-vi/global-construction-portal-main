import {
  LayoutDashboard,
  Users,
  ClipboardCheck,
  WalletCards,
  Landmark,
  Building2,
  FileText,
  FolderOpen,
  Settings,
  X,
} from "lucide-react";
import { Link, NavLink } from "react-router-dom";

const navigation = [
  {
    label: "Dashboard",
    icon: LayoutDashboard,
    href: "/app/dashboard",
  },
  {
    label: "Employees",
    icon: Users,
    href: "/app/employees",
  },
  {
    label: "Attendance",
    icon: ClipboardCheck,
    href: "/app/attendance",
  },
  {
    label: "Payroll",
    icon: WalletCards,
    href: "/app/payroll",
  },
  {
    label: "Advances",
    icon: Landmark,
    href: "/app/advances",
  },
  {
    label: "PF / ESIC",
    icon: FileText,
    href: "/app/statutory",
  },
  {
    label: "Sites & Plants",
    icon: Building2,
    href: "/app/sites",
  },
  {
    label: "Reports",
    icon: FileText,
    href: "/app/reports",
  },
  {
    label: "Documents",
    icon: FolderOpen,
    href: "/app/documents",
  },
  {
    label: "Settings",
    icon: Settings,
    href: "/app/settings",
  },
];

type SidebarProps = {
  isOpen: boolean;
  onClose: () => void;
};

export function Sidebar({ isOpen, onClose }: SidebarProps) {
  return (
    <>
      <aside
        className={[
          "fixed inset-y-0 left-0 z-40 flex w-60 -translate-x-full flex-col border-r bg-white transition-transform duration-200 md:static md:translate-x-0",
          isOpen ? "translate-x-0" : "",
        ].join(" ")}
      >
        <div className="flex items-center justify-between border-b px-4 py-5">
          <Link
            to="/app/home"
            onClick={onClose}
            aria-label="Global Construction home"
            className="flex items-center gap-3 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3E8828]"
          >
            <img
              src="/company-logo.svg"
              alt=""
              className="h-10 w-14 shrink-0 object-contain"
            />
            <span className="text-left text-sm font-bold leading-tight text-[#15324A]">
              M/s Global Construction
            </span>
          </Link>

          <button
            type="button"
            className="inline-flex h-8 w-8 items-center justify-center rounded-md text-slate-500 md:hidden"
            aria-label="Close menu"
            onClick={onClose}
          >
            <X size={18} />
          </button>
        </div>

        <div className="border-b px-4 pb-4 pt-3 text-xs text-gray-500">
          Contractor: Manoj
        </div>

        <nav className="flex-1 space-y-1 p-3">
          {navigation.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.href}
                to={item.href}
                onClick={onClose}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition ${
                    isActive
                      ? "bg-[#EAF3E7] font-medium text-[#347321]"
                      : "text-gray-600 hover:bg-[#F6F8F7] hover:text-[#3E8828]"
                  }`
                }
              >
                <Icon size={18} />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>
      </aside>
    </>
  );
}
