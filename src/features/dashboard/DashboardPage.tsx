import { useEffect, useState } from "react";
import { Users, UserCheck, UserX, WalletCards } from "lucide-react";

import { GlobalLoader } from "@/components/common/GlobalLoader";
import { getDashboardData } from "./api/dashboard-api";
import type { DashboardData } from "./api/dashboard-api";

function formatCurrency(value: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(value);
}

function formatDate(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? value
    : new Intl.DateTimeFormat("en-IN", { dateStyle: "medium" }).format(date);
}

function formatStatus(value: string) {
  return value
    .toLowerCase()
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

function StatCard({
  title,
  value,
  icon: Icon,
  description,
}: {
  title: string;
  value: string;
  icon: React.ElementType;
  description: string;
}) {
  return (
    <div className="rounded-xl border bg-white p-5">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-[#64736D]">{title}</p>

          <p className="mt-2 text-2xl font-bold text-[#18302B]">{value}</p>

          <p className="mt-1 text-xs text-[#64736D]">{description}</p>
        </div>

        <div className="rounded-lg bg-[#F6F8F7] p-3">
          <Icon size={20} className="text-[#3E8828]" />
        </div>
      </div>
    </div>
  );
}

export function DashboardPage() {
  const [dashboard, setDashboard] = useState<DashboardData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    let isCurrent = true;

    getDashboardData()
      .then((result) => {
        if (isCurrent) setDashboard(result);
      })
      .catch(() => {
        if (isCurrent) setLoadError(true);
      })
      .finally(() => {
        if (isCurrent) setIsLoading(false);
      });

    return () => {
      isCurrent = false;
    };
  }, [retryCount]);

  if (isLoading) {
    return <GlobalLoader label="Loading dashboard" />;
  }

  if (loadError || !dashboard) {
    return (
      <div role="alert" className="space-y-3 p-6">
        <p className="text-sm text-red-700">Could not load dashboard data.</p>
        <button
          type="button"
          className="text-sm font-medium text-[#3E8828] underline"
          onClick={() => {
            setLoadError(false);
            setIsLoading(true);
            setRetryCount((count) => count + 1);
          }}
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#18302B]">Dashboard</h1>

        <p className="mt-1 text-sm text-[#64736D]">
          {dashboard.contractorName} · Workforce overview as of{" "}
          {formatDate(dashboard.asOf)}
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Employees"
          value={dashboard.summary.totalEmployees.toLocaleString("en-IN")}
          description="Active workforce"
          icon={Users}
        />

        <StatCard
          title="Present Today"
          value={dashboard.summary.presentToday.toLocaleString("en-IN")}
          description={`${dashboard.summary.totalEmployees ? Math.round((dashboard.summary.presentToday / dashboard.summary.totalEmployees) * 100) : 0}% of workforce`}
          icon={UserCheck}
        />

        <StatCard
          title="Absent Today"
          value={dashboard.summary.absentToday.toLocaleString("en-IN")}
          description="Needs attention"
          icon={UserX}
        />

        <StatCard
          title="Payroll"
          value={formatCurrency(dashboard.payrollStatus.amount)}
          description={dashboard.payrollStatus.month}
          icon={WalletCards}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-xl border bg-white p-6">
          <h2 className="font-semibold text-[#18302B]">Today's Attendance</h2>

          <div className="mt-5 space-y-4">
            <SummaryRow
              label="Present"
              value={dashboard.attendanceSummary.present.toLocaleString(
                "en-IN",
              )}
            />
            <SummaryRow
              label="Absent"
              value={dashboard.attendanceSummary.absent.toLocaleString("en-IN")}
            />
            <SummaryRow
              label="Half Day"
              value={dashboard.attendanceSummary.halfDay.toLocaleString(
                "en-IN",
              )}
            />
            <SummaryRow
              label="Leave"
              value={dashboard.attendanceSummary.leave.toLocaleString("en-IN")}
            />
          </div>
        </div>

        <div className="rounded-xl border bg-white p-6">
          <h2 className="font-semibold text-[#18302B]">Workforce by Site</h2>

          <div className="mt-5 space-y-4">
            {dashboard.workforceBySite.map((site) => (
              <SummaryRow
                key={site.siteId}
                label={site.siteName}
                value={site.employeeCount.toLocaleString("en-IN")}
              />
            ))}
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-xl border bg-white p-6">
          <h2 className="font-semibold text-[#18302B]">Pending Actions</h2>

          <div className="mt-5 space-y-3">
            <SummaryRow
              label="Attendance corrections"
              value={dashboard.pendingActions.attendanceCorrections.toLocaleString(
                "en-IN",
              )}
            />
            <SummaryRow
              label="Advance requests"
              value={dashboard.pendingActions.advanceRequests.toLocaleString(
                "en-IN",
              )}
            />
            <SummaryRow
              label="Documents pending"
              value={dashboard.pendingActions.documentsPending.toLocaleString(
                "en-IN",
              )}
            />
          </div>
        </div>

        <div className="rounded-xl border bg-white p-6">
          <h2 className="font-semibold text-[#18302B]">Payroll Status</h2>

          <div className="mt-5">
            <p className="text-sm text-[#64736D]">
              {dashboard.payrollStatus.month}
            </p>

            <div className="mt-3 inline-flex rounded-full bg-orange-50 px-3 py-1 text-xs font-medium text-orange-700">
              {formatStatus(dashboard.payrollStatus.status)}
            </div>

            <button className="mt-5 block rounded-lg bg-[#3E8828] px-4 py-2 text-sm font-medium text-white hover:bg-[#347522]">
              Continue Payroll
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function SummaryRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between border-b pb-3 last:border-0">
      <span className="text-sm text-[#64736D]">{label}</span>

      <span className="text-sm font-semibold text-[#18302B]">{value}</span>
    </div>
  );
}
