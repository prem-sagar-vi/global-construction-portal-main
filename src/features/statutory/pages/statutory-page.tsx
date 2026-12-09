import { useMemo, useState } from "react";
import { Check, Pencil, Search, ShieldCheck, X } from "lucide-react";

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

import { statutoryRecords } from "../mock-data";
import type { StatutoryRecord } from "../types";

function maskIdentifier(value: string) {
  if (!value) return "Missing";
  return `•••• ${value.slice(-4)}`;
}

export function StatutoryPage() {
  const [records, setRecords] = useState<StatutoryRecord[]>(statutoryRecords);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("ALL");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draft, setDraft] = useState<StatutoryRecord | null>(null);
  const [message, setMessage] = useState("");

  const filteredRecords = useMemo(() => {
    const query = search.trim().toLowerCase();
    return records.filter((record) => {
      const matchesSearch =
        !query ||
        record.employeeName.toLowerCase().includes(query) ||
        record.employeeCode.toLowerCase().includes(query) ||
        record.department.toLowerCase().includes(query);
      const hasMissingId =
        (record.pfApplicable && (!record.uanNumber || !record.pfNumber)) ||
        (record.esicApplicable && !record.esicNumber);
      const matchesFilter =
        filter === "ALL" ||
        (filter === "MISSING" && hasMissingId) ||
        (filter === "PF" && record.pfApplicable) ||
        (filter === "ESIC" && record.esicApplicable);
      return matchesSearch && matchesFilter;
    });
  }, [records, search, filter]);

  const activeCount = records.filter(
    (record) => record.status === "ACTIVE",
  ).length;
  const pfCount = records.filter(
    (record) => record.pfApplicable && record.uanNumber && record.pfNumber,
  ).length;
  const esicCount = records.filter(
    (record) => record.esicApplicable && record.esicNumber,
  ).length;
  const missingCount = records.filter(
    (record) =>
      (record.pfApplicable && (!record.uanNumber || !record.pfNumber)) ||
      (record.esicApplicable && !record.esicNumber),
  ).length;

  function beginEdit(record: StatutoryRecord) {
    setEditingId(record.id);
    setDraft({ ...record });
    setMessage("");
  }

  function saveEdit() {
    if (!draft) return;
    setRecords((current) =>
      current.map((record) => (record.id === draft.id ? draft : record)),
    );
    setEditingId(null);
    setDraft(null);
    setMessage("Demo statutory record updated in local page state only.");
  }

  function cancelEdit() {
    setEditingId(null);
    setDraft(null);
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <ShieldCheck className="h-6 w-6 text-[#3E8828]" />
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">PF / ESIC</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Review employee statutory identifiers and recorded coverage flags.
          </p>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryCard
          label="Active employee records"
          value={String(activeCount)}
        />
        <SummaryCard label="PF identifiers recorded" value={String(pfCount)} />
        <SummaryCard
          label="ESIC identifiers recorded"
          value={String(esicCount)}
        />
        <SummaryCard
          label="Coverage details missing"
          value={String(missingCount)}
        />
      </div>

      {editingId && draft && (
        <Card>
          <CardContent className="space-y-4 p-5">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="font-semibold">Edit statutory details</h2>
                <p className="text-sm text-muted-foreground">
                  {draft.employeeName} · {draft.employeeCode}
                </p>
              </div>
              <Button
                variant="ghost"
                size="icon"
                aria-label="Close editor"
                onClick={cancelEdit}
              >
                <X />
              </Button>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              <Field label="UAN number">
                <Input
                  value={draft.uanNumber}
                  onChange={(event) =>
                    setDraft({ ...draft, uanNumber: event.target.value })
                  }
                />
              </Field>
              <Field label="PF account number">
                <Input
                  value={draft.pfNumber}
                  onChange={(event) =>
                    setDraft({ ...draft, pfNumber: event.target.value })
                  }
                />
              </Field>
              <Field label="ESIC number">
                <Input
                  value={draft.esicNumber}
                  onChange={(event) =>
                    setDraft({ ...draft, esicNumber: event.target.value })
                  }
                />
              </Field>
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={draft.pfApplicable}
                  onChange={(event) =>
                    setDraft({ ...draft, pfApplicable: event.target.checked })
                  }
                />
                PF recorded as applicable
              </label>
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={draft.esicApplicable}
                  onChange={(event) =>
                    setDraft({ ...draft, esicApplicable: event.target.checked })
                  }
                />
                ESIC recorded as applicable
              </label>
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={cancelEdit}>
                Cancel
              </Button>
              <Button onClick={saveEdit}>
                <Check className="mr-2 h-4 w-4" />
                Save Demo Changes
              </Button>
            </div>
          </CardContent>
        </Card>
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
        <div className="flex flex-col gap-3 border-b p-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-semibold">Statutory Register</h2>
            <p className="text-sm text-muted-foreground">
              {filteredRecords.length} of {records.length} demo records
            </p>
          </div>
          <div className="grid gap-2 sm:grid-cols-2">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                className="pl-9"
                aria-label="Search statutory records"
                placeholder="Employee or code"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </div>
            <select
              className="h-10 rounded-md border border-input bg-background px-3 text-sm"
              value={filter}
              onChange={(event) => setFilter(event.target.value)}
              aria-label="Filter statutory records"
            >
              <option value="ALL">All records</option>
              <option value="MISSING">Missing applicable IDs</option>
              <option value="PF">PF applicable</option>
              <option value="ESIC">ESIC applicable</option>
            </select>
          </div>
        </div>
        {filteredRecords.length === 0 ? (
          <CardContent className="py-12 text-center text-sm text-muted-foreground">
            No statutory records match this filter.
          </CardContent>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Employee</TableHead>
                  <TableHead>Department / site</TableHead>
                  <TableHead>UAN</TableHead>
                  <TableHead>PF account</TableHead>
                  <TableHead>ESIC</TableHead>
                  <TableHead>PF / ESIC coverage</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredRecords.map((record) => (
                  <TableRow key={record.id}>
                    <TableCell>
                      <p className="font-medium">{record.employeeName}</p>
                      <p className="text-xs text-muted-foreground">
                        {record.employeeCode}
                      </p>
                    </TableCell>
                    <TableCell>
                      <p>{record.department}</p>
                      <p className="max-w-[220px] truncate text-xs text-muted-foreground">
                        {record.siteName}
                      </p>
                    </TableCell>
                    <TableCell>{maskIdentifier(record.uanNumber)}</TableCell>
                    <TableCell>{maskIdentifier(record.pfNumber)}</TableCell>
                    <TableCell>{maskIdentifier(record.esicNumber)}</TableCell>
                    <TableCell>
                      <span
                        className={
                          record.pfApplicable
                            ? "text-green-700"
                            : "text-muted-foreground"
                        }
                      >
                        PF {record.pfApplicable ? "Yes" : "No"}
                      </span>
                      <span className="mx-2 text-muted-foreground">·</span>
                      <span
                        className={
                          record.esicApplicable
                            ? "text-green-700"
                            : "text-muted-foreground"
                        }
                      >
                        ESIC {record.esicApplicable ? "Yes" : "No"}
                      </span>
                    </TableCell>
                    <TableCell>
                      <span
                        className={
                          record.status === "ACTIVE"
                            ? "text-green-700"
                            : "text-muted-foreground"
                        }
                      >
                        {record.status === "ACTIVE" ? "Active" : "Inactive"}
                      </span>
                    </TableCell>
                    <TableCell>
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        aria-label={`Edit ${record.employeeName} statutory details`}
                        title="Edit statutory details"
                        onClick={() => beginEdit(record)}
                      >
                        <Pencil />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </Card>

      <p className="text-xs text-muted-foreground">
        Identifiers are masked in this register. Demo coverage flags are not
        eligibility determinations; verify statutory rules and access
        permissions before production use.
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
