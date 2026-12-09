import { Badge } from "@/components/ui/badge";
import type { AdvanceStatus } from "../types";

const statusStyles: Record<AdvanceStatus, string> = {
  REQUESTED: "bg-amber-50 text-amber-800 hover:bg-amber-50",
  APPROVED: "bg-blue-50 text-blue-800 hover:bg-blue-50",
  DISBURSED: "bg-green-50 text-green-800 hover:bg-green-50",
  REJECTED: "bg-red-50 text-red-800 hover:bg-red-50",
};

const statusLabels: Record<AdvanceStatus, string> = {
  REQUESTED: "Requested",
  APPROVED: "Approved",
  DISBURSED: "Disbursed",
  REJECTED: "Rejected",
};

export function AdvanceStatusBadge({ status }: { status: AdvanceStatus }) {
  return <Badge className={statusStyles[status]}>{statusLabels[status]}</Badge>;
}
