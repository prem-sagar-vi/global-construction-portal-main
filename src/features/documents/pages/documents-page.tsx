import { useMemo, useState } from "react";
import type { FormEvent } from "react";
import { Check, FileText, Plus, Search, Upload, X } from "lucide-react";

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

import { documentRecords } from "../mock-data";
import type {
  DocumentVerificationStatus,
  DocumentType,
  EmployeeDocumentRecord,
} from "../types";

const selectClassName =
  "h-10 rounded-md border border-input bg-background px-3 text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring";

const typeLabels: Record<DocumentType, string> = {
  IDENTITY: "Identity",
  MEDICAL: "Medical",
  GATE_PASS: "Gate pass",
  CERTIFICATE: "Certificate",
  CONTRACT: "Contract",
  OTHER: "Other",
};

const statusStyles: Record<DocumentVerificationStatus, string> = {
  PENDING: "bg-amber-50 text-amber-800",
  VERIFIED: "bg-green-50 text-green-700",
  REJECTED: "bg-red-50 text-red-700",
};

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

function formatSize(bytes: number) {
  return bytes < 1024 * 1024
    ? `${Math.max(1, Math.round(bytes / 1024))} KB`
    : `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function DocumentsPage() {
  const [records, setRecords] =
    useState<EmployeeDocumentRecord[]>(documentRecords);
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [showForm, setShowForm] = useState(false);
  const [message, setMessage] = useState("");

  const filteredRecords = useMemo(() => {
    const query = search.trim().toLowerCase();
    return records.filter((record) => {
      const matchesSearch =
        !query ||
        record.employeeName.toLowerCase().includes(query) ||
        record.employeeCode.toLowerCase().includes(query) ||
        record.documentName.toLowerCase().includes(query) ||
        record.fileName.toLowerCase().includes(query);
      return (
        matchesSearch &&
        (typeFilter === "ALL" || record.documentType === typeFilter) &&
        (statusFilter === "ALL" || record.verificationStatus === statusFilter)
      );
    });
  }, [records, search, typeFilter, statusFilter]);

  const pendingCount = records.filter(
    (record) => record.verificationStatus === "PENDING",
  ).length;
  const verifiedCount = records.filter(
    (record) => record.verificationStatus === "VERIFIED",
  ).length;
  const expiringCount = records.filter((record) => {
    if (!record.expiryDate) return false;
    const expiry = new Date(`${record.expiryDate}T00:00:00`);
    const today = new Date();
    const daysUntilExpiry = (expiry.getTime() - today.getTime()) / 86400000;
    return daysUntilExpiry >= 0 && daysUntilExpiry <= 30;
  }).length;

  function addMetadata(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const file = data.get("file");
    const employeeName = String(data.get("employeeName") ?? "").trim();
    const employeeCode = String(data.get("employeeCode") ?? "").trim();
    const type = String(data.get("documentType") ?? "OTHER") as DocumentType;
    const issueDate = String(data.get("issueDate") ?? "");
    const expiryDate = String(data.get("expiryDate") ?? "");

    if (!(file instanceof File) || file.size === 0) {
      setMessage("Choose a file to add its metadata to this local demo.");
      return;
    }

    const newRecord: EmployeeDocumentRecord = {
      id: `doc-demo-${Date.now()}`,
      employeeCode,
      employeeName,
      documentType: type,
      documentName: String(data.get("documentName") ?? "").trim() || file.name,
      fileName: file.name,
      fileSize: file.size,
      mimeType: file.type || "application/octet-stream",
      issueDate,
      expiryDate,
      verificationStatus: "PENDING",
      uploadedAt: new Date().toISOString(),
    };
    setRecords((current) => [newRecord, ...current]);
    setShowForm(false);
    setMessage(
      `Metadata for ${file.name} added locally. The file itself was not uploaded.`,
    );
  }

  function setStatus(
    recordId: string,
    verificationStatus: DocumentVerificationStatus,
  ) {
    setRecords((current) =>
      current.map((record) =>
        record.id === recordId ? { ...record, verificationStatus } : record,
      ),
    );
    setMessage("Document review status updated in local demo state only.");
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <FileText className="h-6 w-6 text-[#3E8828]" />
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">Documents</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Track employee document metadata, review status, and expiry dates.
            </p>
          </div>
        </div>
        <Button onClick={() => setShowForm((open) => !open)}>
          <Plus className="mr-2 h-4 w-4" />
          {showForm ? "Close Form" : "Add Document"}
        </Button>
      </div>

      {showForm && (
        <Card>
          <CardContent className="p-5">
            <form onSubmit={addMetadata} className="space-y-4">
              <h2 className="font-semibold">Add Document Metadata</h2>
              <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                <Field label="Employee name">
                  <Input name="employeeName" required />
                </Field>
                <Field label="Employee code">
                  <Input name="employeeCode" required />
                </Field>
                <Field label="Document name">
                  <Input
                    name="documentName"
                    placeholder="Name shown in register"
                  />
                </Field>
                <Field label="Document type">
                  <select
                    name="documentType"
                    className={selectClassName}
                    defaultValue="IDENTITY"
                  >
                    {Object.entries(typeLabels).map(([value, label]) => (
                      <option key={value} value={value}>
                        {label}
                      </option>
                    ))}
                  </select>
                </Field>
                <Field label="Issue date">
                  <Input name="issueDate" type="date" />
                </Field>
                <Field label="Expiry date">
                  <Input name="expiryDate" type="date" />
                </Field>
                <Field label="Choose file">
                  <Input
                    name="file"
                    type="file"
                    accept=".pdf,.jpg,.jpeg,.png"
                    required
                  />
                </Field>
              </div>
              <div className="flex justify-end gap-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setShowForm(false)}
                >
                  Cancel
                </Button>
                <Button type="submit">
                  <Upload className="mr-2 h-4 w-4" />
                  Add Metadata
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      <div className="grid gap-3 sm:grid-cols-3">
        <SummaryCard label="Documents listed" value={String(records.length)} />
        <SummaryCard label="Pending review" value={String(pendingCount)} />
        <SummaryCard
          label="Expiring within 30 days"
          value={String(expiringCount)}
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
            <h2 className="font-semibold">Employee Document Register</h2>
            <p className="text-sm text-muted-foreground">
              {verifiedCount} verified · {pendingCount} pending
            </p>
          </div>
          <div className="grid gap-2 sm:grid-cols-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                className="pl-9"
                aria-label="Search documents"
                placeholder="Employee or document"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </div>
            <select
              className={selectClassName}
              value={typeFilter}
              onChange={(event) => setTypeFilter(event.target.value)}
              aria-label="Filter by document type"
            >
              <option value="ALL">All types</option>
              {Object.entries(typeLabels).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
            <select
              className={selectClassName}
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
              aria-label="Filter by verification status"
            >
              <option value="ALL">All review statuses</option>
              <option value="PENDING">Pending</option>
              <option value="VERIFIED">Verified</option>
              <option value="REJECTED">Rejected</option>
            </select>
          </div>
        </div>
        {filteredRecords.length === 0 ? (
          <CardContent className="py-12 text-center text-sm text-muted-foreground">
            No document metadata matches these filters.
          </CardContent>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Employee</TableHead>
                  <TableHead>Document</TableHead>
                  <TableHead>File</TableHead>
                  <TableHead>Issue date</TableHead>
                  <TableHead>Expiry</TableHead>
                  <TableHead>Review</TableHead>
                  <TableHead>Actions</TableHead>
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
                      <p>{record.documentName}</p>
                      <p className="text-xs text-muted-foreground">
                        {typeLabels[record.documentType]}
                      </p>
                    </TableCell>
                    <TableCell>
                      <p className="max-w-[200px] truncate">
                        {record.fileName}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {formatSize(record.fileSize)} · {record.mimeType}
                      </p>
                    </TableCell>
                    <TableCell>{formatDate(record.issueDate)}</TableCell>
                    <TableCell>{formatDate(record.expiryDate)}</TableCell>
                    <TableCell>
                      <span
                        className={`rounded-full px-2.5 py-1 text-xs font-medium ${statusStyles[record.verificationStatus]}`}
                      >
                        {record.verificationStatus}
                      </span>
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-1">
                        {record.verificationStatus !== "VERIFIED" && (
                          <Button
                            variant="ghost"
                            size="icon-sm"
                            aria-label={`Mark ${record.documentName} verified`}
                            title="Mark verified"
                            onClick={() => setStatus(record.id, "VERIFIED")}
                          >
                            <Check />
                          </Button>
                        )}
                        {record.verificationStatus !== "REJECTED" && (
                          <Button
                            variant="ghost"
                            size="icon-sm"
                            aria-label={`Reject ${record.documentName}`}
                            title="Reject document"
                            onClick={() => setStatus(record.id, "REJECTED")}
                          >
                            <X />
                          </Button>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </Card>

      <p className="text-xs text-muted-foreground">
        This demo stores document metadata only. Selected file contents are not
        uploaded or persisted. Restrict access to sensitive records in
        production.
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
