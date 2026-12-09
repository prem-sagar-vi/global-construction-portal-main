import { Badge } from "@/components/ui/badge";
import type { PayrollStatus } from "../types";

const styles: Record<PayrollStatus, string> = {
  DRAFT: "bg-slate-100 text-slate-700 hover:bg-slate-100",
  CALCULATED: "bg-blue-100 text-blue-800 hover:bg-blue-100",
  UNDER_REVIEW: "bg-amber-100 text-amber-800 hover:bg-amber-100",
  APPROVED: "bg-green-100 text-green-800 hover:bg-green-100",
  FINALIZED: "bg-emerald-100 text-emerald-800 hover:bg-emerald-100",
  CANCELLED: "bg-red-100 text-red-800 hover:bg-red-100",
};

const labels: Record<PayrollStatus, string> = {
  DRAFT: "Draft",
  CALCULATED: "Calculated",
  UNDER_REVIEW: "Under Review",
  APPROVED: "Approved",
  FINALIZED: "Finalized",
  CANCELLED: "Cancelled",
};

export function PayrollStatusBadge({ status }: { status: PayrollStatus }) {
  return <Badge className={styles[status]}>{labels[status]}</Badge>;
}
