import { useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import {
  ArrowUpRight,
  Calculator,
  Download,
  IndianRupee,
  Search,
  Users,
} from "lucide-react";
import { Link } from "react-router-dom";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { GlobalLoader } from "@/components/common/GlobalLoader";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

import { getPayrollRecords } from "../api/payroll-api";
import { payrollRecords, payrollRuns } from "../mock-data";
import { PayrollStatusBadge } from "../components/payroll-status-badge";
import type { PayrollRecord } from "../types";

function money(value: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(value);
}

function calculatePayroll(record: PayrollRecord) {
  const amountAsPerRate = record.paidDays * record.rate;
  const amountAsPerWages = record.paidDays * record.minimumWagePerDay;
  const overtimeAmount = record.overtimeHours * record.overtimeRate;

  // Demonstration formula only.
  // Confirm statutory wage bases and eligibility before production use.
  const gross = amountAsPerWages + overtimeAmount + record.holidayExtra;

  const epfDeduction = Math.round(amountAsPerWages * 0.12 * 100) / 100;
  const esicDeduction = Math.round(amountAsPerWages * 0.0075 * 100) / 100;

  const payable =
    gross -
    epfDeduction -
    esicDeduction -
    record.advance -
    record.otherDeduction;

  return {
    amountAsPerRate,
    amountAsPerWages,
    overtimeAmount,
    gross,
    epfDeduction,
    esicDeduction,
    payable,
  };
}

export function PayrollPage() {
  const [records, setRecords] = useState<PayrollRecord[]>(payrollRecords);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [retryCount, setRetryCount] = useState(0);

  const [month, setMonth] = useState("2026-10");
  const [siteId, setSiteId] = useState("ALL");
  const [status, setStatus] = useState("ALL");
  const [search, setSearch] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    let isCurrent = true;

    getPayrollRecords()
      .then((result) => {
        if (isCurrent && result.length > 0) {
          setRecords(result);
        }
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

  const filteredRecords = useMemo(() => {
    const query = search.trim().toLowerCase();

    return records.filter((record) => {
      const matchesMonth = record.month === month;
      const matchesSite = siteId === "ALL" || record.siteId === siteId;
      const matchesStatus = status === "ALL" || record.status === status;

      const matchesSearch =
        !query ||
        record.employeeName.toLowerCase().includes(query) ||
        record.employeeCode.toLowerCase().includes(query) ||
        record.designation.toLowerCase().includes(query);

      return matchesMonth && matchesSite && matchesStatus && matchesSearch;
    });
  }, [records, month, siteId, status, search]);

  const totals = useMemo(() => {
    const result = {
      employees: filteredRecords.length,
      paidDays: 0,
      rateAmount: 0,
      wagesAmount: 0,
      overtime: 0,
      gross: 0,
      epf: 0,
      esic: 0,
      advances: 0,
      otherDeductions: 0,
      payable: 0,
    };

    for (const record of filteredRecords) {
      const calc = calculatePayroll(record);

      result.paidDays += record.paidDays;
      result.rateAmount += calc.amountAsPerRate;
      result.wagesAmount += calc.amountAsPerWages;
      result.overtime += calc.overtimeAmount;
      result.gross += calc.gross;
      result.epf += calc.epfDeduction;
      result.esic += calc.esicDeduction;
      result.advances += record.advance;
      result.otherDeductions += record.otherDeduction;
      result.payable += calc.payable;
    }

    return result;
  }, [filteredRecords]);

  function updateRecord(id: string, changes: Partial<PayrollRecord>) {
    setRecords((current) =>
      current.map((record) =>
        record.id === id ? { ...record, ...changes } : record,
      ),
    );
    setMessage("");
  }

  if (isLoading) {
    return <GlobalLoader label="Loading payroll" />;
  }

  if (loadError) {
    return (
      <div role="alert" className="space-y-3 p-6">
        <p className="text-sm text-red-700">Could not load payroll data.</p>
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

  function handleCalculate() {
    if (filteredRecords.length === 0) {
      setMessage("No payroll records match the selected filters.");
      return;
    }

    setRecords((current) =>
      current.map((record) => {
        const inScope =
          record.month === month &&
          (siteId === "ALL" || record.siteId === siteId) &&
          (status === "ALL" || record.status === status);

        if (!inScope || record.status === "FINALIZED") {
          return record;
        }

        return { ...record, status: "CALCULATED" };
      }),
    );

    setMessage(
      "Payroll calculated in local state. Review the amounts before approval. No backend data has been saved.",
    );
  }

  function handleSaveDraft() {
    setMessage(
      "Changes are currently held in this browser session only. Backend saving is not connected.",
    );
  }

  function exportCsv() {
    const headers = [
      "Month",
      "Employee Code",
      "Employee Name",
      "Designation",
      "Site",
      "Paid Days",
      "Rate",
      "Minimum Wage Per Day",
      "Amount As Per Rate",
      "Amount As Per Wages",
      "OT Hours",
      "OT Rate",
      "OT Amount",
      "Holiday Extra",
      "Gross",
      "EPF",
      "ESIC",
      "Advance",
      "Other Deductions",
      "Payable",
      "Status",
    ];

    const rows = filteredRecords.map((record) => {
      const calc = calculatePayroll(record);

      return [
        record.month,
        record.employeeCode,
        record.employeeName,
        record.designation,
        record.siteName,
        record.paidDays,
        record.rate,
        record.minimumWagePerDay,
        calc.amountAsPerRate,
        calc.amountAsPerWages,
        record.overtimeHours,
        record.overtimeRate,
        calc.overtimeAmount,
        record.holidayExtra,
        calc.gross,
        calc.epfDeduction,
        calc.esicDeduction,
        record.advance,
        record.otherDeduction,
        calc.payable,
        record.status,
      ];
    });

    const escapeCsv = (value: string | number) =>
      `"${String(value).replace(/"/g, '""')}"`;

    const csv = [headers, ...rows]
      .map((row) => row.map(escapeCsv).join(","))
      .join("\r\n");

    const blob = new Blob(["\uFEFF" + csv], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");

    anchor.href = url;
    anchor.download = `payroll-${month}.csv`;
    anchor.click();

    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <IndianRupee className="h-6 w-6 text-[#3E8828]" />
            <h1 className="text-2xl font-semibold tracking-tight">Payroll</h1>
          </div>

          <p className="mt-1 text-sm text-muted-foreground">
            Monthly wages, overtime, PF/ESIC deductions, advance recovery, and
            employee payable amounts.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={exportCsv}>
            <Download className="mr-2 h-4 w-4" />
            Export CSV
          </Button>

          <Button onClick={handleSaveDraft} variant="outline">
            Save Draft
          </Button>

          <Button
            onClick={handleCalculate}
            className="bg-[#3E8828] hover:bg-[#347321]"
          >
            <Calculator className="mr-2 h-4 w-4" />
            Calculate Payroll
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryCard
          label="Employees"
          value={totals.employees}
          icon={<Users className="h-5 w-5" />}
        />

        <SummaryCard
          label="Gross Payroll"
          value={money(totals.gross)}
          icon={<IndianRupee className="h-5 w-5" />}
        />

        <SummaryCard
          label="Total Deductions"
          value={money(
            totals.epf + totals.esic + totals.advances + totals.otherDeductions,
          )}
          icon={<IndianRupee className="h-5 w-5" />}
        />

        <SummaryCard
          label="Net Payable"
          value={money(totals.payable)}
          icon={<IndianRupee className="h-5 w-5" />}
        />
      </div>

      <section className="space-y-3" aria-labelledby="payroll-runs-heading">
        <div>
          <h2 id="payroll-runs-heading" className="font-semibold">
            Payroll Runs
          </h2>
          <p className="text-sm text-muted-foreground">
            Open a demo run to review its employee-level calculations and
            workflow.
          </p>
        </div>
        <div className="grid gap-3 md:grid-cols-2">
          {payrollRuns.map((run) => (
            <Link
              key={run.id}
              to={`/app/payroll/${run.id}`}
              className="flex items-center justify-between gap-4 rounded-lg border bg-white p-4 transition hover:border-[#3E8828]"
            >
              <div className="min-w-0 space-y-2">
                <p className="font-medium">
                  {new Intl.DateTimeFormat("en-IN", {
                    month: "long",
                    year: "numeric",
                    timeZone: "UTC",
                  }).format(new Date(`${run.month}-01T00:00:00Z`))}
                </p>
                <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
                  <span>{run.siteName}</span>
                  <span aria-hidden="true">·</span>
                  <span>{run.employeeCount} employees</span>
                </div>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <PayrollStatusBadge status={run.status} />
                <ArrowUpRight className="h-4 w-4 text-muted-foreground" />
              </div>
            </Link>
          ))}
        </div>
      </section>

      <Card>
        <CardContent className="space-y-4 p-4">
          <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
            <div>
              <label className="mb-2 block text-sm font-medium">
                Payroll Month
              </label>
              <Input
                type="month"
                value={month}
                onChange={(event) => setMonth(event.target.value)}
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium">
                Site / Plant
              </label>
              <Select
                value={siteId}
                onValueChange={(value) => {
                  if (value !== null) setSiteId(value);
                }}
              >
                <SelectTrigger className="w-full">
                  <SelectValue className="truncate">
                    {siteId === "ALL"
                      ? "All Sites"
                      : (records.find((record) => record.siteId === siteId)
                          ?.siteName ?? siteId)}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">All Sites</SelectItem>
                  {[
                    ...new Map(
                      records
                        .filter((record) => record.siteId !== "ALL")
                        .map((record) => [record.siteId, record.siteName]),
                    ).entries(),
                  ].map(([id, name]) => (
                    <SelectItem key={id} value={id}>
                      {name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium">
                Search Employee
              </label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  className="pl-9"
                  placeholder="Name, employee code, designation"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                />
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-3 border-t pt-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-muted-foreground">
              Showing {filteredRecords.length} payroll records
            </p>

            <Select
              value={status}
              onValueChange={(value) => {
                if (value !== null) setStatus(value);
              }}
            >
              <SelectTrigger className="w-full sm:w-[190px]">
                <SelectValue>
                  {status === "ALL"
                    ? "All Statuses"
                    : status === "UNDER_REVIEW"
                      ? "Under Review"
                      : status.charAt(0) + status.slice(1).toLowerCase()}
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">All Statuses</SelectItem>
                <SelectItem value="DRAFT">Draft</SelectItem>
                <SelectItem value="CALCULATED">Calculated</SelectItem>
                <SelectItem value="UNDER_REVIEW">Under Review</SelectItem>
                <SelectItem value="APPROVED">Approved</SelectItem>
                <SelectItem value="FINALIZED">Finalized</SelectItem>
                <SelectItem value="CANCELLED">Cancelled</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {message && (
        <div
          role="status"
          className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900"
        >
          {message}
        </div>
      )}

      <Card className="overflow-hidden">
        <div className="border-b p-4">
          <h2 className="font-semibold">Monthly Payroll Register</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Review wages, overtime, statutory deductions, advances, and net
            payable for each employee.
          </p>
        </div>

        {filteredRecords.length === 0 ? (
          <div className="flex min-h-[220px] items-center justify-center p-6 text-center">
            <div>
              <p className="font-medium">No payroll records found</p>
              <p className="mt-1 text-sm text-muted-foreground">
                Change the month, site, status, or search term.
              </p>
            </div>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Employee</TableHead>
                  <TableHead>Paid Days</TableHead>
                  <TableHead>Rate / Day</TableHead>
                  <TableHead>Wages Amount</TableHead>
                  <TableHead>OT Amount</TableHead>
                  <TableHead>Gross</TableHead>
                  <TableHead>EPF</TableHead>
                  <TableHead>ESIC</TableHead>
                  <TableHead>Advance</TableHead>
                  <TableHead>Other</TableHead>
                  <TableHead>Payable</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>

              <TableBody>
                {filteredRecords.map((record) => {
                  const calc = calculatePayroll(record);

                  return (
                    <TableRow key={record.id}>
                      <TableCell>
                        <p className="font-medium">{record.employeeName}</p>
                        <p className="text-xs text-muted-foreground">
                          {record.employeeCode} · {record.designation}
                        </p>
                        <p className="max-w-[200px] truncate text-xs text-muted-foreground">
                          {record.siteName}
                        </p>
                      </TableCell>

                      <TableCell>
                        <Input
                          type="number"
                          min="0"
                          max={record.totalDays}
                          step="0.5"
                          className="w-20"
                          value={record.paidDays}
                          aria-label={`Paid days for ${record.employeeName}`}
                          onChange={(event) => {
                            const value = Number(event.target.value);
                            if (
                              Number.isFinite(value) &&
                              value >= 0 &&
                              value <= record.totalDays
                            ) {
                              updateRecord(record.id, { paidDays: value });
                            }
                          }}
                        />
                        <p className="mt-1 text-xs text-muted-foreground">
                          of {record.totalDays}
                        </p>
                      </TableCell>

                      <TableCell>{money(record.rate)}</TableCell>

                      <TableCell>{money(calc.amountAsPerWages)}</TableCell>

                      <TableCell>{money(calc.overtimeAmount)}</TableCell>

                      <TableCell className="font-medium">
                        {money(calc.gross)}
                      </TableCell>

                      <TableCell>{money(calc.epfDeduction)}</TableCell>

                      <TableCell>{money(calc.esicDeduction)}</TableCell>

                      <TableCell>
                        <Input
                          type="number"
                          min="0"
                          step="100"
                          className="w-24"
                          value={record.advance}
                          aria-label={`Advance recovery for ${record.employeeName}`}
                          onChange={(event) => {
                            const value = Number(event.target.value);
                            if (Number.isFinite(value) && value >= 0) {
                              updateRecord(record.id, { advance: value });
                            }
                          }}
                        />
                      </TableCell>

                      <TableCell>
                        <Input
                          type="number"
                          min="0"
                          step="50"
                          className="w-24"
                          value={record.otherDeduction}
                          aria-label={`Other deductions for ${record.employeeName}`}
                          onChange={(event) => {
                            const value = Number(event.target.value);
                            if (Number.isFinite(value) && value >= 0) {
                              updateRecord(record.id, {
                                otherDeduction: value,
                              });
                            }
                          }}
                        />
                      </TableCell>

                      <TableCell className="font-semibold text-[#3E8828]">
                        {money(calc.payable)}
                      </TableCell>

                      <TableCell>
                        <PayrollStatusBadge status={record.status} />
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        )}

        {filteredRecords.length > 0 && (
          <div className="grid grid-cols-2 gap-4 border-t bg-slate-50 p-4 text-sm md:grid-cols-4 xl:grid-cols-6">
            <Total label="Rate Amount" value={money(totals.rateAmount)} />
            <Total label="Wages Amount" value={money(totals.wagesAmount)} />
            <Total label="OT Amount" value={money(totals.overtime)} />
            <Total label="EPF" value={money(totals.epf)} />
            <Total label="ESIC" value={money(totals.esic)} />
            <Total label="Net Payable" value={money(totals.payable)} />
          </div>
        )}
      </Card>

      <p className="text-xs text-muted-foreground">
        Demonstration calculations only. Verify wage components, statutory
        eligibility and contribution bases, overtime rules, rounding, recoveries
        and applicable labour requirements before using this module for actual
        salary payments.
      </p>
    </div>
  );
}

interface SummaryCardProps {
  label: string;
  value: string | number;
  icon: ReactNode;
}

function SummaryCard({ label, value, icon }: SummaryCardProps) {
  return (
    <Card>
      <CardContent className="flex items-start justify-between gap-3 p-5">
        <div className="min-w-0">
          <p className="text-sm text-muted-foreground">{label}</p>
          <p className="mt-2 break-words text-xl font-semibold">{value}</p>
        </div>
        <div className="rounded-lg bg-[#E8F3E3] p-2 text-[#3E8828]">{icon}</div>
      </CardContent>
    </Card>
  );
}

function Total({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="mt-1 font-semibold">{value}</p>
    </div>
  );
}
