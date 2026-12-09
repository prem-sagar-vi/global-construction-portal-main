import { useMemo, useState } from "react";
import { Download, FileBarChart } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

import { attendanceRecords } from "@/features/attendance/mock-data";
import { payrollRecords } from "@/features/payroll/mock-data";
import { advanceRecords } from "@/features/advances/mock-data";
import { statutoryRecords } from "@/features/statutory/mock-data";
import type { ReportType } from "../types";

const reportOptions: { value: ReportType; label: string }[] = [
  { value: "ATTENDANCE", label: "Attendance" },
  { value: "PAYROLL", label: "Payroll" },
  { value: "ADVANCES", label: "Advances" },
  { value: "STATUTORY", label: "PF / ESIC" },
];

const siteOptions = [
  { id: "ALL", name: "All sites" },
  { id: "site-001", name: "ULTRA TECH CEMENT LIMITED" },
  { id: "site-002", name: "ULTRA TECH CEMENT LIMITED SUPPLY" },
];

function money(value: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(value);
}

function formatDate(value: string) {
  if (!value) return "—";
  const date = new Date(`${value}T00:00:00`);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
}

function reportFor(type: ReportType, month: string, siteId: string) {
  if (type === "ATTENDANCE") {
    const records = attendanceRecords.filter(
      (record) =>
        record.date.startsWith(month) &&
        (siteId === "ALL" || record.siteId === siteId),
    );
    const present = records.filter(
      (record) => record.status === "PRESENT",
    ).length;
    const halfDays = records.filter(
      (record) => record.status === "HALF_DAY",
    ).length;
    const absent = records.filter(
      (record) => record.status === "ABSENT",
    ).length;
    const overtime = records.reduce(
      (sum, record) => sum + record.overtimeHours,
      0,
    );
    return {
      title: "Attendance Summary",
      description:
        "Daily attendance, status, and overtime from the demo register.",
      columns: [
        "Date",
        "Employee",
        "Code",
        "Site",
        "Department",
        "Status",
        "OT hours",
      ],
      rows: records.map((record) => ({
        id: record.id,
        values: [
          formatDate(record.date),
          record.employeeName,
          record.employeeCode,
          record.siteName,
          record.department,
          record.status.replaceAll("_", " "),
          record.overtimeHours.toFixed(1),
        ],
      })),
      summaries: [
        { label: "Records", value: String(records.length) },
        { label: "Present", value: String(present) },
        { label: "Half / absent", value: `${halfDays} / ${absent}` },
        { label: "Overtime", value: `${overtime.toFixed(1)} hrs` },
      ],
      note: "Attendance values are illustrative; status and paid-day totals are not payroll-approved.",
    };
  }

  if (type === "PAYROLL") {
    const records = payrollRecords.filter(
      (record) =>
        record.month === month &&
        (siteId === "ALL" || record.siteId === siteId),
    );
    const calculations = records.map((record) => {
      const wages = record.paidDays * record.minimumWagePerDay;
      const overtime = record.overtimeHours * record.overtimeRate;
      const gross = wages + overtime + record.holidayExtra;
      const epf = Math.round(wages * 0.12 * 100) / 100;
      const esic = Math.round(wages * 0.0075 * 100) / 100;
      const payable =
        gross - epf - esic - record.advance - record.otherDeduction;
      return { record, wages, overtime, gross, epf, esic, payable };
    });
    const total = (key: "gross" | "payable") =>
      calculations.reduce((sum, row) => sum + row[key], 0);
    return {
      title: "Payroll Register",
      description:
        "Illustrative wage, overtime, deduction, and payable calculations.",
      columns: [
        "Employee",
        "Code",
        "Department",
        "Site",
        "Paid days",
        "Wages",
        "OT",
        "Gross",
        "EPF",
        "ESIC",
        "Advance",
        "Other",
        "Payable",
      ],
      rows: calculations.map(
        ({ record, wages, overtime, gross, epf, esic, payable }) => ({
          id: record.id,
          values: [
            record.employeeName,
            record.employeeCode,
            record.department,
            record.siteName,
            String(record.paidDays),
            money(wages),
            money(overtime),
            money(gross),
            money(epf),
            money(esic),
            money(record.advance),
            money(record.otherDeduction),
            money(payable),
          ],
        }),
      ),
      summaries: [
        { label: "Demo rows", value: String(records.length) },
        { label: "Gross", value: money(total("gross")) },
        { label: "Payable", value: money(total("payable")) },
        {
          label: "Run status",
          value: records[0]?.status.replaceAll("_", " ") ?? "No rows",
        },
      ],
      note: "Prototype calculations only. Verify payroll policy and statutory rules before using figures operationally.",
    };
  }

  if (type === "ADVANCES") {
    const records = advanceRecords.filter(
      (record) =>
        record.requestDate.startsWith(month) &&
        (siteId === "ALL" || record.siteId === siteId),
    );
    const disbursed = records.filter((record) => record.status === "DISBURSED");
    const issued = disbursed.reduce(
      (sum, record) => sum + record.approvedAmount,
      0,
    );
    const outstanding = disbursed.reduce(
      (sum, record) =>
        sum + Math.max(0, record.approvedAmount - record.recoveredAmount),
      0,
    );
    return {
      title: "Advance Register",
      description:
        "Requests, disbursements, and remaining recoveries for the selected period.",
      columns: [
        "Request date",
        "Employee",
        "Code",
        "Site",
        "Purpose",
        "Requested",
        "Approved",
        "Recovered",
        "Outstanding",
        "Status",
      ],
      rows: records.map((record) => ({
        id: record.id,
        values: [
          formatDate(record.requestDate),
          record.employeeName,
          record.employeeCode,
          record.siteName,
          record.purpose,
          money(record.requestedAmount),
          money(record.approvedAmount),
          money(record.recoveredAmount),
          money(Math.max(0, record.approvedAmount - record.recoveredAmount)),
          record.status,
        ],
      })),
      summaries: [
        { label: "Requests", value: String(records.length) },
        {
          label: "Pending",
          value: String(
            records.filter((record) => record.status === "REQUESTED").length,
          ),
        },
        { label: "Disbursed", value: money(issued) },
        { label: "Outstanding", value: money(outstanding) },
      ],
      note: "Advance and recovery amounts are illustrative demo records.",
    };
  }

  const selectedSiteName = siteOptions.find((site) => site.id === siteId)?.name;
  const records = statutoryRecords.filter(
    (record) => siteId === "ALL" || record.siteName === selectedSiteName,
  );
  const pfCovered = records.filter(
    (record) => record.pfApplicable && record.uanNumber && record.pfNumber,
  ).length;
  const esicCovered = records.filter(
    (record) => record.esicApplicable && record.esicNumber,
  ).length;
  const missing = records.filter(
    (record) =>
      (record.pfApplicable && (!record.uanNumber || !record.pfNumber)) ||
      (record.esicApplicable && !record.esicNumber),
  ).length;
  return {
    title: "PF / ESIC Coverage Review",
    description:
      "Coverage flags and registration completeness; identifiers are intentionally excluded.",
    columns: [
      "Employee",
      "Code",
      "Department",
      "Site",
      "PF applicable",
      "PF registration",
      "ESIC applicable",
      "ESIC registration",
      "Record status",
    ],
    rows: records.map((record) => ({
      id: record.id,
      values: [
        record.employeeName,
        record.employeeCode,
        record.department,
        record.siteName,
        record.pfApplicable ? "Yes" : "No",
        record.uanNumber && record.pfNumber ? "Recorded" : "Missing",
        record.esicApplicable ? "Yes" : "No",
        record.esicNumber ? "Recorded" : "Missing",
        record.status,
      ],
    })),
    summaries: [
      { label: "Employee records", value: String(records.length) },
      { label: "PF registrations", value: String(pfCovered) },
      { label: "ESIC registrations", value: String(esicCovered) },
      { label: "Missing details", value: String(missing) },
    ],
    note: "This report omits UAN, PF account, and ESIC identifiers. Coverage flags do not determine legal eligibility.",
  };
}

export function ReportsPage() {
  const [type, setType] = useState<ReportType>("ATTENDANCE");
  const [month, setMonth] = useState("2026-10");
  const [siteId, setSiteId] = useState("ALL");
  const report = useMemo(
    () => reportFor(type, month, siteId),
    [type, month, siteId],
  );

  function exportCsv() {
    const escapeCsv = (value: string) => `"${value.replaceAll('"', '""')}"`;
    const csv = [report.columns, ...report.rows.map((row) => row.values)]
      .map((row) => row.map(escapeCsv).join(","))
      .join("\r\n");
    const blob = new Blob(["\uFEFF" + csv], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `${type.toLowerCase()}-report-${month}.csv`;
    anchor.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <FileBarChart className="h-6 w-6 text-[#3E8828]" />
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">Reports</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Review operational registers from portal demo data.
            </p>
          </div>
        </div>
        <Button
          variant="outline"
          onClick={exportCsv}
          disabled={report.rows.length === 0}
        >
          <Download className="mr-2 h-4 w-4" />
          Export CSV
        </Button>
      </div>

      <div
        role="tablist"
        aria-label="Report type"
        className="grid min-w-0 grid-cols-2 gap-2 sm:flex sm:flex-wrap"
      >
        {reportOptions.map((option) => (
          <Button
            key={option.value}
            role="tab"
            aria-selected={type === option.value}
            variant={type === option.value ? "default" : "outline"}
            className={
              `w-full justify-center sm:w-auto ${
                type === option.value ? "bg-[#3E8828] hover:bg-[#347321]" : ""
              }`
            }
            onClick={() => setType(option.value)}
          >
            {option.label}
          </Button>
        ))}
      </div>

      <Card>
        <CardContent className="min-w-0 grid gap-3 p-4 sm:grid-cols-2">
          <label className="space-y-2 text-sm font-medium">
            <span className="block">Reporting month</span>
            <Input
              type="month"
              value={month}
              disabled={type === "STATUTORY"}
              onChange={(event) => setMonth(event.target.value)}
            />
          </label>
          <label className="space-y-2 text-sm font-medium">
            <span className="block">Site / plant</span>
            <select
              className="h-10 w-full min-w-0 rounded-md border border-input bg-background px-3 text-sm"
              value={siteId}
              onChange={(event) => setSiteId(event.target.value)}
            >
              {siteOptions.map((site) => (
                <option key={site.id} value={site.id}>
                  {site.name}
                </option>
              ))}
            </select>
          </label>
        </CardContent>
      </Card>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {report.summaries.map((summary) => (
          <Card key={summary.label}>
            <CardContent className="p-4">
              <p className="text-sm text-muted-foreground">{summary.label}</p>
              <p className="mt-2 text-xl font-semibold">{summary.value}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="min-w-0 overflow-hidden">
        <div className="border-b p-4">
          <h2 className="font-semibold">{report.title}</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {report.description}
          </p>
        </div>
        {report.rows.length === 0 ? (
          <CardContent className="py-12 text-center text-sm text-muted-foreground">
            No records match the selected report filters.
          </CardContent>
        ) : (
          <div className="min-w-0 overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  {report.columns.map((column) => (
                    <TableHead key={column}>{column}</TableHead>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody>
                {report.rows.map((row) => (
                  <TableRow key={row.id}>
                    {row.values.map((value, index) => (
                      <TableCell key={`${row.id}-${index}`}>{value}</TableCell>
                    ))}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </Card>
      <p className="text-xs text-muted-foreground">
        {report.note} Reports use local demo data and are not official records.
      </p>
    </div>
  );
}
