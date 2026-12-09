import { Badge } from "@/components/ui/badge";
import type { AttendanceStatus } from "../types";

const statusStyles: Record<AttendanceStatus, string> = {
  PRESENT: "bg-green-100 text-green-800 hover:bg-green-100",
  ABSENT: "bg-red-100 text-red-800 hover:bg-red-100",
  HALF_DAY: "bg-amber-100 text-amber-800 hover:bg-amber-100",
  LEAVE: "bg-blue-100 text-blue-800 hover:bg-blue-100",
  HOLIDAY: "bg-purple-100 text-purple-800 hover:bg-purple-100",
  WEEK_OFF: "bg-slate-100 text-slate-700 hover:bg-slate-100",
};

const statusLabels: Record<AttendanceStatus, string> = {
  PRESENT: "Present",
  ABSENT: "Absent",
  HALF_DAY: "Half Day",
  LEAVE: "Leave",
  HOLIDAY: "Holiday",
  WEEK_OFF: "Week Off",
};

interface AttendanceStatusBadgeProps {
  status: AttendanceStatus;
}

export function AttendanceStatusBadge({ status }: AttendanceStatusBadgeProps) {
  return <Badge className={statusStyles[status]}>{statusLabels[status]}</Badge>;
}
