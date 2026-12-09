import { useMemo, useState } from "react";
import { ArrowLeft, Calculator, Check, Save } from "lucide-react";
import { Link, useParams } from "react-router-dom";

import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

import { PayrollStatusBadge } from "../components/payroll-status-badge";
import { payrollRecords, payrollRuns } from "../mock-data";
import type { PayrollRecord, PayrollRun, PayrollStatus } from "../types";

function money(value: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(value);
}

function calculatePayroll(record: PayrollRecord) {
  const wages = record.paidDays * record.minimumWagePerDay;
  const overtime = record.overtimeHours * record.overtimeRate;
  const gross = wages + overtime + record.holidayExtra;
  const epf = Math.round(wages * 0.12 * 100) / 100;
  const esic = Math.round(wages * 0.0075 * 100) / 100;
  const payable = gross - epf - esic - record.advance - record.otherDeduction;

  return { wages, overtime, gross, epf, esic, payable };
}

function formatMonth(month: string) {
  return new Intl.DateTimeFormat("en-IN", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${month}-01T00:00:00Z`));
}

export function PayrollRunPage() {
  const { payrollRunId } = useParams();
  const run = payrollRuns.find((payrollRun) => payrollRun.id === payrollRunId);

  if (!run) {
    return (
      <div className="space-y-4">
        <Link
          to="/app/payroll"
          className={buttonVariants({ variant: "ghost" })}
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Payroll
        </Link>
        <Card>
          <CardContent className="py-12 text-center">
            <p className="font-medium">Payroll run not found</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return <PayrollRunDetails key={run.id} run={run} />;
}

function PayrollRunDetails({ run }: { run: PayrollRun }) {
  const [records, setRecords] = useState(() =>
    payrollRecords.filter((record) => record.month === run.month),
  );
  const [status, setStatus] = useState<PayrollStatus>(run.status);
  const [message, setMessage] = useState("");
  const isLocked =
    status === "UNDER_REVIEW" ||
    status === "APPROVED" ||
    status === "FINALIZED" ||
    status === "CANCELLED";

  const totals = useMemo(
    () =>
      records.reduce(
        (result, record) => {
          const calculated = calculatePayroll(record);
          result.gross += calculated.gross;
          result.deductions +=
            calculated.epf +
            calculated.esic +
            record.advance +
            record.otherDeduction;
          result.payable += calculated.payable;
          return result;
        },
        { gross: 0, deductions: 0, payable: 0 },
      ),
    [records],
  );

  const belowMinimumRecords = records.filter(
    (record) => record.rate < record.minimumWagePerDay,
  );
  const negativePayableRecords = records.filter(
    (record) => calculatePayroll(record).payable < 0,
  );

  function updateRecord(id: string, changes: Partial<PayrollRecord>) {
    setRecords((current) =>
      current.map((record) =>
        record.id === id ? { ...record, ...changes } : record,
      ),
    );
    if (status === "CALCULATED") setStatus("DRAFT");
    setMessage(
      "Changes are local to this browser session and are not saved to a server.",
    );
  }

  function calculateRun() {
    if (records.length === 0) {
      setMessage("This demo run has no employee-level rows to calculate.");
      return;
    }
    setStatus("CALCULATED");
    setMessage(
      "Demo calculations updated locally. Review warnings before continuing.",
    );
  }

  function advanceWorkflow(nextStatus: PayrollStatus, label: string) {
    setStatus(nextStatus);
    setMessage(`${label} recorded in local demo state only.`);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <Link
            to="/app/payroll"
            className={buttonVariants({ variant: "ghost", size: "icon" })}
            aria-label="Back to payroll"
          >
            <ArrowLeft className="h-5 w-5" />
          </Link>
          <div>
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-2xl font-semibold">
                {formatMonth(run.month)} Payroll
              </h1>
              <PayrollStatusBadge status={status} />
            </div>
            <p className="mt-1 text-sm text-muted-foreground">
              {run.siteName} · {records.length} illustrative employee rows of{" "}
              {run.employeeCount} listed employees
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {status === "DRAFT" && (
            <>
              <Button
                variant="outline"
                onClick={() => advanceWorkflow("CANCELLED", "Cancellation")}
              >
                Cancel Run
              </Button>
              <Button onClick={calculateRun} disabled={records.length === 0}>
                <Calculator className="mr-2 h-4 w-4" />
                Calculate
              </Button>
            </>
          )}
          {status === "CALCULATED" && (
            <Button
              onClick={() =>
                advanceWorkflow("UNDER_REVIEW", "Submitted for review")
              }
            >
              <Save className="mr-2 h-4 w-4" />
              Submit for Review
            </Button>
          )}
          {status === "UNDER_REVIEW" && (
            <Button onClick={() => advanceWorkflow("APPROVED", "Approval")}>
              <Check className="mr-2 h-4 w-4" />
              Approve Run
            </Button>
          )}
          {status === "APPROVED" && (
            <Button
              onClick={() => advanceWorkflow("FINALIZED", "Finalization")}
            >
              <Check className="mr-2 h-4 w-4" />
              Finalize Run
            </Button>
          )}
          {status === "FINALIZED" && (
            <Button disabled variant="outline">
              Finalized
            </Button>
          )}
          {status === "CANCELLED" && (
            <Button disabled variant="outline">
              Cancelled
            </Button>
          )}
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryCard
          label="Demo rows"
          value={`${records.length} / ${run.employeeCount}`}
        />
        <SummaryCard label="Gross payroll" value={money(totals.gross)} />
        <SummaryCard label="Deductions" value={money(totals.deductions)} />
        <SummaryCard label="Net payable" value={money(totals.payable)} />
      </div>

      {(belowMinimumRecords.length > 0 ||
        negativePayableRecords.length > 0) && (
        <div
          role="alert"
          className="space-y-2 rounded-md border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950"
        >
          {belowMinimumRecords.length > 0 && (
            <p>
              {belowMinimumRecords.length} demo record(s) have a rate below the
              listed minimum wage.
            </p>
          )}
          {negativePayableRecords.length > 0 && (
            <p>
              {negativePayableRecords.length} demo record(s) have a negative
              payable amount.
            </p>
          )}
        </div>
      )}

      {message && (
        <p
          role="status"
          className="rounded-md border bg-white p-3 text-sm text-muted-foreground"
        >
          {message}
        </p>
      )}

      <Card className="overflow-hidden">
        <CardHeader>
          <CardTitle>Employee Payroll Details</CardTitle>
          <p className="text-sm text-muted-foreground">
            Edit draft paid days, overtime, advances, and other deductions.
            Changes reset calculated status.
          </p>
        </CardHeader>
        {records.length === 0 ? (
          <CardContent className="py-12 text-center text-sm text-muted-foreground">
            No illustrative employee-level rows are available for this run.
          </CardContent>
        ) : (
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Employee</TableHead>
                    <TableHead>Department</TableHead>
                    <TableHead>Paid days</TableHead>
                    <TableHead>Rate</TableHead>
                    <TableHead>Minimum wage</TableHead>
                    <TableHead>OT hours</TableHead>
                    <TableHead>Gross</TableHead>
                    <TableHead>EPF</TableHead>
                    <TableHead>ESIC</TableHead>
                    <TableHead>Advance</TableHead>
                    <TableHead>Other</TableHead>
                    <TableHead>Payable</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {records.map((record) => {
                    const calculated = calculatePayroll(record);
                    return (
                      <TableRow key={record.id}>
                        <TableCell>
                          <p className="font-medium">{record.employeeName}</p>
                          <p className="text-xs text-muted-foreground">
                            {record.employeeCode}
                          </p>
                        </TableCell>
                        <TableCell>{record.department}</TableCell>
                        <TableCell>
                          <Input
                            type="number"
                            min="0"
                            max={record.totalDays}
                            step="0.5"
                            className="w-20"
                            value={record.paidDays}
                            disabled={isLocked}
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
                        </TableCell>
                        <TableCell>{money(record.rate)}</TableCell>
                        <TableCell>{money(record.minimumWagePerDay)}</TableCell>
                        <TableCell>
                          <Input
                            type="number"
                            min="0"
                            step="0.5"
                            className="w-20"
                            value={record.overtimeHours}
                            disabled={isLocked}
                            aria-label={`Overtime hours for ${record.employeeName}`}
                            onChange={(event) => {
                              const value = Number(event.target.value);
                              if (Number.isFinite(value) && value >= 0) {
                                updateRecord(record.id, {
                                  overtimeHours: value,
                                });
                              }
                            }}
                          />
                        </TableCell>
                        <TableCell>{money(calculated.gross)}</TableCell>
                        <TableCell>{money(calculated.epf)}</TableCell>
                        <TableCell>{money(calculated.esic)}</TableCell>
                        <TableCell>
                          <MoneyInput
                            label={`Advance for ${record.employeeName}`}
                            value={record.advance}
                            disabled={isLocked}
                            onChange={(value) =>
                              updateRecord(record.id, { advance: value })
                            }
                          />
                        </TableCell>
                        <TableCell>
                          <MoneyInput
                            label={`Other deduction for ${record.employeeName}`}
                            value={record.otherDeduction}
                            disabled={isLocked}
                            onChange={(value) =>
                              updateRecord(record.id, { otherDeduction: value })
                            }
                          />
                        </TableCell>
                        <TableCell
                          className={
                            calculated.payable < 0
                              ? "font-semibold text-red-700"
                              : "font-semibold"
                          }
                        >
                          {money(calculated.payable)}
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        )}
      </Card>

      <p className="text-xs text-muted-foreground">
        Demo calculations only; no data is saved to a backend. Confirm wage
        components, statutory applicability, contribution bases, overtime rules,
        and rounding before using payroll figures operationally.
      </p>
    </div>
  );
}

function SummaryCard({ label, value }: { label: string; value: string }) {
  return (
    <Card>
      <CardContent className="p-4">
        <p className="text-sm text-muted-foreground">{label}</p>
        <p className="mt-2 text-xl font-semibold">{value}</p>
      </CardContent>
    </Card>
  );
}

function MoneyInput({
  label,
  value,
  disabled,
  onChange,
}: {
  label: string;
  value: number;
  disabled: boolean;
  onChange: (value: number) => void;
}) {
  return (
    <Input
      type="number"
      min="0"
      step="50"
      className="w-24"
      value={value}
      disabled={disabled}
      aria-label={label}
      onChange={(event) => {
        const nextValue = Number(event.target.value);
        if (Number.isFinite(nextValue) && nextValue >= 0) onChange(nextValue);
      }}
    />
  );
}
