import { useEffect, useMemo, useState } from "react";
import type { FormEvent } from "react";
import { Banknote, Check, Plus, RotateCcw, Search, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { GlobalLoader } from "@/components/common/GlobalLoader";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

import { getAdvanceRecords } from "../api/advances-api";
import { AdvanceStatusBadge } from "../components/advance-status-badge";
import { advanceRecords, advanceSites } from "../mock-data";
import type { AdvanceRecord } from "../types";

const selectClassName =
  "h-10 rounded-md border border-input bg-background px-3 text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring";

function money(value: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(value);
}

function formatDate(value: string) {
  const date = new Date(`${value}T00:00:00`);
  if (Number.isNaN(date.getTime())) return value || "—";
  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
}

export function AdvancesPage() {
  const [records, setRecords] = useState<AdvanceRecord[]>(advanceRecords);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [retryCount, setRetryCount] = useState(0);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    let isCurrent = true;

    getAdvanceRecords()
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
      const matchesSearch =
        !query ||
        record.employeeName.toLowerCase().includes(query) ||
        record.employeeCode.toLowerCase().includes(query) ||
        record.purpose.toLowerCase().includes(query);
      return (
        matchesSearch &&
        (statusFilter === "ALL" || record.status === statusFilter)
      );
    });
  }, [records, search, statusFilter]);

  const pendingCount = records.filter(
    (record) => record.status === "REQUESTED",
  ).length;
  const approvedCount = records.filter(
    (record) => record.status === "APPROVED",
  ).length;
  const disbursedAmount = records
    .filter((record) => record.status === "DISBURSED")
    .reduce((total, record) => total + record.approvedAmount, 0);
  const outstandingAmount = records
    .filter((record) => record.status === "DISBURSED")
    .reduce(
      (total, record) =>
        total + Math.max(0, record.approvedAmount - record.recoveredAmount),
      0,
    );

  function updateRecord(
    id: string,
    changes: Partial<AdvanceRecord>,
    statusMessage: string,
  ) {
    setRecords((current) =>
      current.map((record) =>
        record.id === id ? { ...record, ...changes } : record,
      ),
    );
    setMessage(statusMessage);
  }

  if (isLoading) {
    return <GlobalLoader label="Loading advances" />;
  }

  if (loadError) {
    return (
      <div role="alert" className="space-y-3 p-6">
        <p className="text-sm text-red-700">Could not load advances data.</p>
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

  function submitRequest(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const employeeName = String(data.get("employeeName") ?? "").trim();
    const employeeCode = String(data.get("employeeCode") ?? "").trim();
    const siteId = String(data.get("siteId") ?? "");
    const requestedAmount = Number(data.get("requestedAmount"));
    const monthlyRecovery = Number(data.get("monthlyRecovery"));
    const purpose = String(data.get("purpose") ?? "").trim();
    const site = advanceSites.find((item) => item.id === siteId);

    if (!site || !Number.isFinite(requestedAmount) || requestedAmount <= 0)
      return;

    const newRecord: AdvanceRecord = {
      id: `ADV-DEMO-${Date.now()}`,
      employeeId: `EMP-DEMO-${Date.now()}`,
      employeeCode,
      employeeName,
      siteId,
      siteName: site.name,
      requestDate: new Date().toISOString().slice(0, 10),
      requestedAmount,
      approvedAmount: 0,
      purpose,
      status: "REQUESTED",
      monthlyRecovery: Number.isFinite(monthlyRecovery)
        ? Math.max(0, monthlyRecovery)
        : 0,
      recoveredAmount: 0,
    };

    setRecords((current) => [newRecord, ...current]);
    setIsFormOpen(false);
    setMessage("Advance request added to local demo state only.");
    event.currentTarget.reset();
  }

  function approve(record: AdvanceRecord) {
    updateRecord(
      record.id,
      { status: "APPROVED", approvedAmount: record.requestedAmount },
      `${record.employeeName}'s advance was approved in local demo state.`,
    );
  }

  function disburse(record: AdvanceRecord) {
    updateRecord(
      record.id,
      {
        status: "DISBURSED",
        disbursedDate: new Date().toISOString().slice(0, 10),
        paymentReference: `DEMO-${record.id}`,
      },
      `${record.employeeName}'s advance was marked disbursed in local demo state.`,
    );
  }

  function recordRecovery(record: AdvanceRecord) {
    const remaining = Math.max(
      0,
      record.approvedAmount - record.recoveredAmount,
    );
    const amount = Math.min(remaining, record.monthlyRecovery);
    if (amount <= 0) return;
    updateRecord(
      record.id,
      { recoveredAmount: record.recoveredAmount + amount },
      `${money(amount)} recovery recorded locally for ${record.employeeName}.`,
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Advances</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Track employee requests, approvals, disbursements, and payroll
            recoveries.
          </p>
        </div>
        <Button onClick={() => setIsFormOpen((open) => !open)}>
          <Plus className="mr-2 h-4 w-4" />
          {isFormOpen ? "Close Request" : "New Advance Request"}
        </Button>
      </div>

      {isFormOpen && (
        <Card>
          <CardContent className="p-5">
            <form onSubmit={submitRequest} className="space-y-4">
              <h2 className="font-semibold">New Advance Request</h2>
              <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                <Field label="Employee name">
                  <Input
                    name="employeeName"
                    placeholder="Employee name"
                    required
                  />
                </Field>
                <Field label="Employee code">
                  <Input
                    name="employeeCode"
                    placeholder="Employee code"
                    required
                  />
                </Field>
                <Field label="Site / plant">
                  <select
                    name="siteId"
                    className={selectClassName}
                    required
                    defaultValue=""
                  >
                    <option value="" disabled>
                      Select site
                    </option>
                    {advanceSites.map((site) => (
                      <option key={site.id} value={site.id}>
                        {site.name}
                      </option>
                    ))}
                  </select>
                </Field>
                <Field label="Amount requested (₹)">
                  <Input
                    name="requestedAmount"
                    type="number"
                    min="1"
                    step="100"
                    required
                  />
                </Field>
                <Field label="Planned monthly recovery (₹)">
                  <Input
                    name="monthlyRecovery"
                    type="number"
                    min="0"
                    step="100"
                    defaultValue="0"
                  />
                </Field>
                <Field label="Purpose">
                  <Input
                    name="purpose"
                    placeholder="Reason for request"
                    required
                  />
                </Field>
              </div>
              <div className="flex justify-end gap-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsFormOpen(false)}
                >
                  Cancel
                </Button>
                <Button type="submit">Add Request</Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryCard label="Pending approval" value={String(pendingCount)} />
        <SummaryCard label="Approved" value={String(approvedCount)} />
        <SummaryCard label="Disbursed" value={money(disbursedAmount)} />
        <SummaryCard
          label="Outstanding recovery"
          value={money(outstandingAmount)}
        />
      </div>

      {message && (
        <p
          role="status"
          className="rounded-md border bg-white p-3 text-sm text-muted-foreground"
        >
          {message}
        </p>
      )}

      <Card className="overflow-hidden">
        <div className="flex flex-col gap-3 border-b p-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-semibold">Advance Register</h2>
            <p className="text-sm text-muted-foreground">
              Showing {filteredRecords.length} of {records.length} requests
            </p>
          </div>
          <div className="grid gap-2 sm:grid-cols-2">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                className="pl-9"
                aria-label="Search advance records"
                placeholder="Search employee or purpose"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </div>
            <select
              className={selectClassName}
              aria-label="Filter by advance status"
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
            >
              <option value="ALL">All statuses</option>
              <option value="REQUESTED">Requested</option>
              <option value="APPROVED">Approved</option>
              <option value="DISBURSED">Disbursed</option>
              <option value="REJECTED">Rejected</option>
            </select>
          </div>
        </div>

        {filteredRecords.length === 0 ? (
          <CardContent className="py-12 text-center text-sm text-muted-foreground">
            No advance records match the selected filters.
          </CardContent>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Employee</TableHead>
                  <TableHead>Request date</TableHead>
                  <TableHead>Purpose</TableHead>
                  <TableHead>Requested</TableHead>
                  <TableHead>Approved</TableHead>
                  <TableHead>Recovery / outstanding</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredRecords.map((record) => {
                  const outstanding = Math.max(
                    0,
                    record.approvedAmount - record.recoveredAmount,
                  );
                  return (
                    <TableRow key={record.id}>
                      <TableCell>
                        <p className="font-medium">{record.employeeName}</p>
                        <p className="text-xs text-muted-foreground">
                          {record.employeeCode} · {record.siteName}
                        </p>
                      </TableCell>
                      <TableCell className="max-w-[200px] truncate">
                        {record.purpose}
                      </TableCell>
                      <TableCell>{formatDate(record.requestDate)}</TableCell>
                      <TableCell>{money(record.requestedAmount)}</TableCell>
                      <TableCell>
                        {record.approvedAmount
                          ? money(record.approvedAmount)
                          : "—"}
                      </TableCell>
                      <TableCell>
                        <p>{money(record.monthlyRecovery)} / mo</p>
                        <p className="text-xs text-muted-foreground">
                          {money(outstanding)} remaining
                        </p>
                      </TableCell>
                      <TableCell>
                        <AdvanceStatusBadge status={record.status} />
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1">
                          {record.status === "REQUESTED" && (
                            <>
                              <Button
                                size="icon-sm"
                                title="Approve request"
                                aria-label="Approve request"
                                onClick={() => approve(record)}
                              >
                                <Check />
                              </Button>
                              <Button
                                size="icon-sm"
                                variant="destructive"
                                title="Reject request"
                                aria-label="Reject request"
                                onClick={() =>
                                  updateRecord(
                                    record.id,
                                    { status: "REJECTED" },
                                    "Advance request rejected in local demo state.",
                                  )
                                }
                              >
                                <X />
                              </Button>
                            </>
                          )}
                          {record.status === "APPROVED" && (
                            <Button
                              size="icon-sm"
                              title="Mark as disbursed"
                              aria-label="Mark as disbursed"
                              onClick={() => disburse(record)}
                            >
                              <Banknote />
                            </Button>
                          )}
                          {record.status === "DISBURSED" &&
                            outstanding > 0 &&
                            record.monthlyRecovery > 0 && (
                              <Button
                                size="icon-sm"
                                variant="outline"
                                title="Record monthly recovery"
                                aria-label="Record monthly recovery"
                                onClick={() => recordRecovery(record)}
                              >
                                <RotateCcw />
                              </Button>
                            )}
                          {record.status === "REJECTED" ||
                          (record.status === "DISBURSED" &&
                            outstanding === 0) ? (
                            <span className="text-xs text-muted-foreground">
                              Complete
                            </span>
                          ) : null}
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        )}
      </Card>

      <p className="text-xs text-muted-foreground">
        Demo records and workflow actions are stored in component state only.
        Recovery amounts are illustrative; confirm business policy before
        operational use.
      </p>
    </div>
  );
}

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="space-y-2 text-sm font-medium">
      <span className="block">{label}</span>
      {children}
    </label>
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
