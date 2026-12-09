import { ArrowLeft, HardHat } from "lucide-react";
import { Link } from "react-router-dom";

export function NotFoundPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#F6F8F7] px-6 py-16">
      <div className="w-full max-w-lg text-center">
        <div className="mx-auto flex size-14 items-center justify-center rounded-xl bg-[#EAF2E7] text-[#3E8828]">
          <HardHat aria-hidden="true" size={28} />
        </div>
        <p className="mt-8 text-sm font-semibold uppercase text-[#3E8828]">
          Page not found
        </p>
        <h1 className="mt-3 text-7xl font-bold text-[#18302B]">404</h1>
        <p className="mx-auto mt-4 max-w-sm text-base text-[#64736D]">
          This address doesn't lead to a page in the construction portal.
        </p>
        <Link
          to="/app/dashboard"
          className="mt-8 inline-flex items-center gap-2 rounded-md bg-[#3E8828] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#347522] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3E8828]"
        >
          <ArrowLeft aria-hidden="true" size={16} />
          Back to dashboard
        </Link>
      </div>
    </main>
  );
}
