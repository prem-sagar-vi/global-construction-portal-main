import axios from "axios";
import { useEffect, useMemo, useState } from "react";
import type { FormEvent, ReactNode } from "react";
import {
  Building2,
  MapPin,
  Pencil,
  Plus,
  Search,
  Trash2,
  Users,
} from "lucide-react";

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

import {
  createSite,
  deleteSite,
  getCurrentCompanyId,
  getSiteClients,
  getSites,
  updateSite,
  type SiteClientOption,
} from "../api/sites-api";
import type { SiteRecord, SiteRequest, SiteStatus } from "../types";

const selectClassName =
  "h-10 rounded-md border border-input bg-background px-3 text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring";

const statusLabels: Record<SiteStatus, string> = {
  ACTIVE: "Active",
  COMPLETED: "Completed",
  SUSPENDED: "Suspended",
  ON_HOLD: "On hold",
};

const statusStyles: Record<SiteStatus, string> = {
  ACTIVE: "bg-green-50 text-green-700",
  COMPLETED: "bg-slate-100 text-slate-700",
  SUSPENDED: "bg-red-50 text-red-700",
  ON_HOLD: "bg-amber-50 text-amber-800",
};

function getErrorMessage(error: unknown) {
  if (axios.isAxiosError(error)) {
    const responseData: unknown = error.response?.data;
    if (typeof responseData === "string") return responseData;
    if (
      typeof responseData === "object" &&
      responseData !== null &&
      !Array.isArray(responseData)
    ) {
      const body = responseData as Record<string, unknown>;
      if (typeof body.message === "string") return body.message;
      if (typeof body.error === "string") return body.error;
    }
    return error.message;
  }

  return error instanceof Error ? error.message : "Unexpected site error.";
}

function formatDate(value: string | null) {
  if (!value) return "—";
  const date = new Date(`${value.slice(0, 10)}T00:00:00`);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
}

function formatDateTime(value: string | null) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value.replace("T", " ");
  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

function getSiteRequest(
  formData: FormData,
  companyId: string,
  clientId: string,
): SiteRequest {
  const text = (name: string) => String(formData.get(name) ?? "").trim();

  return {
    companyId,
    clientId,
    siteCode: text("siteCode"),
    siteName: text("siteName"),
    location: text("location") || null,
    address: text("address") || null,
    city: text("city") || null,
    state: text("state") || null,
    pincode: text("pincode") || null,
    contractStartDate: text("contractStartDate") || null,
    contractEndDate: text("contractEndDate") || null,
    status: text("status") as SiteStatus,
  };
}

export function SitesPage() {
  const [sites, setSites] = useState<SiteRecord[]>([]);
  const [clients, setClients] = useState<SiteClientOption[]>([]);
  const [companyId, setCompanyId] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingClients, setIsLoadingClients] = useState(true);
  const [isLoadingCompany, setIsLoadingCompany] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [clientLookupError, setClientLookupError] = useState("");
  const [companyLookupError, setCompanyLookupError] = useState("");
  const [retryCount, setRetryCount] = useState(0);
  const [lookupRetryCount, setLookupRetryCount] = useState(0);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [showForm, setShowForm] = useState(false);
  const [editingSite, setEditingSite] = useState<SiteRecord | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [deletingSiteId, setDeletingSiteId] = useState<string | null>(null);
  const [formError, setFormError] = useState("");
  const [message, setMessage] = useState("");
  const [messageIsError, setMessageIsError] = useState(false);

  useEffect(() => {
    let isCurrent = true;

    getSites()
      .then((result) => {
        if (isCurrent) {
          setSites(result);
          setLoadError("");
        }
      })
      .catch((error: unknown) => {
        if (isCurrent) setLoadError(getErrorMessage(error));
      })
      .finally(() => {
        if (isCurrent) setIsLoading(false);
      });

    return () => {
      isCurrent = false;
    };
  }, [retryCount]);

  useEffect(() => {
    let isCurrent = true;

    getSiteClients()
      .then((result) => {
        if (isCurrent) {
          setClients(result);
          setClientLookupError("");
        }
      })
      .catch((error: unknown) => {
        if (isCurrent) setClientLookupError(getErrorMessage(error));
      })
      .finally(() => {
        if (isCurrent) setIsLoadingClients(false);
      });

    return () => {
      isCurrent = false;
    };
  }, [lookupRetryCount]);

  useEffect(() => {
    let isCurrent = true;

    getCurrentCompanyId()
      .then((result) => {
        if (isCurrent) {
          setCompanyId(result);
          setCompanyLookupError("");
        }
      })
      .catch((error: unknown) => {
        if (isCurrent) setCompanyLookupError(getErrorMessage(error));
      })
      .finally(() => {
        if (isCurrent) setIsLoadingCompany(false);
      });

    return () => {
      isCurrent = false;
    };
  }, [lookupRetryCount]);

  const clientNamesById = useMemo(
    () => new Map(clients.map((client) => [client.id, client.name])),
    [clients],
  );

  const filteredSites = useMemo(() => {
    const query = search.trim().toLowerCase();
    return sites.filter((site) => {
      const searchableFields = [
        site.siteCode,
        site.siteName,
        clientNamesById.get(site.clientId),
        site.location,
        site.address,
        site.city,
        site.state,
        site.pincode,
        site.contractStartDate,
        site.contractEndDate,
        site.status,
        site.createdAt,
        site.updatedAt,
      ];
      const matchesSearch =
        !query ||
        searchableFields.some((value) => value?.toLowerCase().includes(query));
      return (
        matchesSearch &&
        (statusFilter === "ALL" || site.status === statusFilter)
      );
    });
  }, [clientNamesById, sites, search, statusFilter]);

  const activeSites = sites.filter((site) => site.status === "ACTIVE").length;
  const clientCount = new Set(sites.map((site) => site.clientId)).size;

  function openCreateForm() {
    setEditingSite(null);
    setFormError("");
    setMessage("");
    setMessageIsError(false);
    setShowForm(true);
  }

  function openEditForm(site: SiteRecord) {
    setEditingSite(site);
    setFormError("");
    setMessage("");
    setMessageIsError(false);
    setShowForm(true);
  }

  function closeForm() {
    if (isSaving) return;
    setShowForm(false);
    setEditingSite(null);
    setFormError("");
    setMessageIsError(false);
  }

  async function saveSite(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSaving) return;

    const formData = new FormData(event.currentTarget);
    const enteredClientName = String(formData.get("clientName") ?? "").trim();
    const matchedClient = clients.find(
      (client) => client.name.toLocaleLowerCase() === enteredClientName.toLocaleLowerCase(),
    );
    if (!matchedClient) {
      setFormError("Enter the name of an existing client.");
      return;
    }

    const requestCompanyId = editingSite?.companyId || companyId;
    if (!requestCompanyId) {
      setFormError(
        companyLookupError ||
          "Could not determine the company for this site. Retry loading account details.",
      );
      return;
    }

    const siteRequest = getSiteRequest(
      formData,
      requestCompanyId,
      matchedClient.id,
    );
    if (
      siteRequest.contractStartDate &&
      siteRequest.contractEndDate &&
      siteRequest.contractEndDate < siteRequest.contractStartDate
    ) {
      setFormError("Contract end date cannot be before contract start date.");
      return;
    }

    setIsSaving(true);
    setFormError("");
    setMessage("");
    setMessageIsError(false);

    try {
      if (editingSite) {
        const updatedSite = await updateSite(editingSite.siteId, siteRequest);
        setSites((current) =>
          current.map((site) =>
            site.siteId === updatedSite.siteId ? updatedSite : site,
          ),
        );
        setMessage("Site updated successfully.");
      } else {
        const createdSite = await createSite(siteRequest);
        setSites((current) => [createdSite, ...current]);
        setMessage("Site created successfully.");
      }

      setShowForm(false);
      setEditingSite(null);
    } catch (error) {
      setFormError(getErrorMessage(error));
    } finally {
      setIsSaving(false);
    }
  }

  async function removeSite(site: SiteRecord) {
    if (
      deletingSiteId ||
      !window.confirm(`Delete site "${site.siteName}"? This cannot be undone.`)
    ) {
      return;
    }

    setDeletingSiteId(site.siteId);
    setMessage("");
    try {
      await deleteSite(site.siteId);
      setSites((current) =>
        current.filter((item) => item.siteId !== site.siteId),
      );
      setMessage("Site deleted successfully.");
      setMessageIsError(false);
    } catch (error) {
      setMessage(`Could not delete site: ${getErrorMessage(error)}`);
      setMessageIsError(true);
    } finally {
      setDeletingSiteId(null);
    }
  }

  if (isLoading) {
    return <GlobalLoader label="Loading sites" />;
  }

  if (loadError) {
    return (
      <div role="alert" className="space-y-3 p-6">
        <p className="text-sm text-red-700">
          Could not load sites: {loadError}
        </p>
        <button
          type="button"
          className="text-sm font-medium text-[#3E8828] underline"
          onClick={() => {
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
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <Building2 className="h-6 w-6 text-[#3E8828]" />
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">
              Sites &amp; Plants
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Manage sites, company and client details, contract dates, and status.
            </p>
          </div>
        </div>
        <Button type="button" onClick={openCreateForm}>
          <Plus className="mr-2 h-4 w-4" />
          Add Site
        </Button>
      </div>

      {showForm && (
        <Card>
          <CardContent className="p-5">
            <form
              key={editingSite?.siteId ?? "new-site"}
              onSubmit={saveSite}
              className="space-y-4"
            >
              <div>
                <h2 className="font-semibold">
                  {editingSite ? "Edit Site" : "New Site"}
                </h2>
                <p className="mt-1 text-xs text-muted-foreground">
                  Your company is selected automatically. Enter an existing client name.
                </p>
              </div>

              {(companyLookupError || clientLookupError) && (
                <div
                  role="alert"
                  className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900"
                >
                  <span>
                    {companyLookupError && `Company: ${companyLookupError}`}
                    {companyLookupError && clientLookupError && " "}
                    {clientLookupError && `Clients: ${clientLookupError}`}
                  </span>
                  <button
                    type="button"
                    className="font-medium underline"
                    onClick={() => {
                      setIsLoadingClients(true);
                      setIsLoadingCompany(true);
                      setLookupRetryCount((count) => count + 1);
                    }}
                  >
                    Retry
                  </button>
                </div>
              )}

              <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                <Field label="Client">
                  <Input
                    name="clientName"
                    required
                    maxLength={200}
                    placeholder="Enter client name"
                    defaultValue={
                      editingSite
                        ? clientNamesById.get(editingSite.clientId) ?? ""
                        : ""
                    }
                    disabled={
                      isSaving ||
                      isLoadingClients ||
                      clients.length === 0
                    }
                  />
                </Field>
                <Field label="Site code">
                  <Input
                    name="siteCode"
                    required
                    maxLength={30}
                    defaultValue={editingSite?.siteCode ?? ""}
                  />
                </Field>
                <Field label="Site name">
                  <Input
                    name="siteName"
                    required
                    maxLength={200}
                    defaultValue={editingSite?.siteName ?? ""}
                  />
                </Field>
                <Field label="Location">
                  <Input
                    name="location"
                    maxLength={200}
                    defaultValue={editingSite?.location ?? ""}
                  />
                </Field>
                <Field label="City">
                  <Input
                    name="city"
                    maxLength={100}
                    defaultValue={editingSite?.city ?? ""}
                  />
                </Field>
                <Field label="State">
                  <Input
                    name="state"
                    maxLength={100}
                    defaultValue={editingSite?.state ?? ""}
                  />
                </Field>
                <Field label="Pincode">
                  <Input
                    name="pincode"
                    maxLength={10}
                    defaultValue={editingSite?.pincode ?? ""}
                  />
                </Field>
                <Field label="Contract start date">
                  <Input
                    name="contractStartDate"
                    type="date"
                    defaultValue={editingSite?.contractStartDate ?? ""}
                  />
                </Field>
                <Field label="Contract end date">
                  <Input
                    name="contractEndDate"
                    type="date"
                    defaultValue={editingSite?.contractEndDate ?? ""}
                  />
                </Field>
                <Field label="Status">
                  <select
                    name="status"
                    className={`${selectClassName} w-full`}
                    defaultValue={editingSite?.status ?? "ACTIVE"}
                  >
                    {Object.entries(statusLabels).map(([value, label]) => (
                      <option key={value} value={value}>
                        {label}
                      </option>
                    ))}
                  </select>
                </Field>
                <Field label="Address">
                  <textarea
                    name="address"
                    rows={2}
                    className="min-h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    defaultValue={editingSite?.address ?? ""}
                  />
                </Field>
              </div>

              {formError && (
                <p
                  role="alert"
                  className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700"
                >
                  {formError}
                </p>
              )}

              <div className="flex justify-end gap-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={closeForm}
                  disabled={isSaving}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={
                    isSaving ||
                    isLoadingClients ||
                    (!editingSite && (isLoadingCompany || !companyId)) ||
                    (!editingSite && clients.length === 0)
                  }
                >
                  {isSaving
                    ? "Saving..."
                    : editingSite
                      ? "Save Changes"
                      : "Create Site"}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      <div className="grid gap-3 sm:grid-cols-3">
        <SummaryCard
          label="Total sites"
          value={String(sites.length)}
          icon={<Building2 className="h-5 w-5" />}
        />
        <SummaryCard
          label="Active sites"
          value={String(activeSites)}
          icon={<Users className="h-5 w-5" />}
        />
        <SummaryCard
          label="Clients represented"
          value={String(clientCount)}
          icon={<MapPin className="h-5 w-5" />}
        />
      </div>

      {message && (
        <p
          role={messageIsError ? "alert" : "status"}
          className={`rounded-md border p-3 text-sm ${
            messageIsError
              ? "border-red-200 bg-red-50 text-red-700"
              : "bg-white text-muted-foreground"
          }`}
        >
          {message}
        </p>
      )}

      <Card className="overflow-hidden">
        <div className="flex flex-col gap-3 border-b p-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-semibold">Site Register</h2>
            <p className="text-sm text-muted-foreground">
              {filteredSites.length} of {sites.length} sites
            </p>
          </div>
          <div className="grid gap-2 sm:grid-cols-2">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                className="pl-9"
                aria-label="Search sites"
                placeholder="Search any site attribute"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </div>
            <select
              className={selectClassName}
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
              aria-label="Filter sites by status"
            >
              <option value="ALL">All statuses</option>
              {Object.entries(statusLabels).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {filteredSites.length === 0 ? (
          <CardContent className="py-12 text-center text-sm text-muted-foreground">
            {sites.length === 0
              ? "No sites have been created yet."
              : "No sites match these filters."}
          </CardContent>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Site code</TableHead>
                  <TableHead>Site name</TableHead>
                  <TableHead>Client</TableHead>
                  <TableHead>Location</TableHead>
                  <TableHead>Address</TableHead>
                  <TableHead>City</TableHead>
                  <TableHead>State</TableHead>
                  <TableHead>Pincode</TableHead>
                  <TableHead>Contract start</TableHead>
                  <TableHead>Contract end</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Created at</TableHead>
                  <TableHead>Updated at</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredSites.map((site) => (
                  <TableRow key={site.siteId}>
                    <TableCell>{site.siteCode}</TableCell>
                    <TableCell className="font-medium">{site.siteName}</TableCell>
                    <TableCell>
                      {clientNamesById.get(site.clientId) ?? "Client unavailable"}
                    </TableCell>
                    <TableCell>{site.location || "—"}</TableCell>
                    <TableCell className="max-w-64 whitespace-normal">
                      {site.address || "—"}
                    </TableCell>
                    <TableCell>{site.city || "—"}</TableCell>
                    <TableCell>{site.state || "—"}</TableCell>
                    <TableCell>{site.pincode || "—"}</TableCell>
                    <TableCell>{formatDate(site.contractStartDate)}</TableCell>
                    <TableCell>{formatDate(site.contractEndDate)}</TableCell>
                    <TableCell>
                      <span
                        className={`rounded-full px-2.5 py-1 text-xs font-medium ${statusStyles[site.status]}`}
                      >
                        {statusLabels[site.status]}
                      </span>
                    </TableCell>
                    <TableCell>{formatDateTime(site.createdAt)}</TableCell>
                    <TableCell>{formatDateTime(site.updatedAt)}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1">
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          aria-label={`Edit ${site.siteName}`}
                          onClick={() => openEditForm(site)}
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          aria-label={`Delete ${site.siteName}`}
                          disabled={deletingSiteId !== null}
                          onClick={() => void removeSite(site)}
                        >
                          <Trash2 className="h-4 w-4 text-red-600" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </Card>
    </div>
  );
}

function Field({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <label className="space-y-2 text-sm font-medium">
      <span className="block">{label}</span>
      {children}
    </label>
  );
}

function SummaryCard({
  label,
  value,
  icon,
}: {
  label: string;
  value: string;
  icon: ReactNode;
}) {
  return (
    <Card>
      <CardContent className="flex items-center justify-between gap-3 p-4">
        <div>
          <p className="text-sm text-muted-foreground">{label}</p>
          <p className="mt-2 text-xl font-semibold">{value}</p>
        </div>
        <div className="rounded-lg bg-[#E8F3E3] p-2 text-[#3E8828]">{icon}</div>
      </CardContent>
    </Card>
  );
}
