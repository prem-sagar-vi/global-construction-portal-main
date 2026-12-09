
import { Bell, Menu, Search } from "lucide-react";
import { UserProfile } from "@/features/auth/UserProfile";

type HeaderProps = {
  onMenuClick: () => void;
};

export function Header({ onMenuClick }: HeaderProps) {
  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-slate-200 bg-white px-3 sm:px-4 md:px-6">

      {/* Left section */}
      <div className="flex min-w-0 flex-1 items-center gap-3">

        <button
          type="button"
          onClick={onMenuClick}
          className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 md:hidden"
          aria-label="Toggle menu"
        >
          <Menu size={18} />
        </button>

        <div className="flex w-full max-w-[360px] items-center gap-2 rounded-lg border border-slate-200 bg-[#F6F8F7] px-3 py-2 md:w-96">
          <Search size={18} className="shrink-0 text-gray-400" />

          <input
            type="text"
            placeholder="Search employees, sites..."
            className="w-full min-w-0 bg-transparent text-sm outline-none placeholder:text-slate-400"
          />
        </div>

      </div>

      {/* Right section */}
      <div className="flex shrink-0 items-center gap-2 sm:gap-5">

        <button
          type="button"
          className="relative inline-flex h-9 w-9 items-center justify-center rounded-full transition hover:bg-slate-100"
          aria-label="Notifications"
        >
          <Bell size={20} className="text-slate-600" />

          <span className="absolute -right-1 -top-1 h-2.5 w-2.5 rounded-full bg-[#D9534F]" />
        </button>

        {/* Logged-in user profile */}
        <UserProfile />

      </div>

    </header>
  );
}
