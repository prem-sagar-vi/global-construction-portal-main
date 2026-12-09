import { useCallback, useEffect, useMemo, useState } from "react";
import type { ChangeEvent } from "react";
import { apiClient } from "@/lib/api-client";
import "./attendance-page.css";

type AttendanceStatus =
  | "PRESENT"
  | "ABSENT"
  | "HALF_DAY"
  | "LEAVE"
  | "HOLIDAY"
  | "WEEK_OFF";

type StatusFilter = "ALL" | AttendanceStatus;

interface AttendanceEmployee {
  employeeId: string;
  employeeCode: string;
  employeeName: string;
  department: string;
  designation: string;
}

interface AttendanceSite {
  siteId: string;
  siteCode: string;
  siteName: string;
}

interface AttendanceInitialData {
  employees: AttendanceEmployee[];
  sites: AttendanceSite[];
}

interface AttendanceRecord {
  attendanceId: string | null;
  employeeId: string;
  employeeCode: string;
  employeeName: string;
  department: string;
  designation: string;
  siteId: string;
  siteCode: string;
  siteName: string;
  attendanceDate: string;
  attendanceStatus: AttendanceStatus;
  checkInTime: string | null;
  checkOutTime: string | null;
  regularHours: number | null;
  halfDayHours: number | null;
  overtimeHours: number | null;
  remarks: string | null;
  source: string | null;
  approvalStatus: string | null;
}

interface AttendanceRow {
  employeeId: string;
  employeeCode: string;
  employeeName: string;
  department: string;
  designation: string;

  attendanceId: string | null;
  siteId: string;
  siteCode: string;
  siteName: string;

  attendanceStatus: AttendanceStatus;
  regularHours: number;
  halfDayHours: number;
  overtimeHours: number;

  remarks: string;
  checkInTime: string;
  checkOutTime: string;

  source: string;
  approvalStatus: string;
  dirty: boolean;
}

interface AttendanceRequest {
  employeeId: string;
  siteCode: string;
  attendanceDate: string;
  attendanceStatus: AttendanceStatus;
  checkInTime: string | null;
  checkOutTime: string | null;
  regularHours: number;
  halfDayHours: number;
  overtimeHours: number;
  remarks: string;
}

const STATUS_OPTIONS: {
  value: AttendanceStatus;
  label: string;
}[] = [
  { value: "PRESENT", label: "Present" },
  { value: "ABSENT", label: "Absent" },
  { value: "HALF_DAY", label: "Half Day" },
  { value: "LEAVE", label: "Leave" },
  { value: "HOLIDAY", label: "Holiday" },
  { value: "WEEK_OFF", label: "Week Off" },
];

const STATUS_LABELS: Record<AttendanceStatus, string> = {
  PRESENT: "Present",
  ABSENT: "Absent",
  HALF_DAY: "Half Day",
  LEAVE: "Leave",
  HOLIDAY: "Holiday",
  WEEK_OFF: "Week Off",
};

function getToday(): string {
  const date = new Date();

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function getStatusHours(status: AttendanceStatus) {
  if (status === "PRESENT") {
    return {
      regularHours: 8,
      halfDayHours: 0,
    };
  }

  if (status === "HALF_DAY") {
    return {
      regularHours: 0,
      halfDayHours: 4,
    };
  }

  return {
    regularHours: 0,
    halfDayHours: 0,
  };
}

function getStatusDays(status: AttendanceStatus): number {
  if (status === "PRESENT") return 1;
  if (status === "HALF_DAY") return 0.5;

  return 0;
}

function getStatusClass(status: AttendanceStatus): string {
  return `attendance-status attendance-status-${status.toLowerCase()}`;
}

function createRow(
  employee: AttendanceEmployee,
  site: AttendanceSite,
  record?: AttendanceRecord
): AttendanceRow {
  const status = record?.attendanceStatus ?? "PRESENT";

  const defaultHours = getStatusHours(status);

  return {
    employeeId: employee.employeeId,
    employeeCode: employee.employeeCode,
    employeeName: employee.employeeName,
    department: employee.department,
    designation: employee.designation,

    attendanceId: record?.attendanceId ?? null,
    siteId: record?.siteId ?? site.siteId,
    siteCode: record?.siteCode ?? site.siteCode,
    siteName: record?.siteName ?? site.siteName,

    attendanceStatus: status,

    regularHours: Number(
      record?.regularHours ?? defaultHours.regularHours
    ),

    halfDayHours: Number(
      record?.halfDayHours ?? defaultHours.halfDayHours
    ),

    overtimeHours: Number(record?.overtimeHours ?? 0),

    remarks: record?.remarks ?? "",

    checkInTime: record?.checkInTime?.substring(11, 16) ?? "",
    checkOutTime: record?.checkOutTime?.substring(11, 16) ?? "",

    source: record?.source ?? "WEB",
    approvalStatus: record?.approvalStatus ?? "DRAFT",

    dirty: false,
  };
}

function formatTime(value: string): string | null {
  if (!value) return null;

  return value.length === 5 ? `${value}:00` : value;
}

export function AttendancePage() {
  const [initialData, setInitialData] =
    useState<AttendanceInitialData>({
      employees: [],
      sites: [],
    });

  const [rows, setRows] = useState<AttendanceRow[]>([]);
  const [originalRows, setOriginalRows] = useState<AttendanceRow[]>([]);

  const [attendanceDate, setAttendanceDate] = useState(getToday());
  const [selectedSite, setSelectedSite] = useState("ALL");

  const [statusFilter, setStatusFilter] =
    useState<StatusFilter>("ALL");

  const [search, setSearch] = useState("");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const [showUnsavedWarning, setShowUnsavedWarning] =
    useState(false);

  const unsavedCount = useMemo(
    () => rows.filter((row) => row.dirty).length,
    [rows]
  );

  const loadAttendance = useCallback(async () => {
    setLoading(true);
    setError("");
    setMessage("");

    try {
      const [initialResponse, recordsResponse] =
        await Promise.all([
          apiClient.get<AttendanceInitialData>("/attendance"),

          apiClient.get<AttendanceRecord[]>(
            "/attendance/records",
            {
              params: {
                date: attendanceDate,
              },
            }
          ),
        ]);

      const initial = initialResponse.data;
      const records = recordsResponse.data ?? [];

      const employees = initial.employees ?? [];
      const sites = initial.sites ?? [];

      setInitialData({
        employees,
        sites,
      });

      const nextRows: AttendanceRow[] = [];

      for (const employee of employees) {
        const employeeRecords = records.filter(
          (record) => record.employeeId === employee.employeeId
        );

        if (employeeRecords.length > 0) {
          for (const record of employeeRecords) {
            const site = sites.find(
              (item) => item.siteCode === record.siteCode
            );

            if (site) {
              nextRows.push(
                createRow(employee, site, record)
              );
            }
          }
        } else if (sites.length > 0) {
          nextRows.push(
            createRow(employee, sites[0])
          );
        }
      }

      setRows(nextRows);
      setOriginalRows(nextRows.map((row) => ({ ...row })));

      setShowUnsavedWarning(false);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load attendance."
      );
    } finally {
      setLoading(false);
    }
  }, [attendanceDate]);

  useEffect(() => {
    void loadAttendance();
  }, [loadAttendance]);

  const updateRow = (
    employeeId: string,
    field: keyof AttendanceRow,
    value: string | number
  ) => {
    setRows((previous) =>
      previous.map((row) => {
        if (row.employeeId !== employeeId) {
          return row;
        }

        const updated: AttendanceRow = {
          ...row,
          [field]: value,
          dirty: true,
        };

        if (field === "attendanceStatus") {
          const hours = getStatusHours(
            value as AttendanceStatus
          );

          updated.regularHours = hours.regularHours;
          updated.halfDayHours = hours.halfDayHours;
        }

        if (field === "siteCode") {
          const site = initialData.sites.find(
            (item) => item.siteCode === value
          );

          if (site) {
            updated.siteId = site.siteId;
            updated.siteName = site.siteName;
          }
        }

        return updated;
      })
    );
  };

  const visibleRows = useMemo(() => {
    const query = search.trim().toLowerCase();

    return rows.filter((row) => {
      const matchesSite =
        selectedSite === "ALL" ||
        row.siteCode === selectedSite;

      const matchesStatus =
        statusFilter === "ALL" ||
        row.attendanceStatus === statusFilter;

      const matchesSearch =
        !query ||
        row.employeeName.toLowerCase().includes(query) ||
        row.employeeCode.toLowerCase().includes(query) ||
        row.designation.toLowerCase().includes(query) ||
        row.department.toLowerCase().includes(query);

      return matchesSite && matchesStatus && matchesSearch;
    });
  }, [rows, selectedSite, statusFilter, search]);

  const summary = useMemo(() => {
    const siteRows = rows.filter(
      (row) =>
        selectedSite === "ALL" ||
        row.siteCode === selectedSite
    );

    return {
      total: siteRows.length,

      present: siteRows.filter(
        (row) => row.attendanceStatus === "PRESENT"
      ).length,

      absent: siteRows.filter(
        (row) => row.attendanceStatus === "ABSENT"
      ).length,

      halfDay: siteRows.filter(
        (row) => row.attendanceStatus === "HALF_DAY"
      ).length,

      overtime: siteRows.reduce(
        (sum, row) => sum + Number(row.overtimeHours || 0),
        0
      ),
    };
  }, [rows, selectedSite]);

  const markFilteredPresent = () => {
    const visibleIds = new Set(
      visibleRows.map((row) => row.employeeId)
    );

    setRows((previous) =>
      previous.map((row) => {
        if (!visibleIds.has(row.employeeId)) {
          return row;
        }

        return {
          ...row,
          attendanceStatus: "PRESENT",
          regularHours: 8,
          halfDayHours: 0,
          dirty: true,
        };
      })
    );
  };

  const resetChanges = () => {
    if (unsavedCount === 0) return;

    const confirmed = window.confirm(
      "Discard all unsaved attendance changes?"
    );

    if (!confirmed) return;

    setRows(originalRows.map((row) => ({ ...row })));

    setError("");
    setMessage("Unsaved changes have been discarded.");

    setShowUnsavedWarning(false);
  };

  const saveAttendance = async () => {
    const changedRows = rows.filter((row) => row.dirty);

    if (changedRows.length === 0) {
      setMessage("There are no unsaved attendance changes.");
      return;
    }

    setSaving(true);
    setError("");
    setMessage("");

    let savedCount = 0;

    const failedEmployees: string[] = [];
    const savedRows: AttendanceRow[] = [];

    for (const row of changedRows) {
      const request: AttendanceRequest = {
        employeeId: row.employeeId,
        siteCode: row.siteCode,
        attendanceDate,

        attendanceStatus: row.attendanceStatus,

        checkInTime: formatTime(row.checkInTime),
        checkOutTime: formatTime(row.checkOutTime),

        regularHours: Number(row.regularHours || 0),
        halfDayHours: Number(row.halfDayHours || 0),
        overtimeHours: Number(row.overtimeHours || 0),

        remarks: row.remarks.trim(),
      };

      try {
        const response = await apiClient.put<AttendanceRecord>(
          "/attendance/mark",
          request
        );

        const saved = response.data;

        savedRows.push({
          ...row,

          attendanceId: saved.attendanceId,
          attendanceStatus: saved.attendanceStatus,

          regularHours: Number(
            saved.regularHours ?? row.regularHours
          ),

          halfDayHours: Number(
            saved.halfDayHours ?? row.halfDayHours
          ),

          overtimeHours: Number(
            saved.overtimeHours ?? row.overtimeHours
          ),

          remarks: saved.remarks ?? row.remarks,

          source: saved.source ?? row.source,

          approvalStatus:
            saved.approvalStatus ?? row.approvalStatus,

          dirty: false,
        });

        savedCount++;
      } catch {
        failedEmployees.push(row.employeeCode);
      }
    }

    setRows((previous) =>
      previous.map((row) => {
        const saved = savedRows.find(
          (item) =>
            item.employeeId === row.employeeId &&
            item.siteCode === row.siteCode
        );

        return saved ?? row;
      })
    );

    setOriginalRows((previous) =>
      previous.map((row) => {
        const saved = savedRows.find(
          (item) =>
            item.employeeId === row.employeeId &&
            item.siteCode === row.siteCode
        );

        return saved ?? row;
      })
    );

    setSaving(false);

    if (failedEmployees.length > 0) {
      setError(
        `${savedCount} records saved. ${failedEmployees.length} failed: ${failedEmployees.join(", ")}. Failed records remain unsaved and can be retried.`
      );
    } else {
      setMessage(
        `${savedCount} attendance records saved successfully.`
      );
    }
  };

  const exportCsv = () => {
    const headers = [
      "Employee Code",
      "Employee Name",
      "Department",
      "Designation",
      "Site",
      "Date",
      "Status",
      "Regular Hours",
      "Half Day Hours",
      "Overtime Hours",
      "Remarks",
      "Source",
      "Approval Status",
    ];

    const csvRows = visibleRows.map((row) => [
      row.employeeCode,
      row.employeeName,
      row.department,
      row.designation,
      row.siteName,
      attendanceDate,
      STATUS_LABELS[row.attendanceStatus],
      row.regularHours,
      row.halfDayHours,
      row.overtimeHours,
      row.remarks,
      row.source,
      row.approvalStatus,
    ]);

    const csv = [headers, ...csvRows]
      .map((values) =>
        values
          .map((value) =>
            `"${String(value ?? "").replace(/"/g, '""')}"`
          )
          .join(",")
      )
      .join("\n");

    const blob = new Blob([csv], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = `attendance-${attendanceDate}.csv`;

    link.click();

    URL.revokeObjectURL(url);
  };

  const handleDateChange = (
    event: ChangeEvent<HTMLInputElement>
  ) => {
    if (unsavedCount > 0) {
      const confirmed = window.confirm(
        "You have unsaved attendance changes. Discard them and change the date?"
      );

      if (!confirmed) return;
    }

    setAttendanceDate(event.target.value);
  };

  return (
    <div className="attendance-page">
     
      <div className="attendance-header">
        <div>
          <h1 className="attendance-title">
            Attendance
          </h1>

          <div className="attendance-subtitle">
            Record and review daily employee attendance, overtime and site-wise workforce presence.
          </div>
        </div>

        <div className="attendance-actions">
          <button
            className="attendance-button"
            onClick={exportCsv}
            disabled={visibleRows.length === 0}
          >
            Export CSV
          </button>

          <button
            className="attendance-button"
            onClick={resetChanges}
            disabled={saving || unsavedCount === 0}
          >
            Reset Changes
          </button>

          <button
            className="attendance-button attendance-button-primary"
            onClick={saveAttendance}
            disabled={saving || loading || unsavedCount === 0}
          >
            {saving
              ? "Saving..."
              : `Save Attendance (${unsavedCount})`}
          </button>
        </div>
      </div>

      {error && (
        <div className="attendance-message attendance-error">
          {error}
        </div>
      )}

      {message && (
        <div className="attendance-message attendance-success">
          {message}
        </div>
      )}

      <div className="attendance-summary">
        {[
          ["Employees Listed", summary.total],
          ["Present", summary.present],
          ["Absent", summary.absent],
          ["Half Day", summary.halfDay],
          ["Overtime", `${summary.overtime.toFixed(1)} hrs`],
        ].map(([label, value]) => (
          <div
            className="attendance-card"
            key={String(label)}
          >
            <div className="attendance-card-icon">✓</div>

            <div className="attendance-card-label">
              {label}
            </div>

            <div className="attendance-card-value">
              {value}
            </div>
          </div>
        ))}
      </div>

      <div className="attendance-panel">
        <div className="attendance-filters">
          <div className="attendance-field">
            <label htmlFor="attendance-date">
              Attendance Date
            </label>

            <input
              id="attendance-date"
              type="date"
              value={attendanceDate}
              max={getToday()}
              onChange={handleDateChange}
            />
          </div>

          <div className="attendance-field">
            <label htmlFor="attendance-site">
              Site / Plant
            </label>

            <select
              id="attendance-site"
              value={selectedSite}
              onChange={(event) =>
                setSelectedSite(event.target.value)
              }
            >
              <option value="ALL">All Sites</option>

              {initialData.sites.map((site) => (
                <option
                  key={site.siteCode}
                  value={site.siteCode}
                >
                  {site.siteName}
                </option>
              ))}
            </select>
          </div>

          <div className="attendance-field">
            <label htmlFor="attendance-status">
              Attendance Status
            </label>

            <select
              id="attendance-status"
              value={statusFilter}
              onChange={(event) =>
                setStatusFilter(
                  event.target.value as StatusFilter
                )
              }
            >
              <option value="ALL">All Statuses</option>

              {STATUS_OPTIONS.map((status) => (
                <option
                  key={status.value}
                  value={status.value}
                >
                  {status.label}
                </option>
              ))}
            </select>
          </div>

          <div className="attendance-field">
            <label htmlFor="attendance-search">
              Search Employee
            </label>

            <input
              id="attendance-search"
              type="search"
              placeholder="Name, code or designation"
              value={search}
              onChange={(event) =>
                setSearch(event.target.value)
              }
            />
          </div>
        </div>

        <div className="attendance-filter-footer">
          <span>
            {visibleRows.length} attendance records for{" "}
            {attendanceDate}
          </span>

          <button
            className="attendance-button"
            onClick={markFilteredPresent}
            disabled={loading || visibleRows.length === 0}
          >
            Mark filtered site present
          </button>
        </div>
      </div>

      <div className="attendance-panel">
        <div className="attendance-register-header">
          <div>
            <h3 style={{ margin: "0 0 6px" }}>
              Daily Attendance Register
            </h3>

            <p style={{ color: "#64748b", margin: 0 }}>
              Change each employee's status, overtime and remarks before saving.
            </p>
          </div>

          <span
            className={`attendance-unsaved ${
              unsavedCount > 0 ? "has-changes" : ""
            }`}
          >
            {unsavedCount > 0
              ? `${unsavedCount} unsaved changes`
              : "All changes saved"}
          </span>
        </div>

        {loading ? (
          <div className="attendance-empty">
            Loading attendance...
          </div>
        ) : visibleRows.length === 0 ? (
          <div className="attendance-empty">
            No attendance records found for the selected filters.
          </div>
        ) : (
          <div className="attendance-table-wrap">
            <table className="attendance-table">
              <thead>
                <tr>
                  <th>Employee</th>
                  <th>Designation</th>
                  <th>Site / Plant</th>
                  <th>Status</th>
                  <th>Days</th>
                  <th>OT Hours</th>
                  <th>Remarks</th>
                  <th>Source</th>
                </tr>
              </thead>

              <tbody>
                {visibleRows.map((row) => (
                  <tr
                    key={`${row.employeeId}_${row.siteCode}`}
                  >
                    <td>
                      <div className="attendance-employee-name">
                        {row.employeeName}
                      </div>

                      <div className="attendance-employee-code">
                        {row.employeeCode}
                      </div>
                    </td>

                    <td>{row.designation}</td>

                    <td>
                      <select
                        value={row.siteCode}
                        onChange={(event) =>
                          updateRow(
                            row.employeeId,
                            "siteCode",
                            event.target.value
                          )
                        }
                      >
                        {initialData.sites.map((site) => (
                          <option
                            key={site.siteCode}
                            value={site.siteCode}
                          >
                            {site.siteName}
                          </option>
                        ))}
                      </select>
                    </td>

                    <td>
                      <select
                        value={row.attendanceStatus}
                        onChange={(event) =>
                          updateRow(
                            row.employeeId,
                            "attendanceStatus",
                            event.target.value
                          )
                        }
                      >
                        {STATUS_OPTIONS.map((status) => (
                          <option
                            key={status.value}
                            value={status.value}
                          >
                            {status.label}
                          </option>
                        ))}
                      </select>

                      <span
                        className={getStatusClass(
                          row.attendanceStatus
                        )}
                      >
                        {STATUS_LABELS[row.attendanceStatus]}
                      </span>
                    </td>

                    <td>
                      {getStatusDays(row.attendanceStatus).toFixed(1)}
                    </td>

                    <td>
                      <input
                        type="number"
                        min="0"
                        max="99.99"
                        step="0.25"
                        value={row.overtimeHours}
                        onChange={(event) =>
                          updateRow(
                            row.employeeId,
                            "overtimeHours",
                            Number(event.target.value)
                          )
                        }
                      />
                    </td>

                    <td>
                      <input
                        type="text"
                        placeholder="Add remark"
                        value={row.remarks}
                        onChange={(event) =>
                          updateRow(
                            row.employeeId,
                            "remarks",
                            event.target.value
                          )
                        }
                      />
                    </td>

                    <td>{row.source}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}





// import type { ReactNode } from "react";
// import { useEffect, useMemo, useState } from "react";
// import {
//   CalendarDays,
//   Check,
//   Clock3,
//   Download,
//   Save,
//   Search,
//   Users,
// } from "lucide-react";

// import { Button } from "@/components/ui/button";
// import { Card, CardContent } from "@/components/ui/card";
// import { GlobalLoader } from "@/components/common/GlobalLoader";
// import { Input } from "@/components/ui/input";
// import {
//   Select,
//   SelectContent,
//   SelectItem,
//   SelectTrigger,
//   SelectValue,
// } from "@/components/ui/select";
// import {
//   Table,
//   TableBody,
//   TableCell,
//   TableHead,
//   TableHeader,
//   TableRow,
// } from "@/components/ui/table";

// import { getAttendanceRecords } from "../api/attendance-api";
// import { attendanceRecords } from "../mock-data";
// import { AttendanceStatusBadge } from "../components/attendance-status-badge";
// import type { AttendanceRecord, AttendanceStatus } from "../types";

// const statusOptions: { value: AttendanceStatus; label: string }[] = [
//   { value: "PRESENT", label: "Present" },
//   { value: "ABSENT", label: "Absent" },
//   { value: "HALF_DAY", label: "Half Day" },
//   { value: "LEAVE", label: "Leave" },
//   { value: "HOLIDAY", label: "Holiday" },
//   { value: "WEEK_OFF", label: "Week Off" },
// ];

// const statusDays: Record<AttendanceStatus, number> = {
//   PRESENT: 1,
//   ABSENT: 0,
//   HALF_DAY: 0.5,
//   LEAVE: 0,
//   HOLIDAY: 0,
//   WEEK_OFF: 0,
// };

// export function AttendancePage() {
//   const [records, setRecords] = useState<AttendanceRecord[]>(attendanceRecords);
//   const [isLoading, setIsLoading] = useState(true);
//   const [loadError, setLoadError] = useState(false);
//   const [retryCount, setRetryCount] = useState(0);

//   const [selectedDate, setSelectedDate] = useState("2026-10-25");
//   const [selectedSite, setSelectedSite] = useState("ALL");
//   const [selectedStatus, setSelectedStatus] = useState("ALL");
//   const [search, setSearch] = useState("");
//   const [saveMessage, setSaveMessage] = useState("");

//   useEffect(() => {
//     let isCurrent = true;

//     getAttendanceRecords()
//       .then((result) => {
//         if (isCurrent && result.length > 0) {
//           setRecords(result);
//         }
//       })
//       .catch(() => {
//         if (isCurrent) setLoadError(true);
//       })
//       .finally(() => {
//         if (isCurrent) setIsLoading(false);
//       });

//     return () => {
//       isCurrent = false;
//     };
//   }, [retryCount]);

//   const siteOptions = useMemo(
//     () =>
//       [
//         ...new Map(
//           records.map((record) => [record.siteId, record.siteName]),
//         ).entries(),
//       ].map(([id, name]) => ({ id, name })),
//     [records],
//   );

//   const filteredRecords = useMemo(() => {
//     const query = search.trim().toLowerCase();

//     return records.filter((record) => {
//       const matchesDate = record.date === selectedDate;
//       const matchesSite =
//         selectedSite === "ALL" || record.siteId === selectedSite;
//       const matchesStatus =
//         selectedStatus === "ALL" || record.status === selectedStatus;

//       const matchesSearch =
//         !query ||
//         record.employeeName.toLowerCase().includes(query) ||
//         record.employeeCode.toLowerCase().includes(query) ||
//         record.designation.toLowerCase().includes(query);

//       return matchesDate && matchesSite && matchesStatus && matchesSearch;
//     });
//   }, [records, selectedDate, selectedSite, selectedStatus, search]);

//   const summary = useMemo(() => {
//     const result = {
//       total: filteredRecords.length,
//       present: 0,
//       absent: 0,
//       halfDay: 0,
//       other: 0,
//       overtime: 0,
//     };

//     for (const record of filteredRecords) {
//       if (record.status === "PRESENT") result.present += 1;
//       else if (record.status === "ABSENT") result.absent += 1;
//       else if (record.status === "HALF_DAY") result.halfDay += 1;
//       else result.other += 1;

//       result.overtime += record.overtimeHours;
//     }

//     return result;
//   }, [filteredRecords]);

//   function updateRecord(id: string, changes: Partial<AttendanceRecord>) {
//     setRecords((current) =>
//       current.map((record) =>
//         record.id === id ? { ...record, ...changes } : record,
//       ),
//     );
//     setSaveMessage("");
//   }

//   function markAllPresent() {
//     setRecords((current) =>
//       current.map((record) => {
//         const inScope =
//           record.date === selectedDate &&
//           (selectedSite === "ALL" || record.siteId === selectedSite);

//         return inScope ? { ...record, status: "PRESENT" } : record;
//       }),
//     );
//     setSaveMessage("");
//   }

//   function handleSaveDraft() {
//     // Demo only: this updates local component state.
//     // Connect this to POST/PUT /api/v1/attendance when the API is ready.
//     setSaveMessage(
//       "Draft updated in this browser session. Backend saving is not connected yet.",
//     );
//   }

//   if (isLoading) {
//     return <GlobalLoader label="Loading attendance" />;
//   }

//   if (loadError) {
//     return (
//       <div role="alert" className="space-y-3 p-6">
//         <p className="text-sm text-red-700">Could not load attendance data.</p>
//         <button
//           type="button"
//           className="text-sm font-medium text-[#3E8828] underline"
//           onClick={() => {
//             setLoadError(false);
//             setIsLoading(true);
//             setRetryCount((count) => count + 1);
//           }}
//         >
//           Retry
//         </button>
//       </div>
//     );
//   }

//   function exportCsv() {
//     const headers = [
//       "Employee Code",
//       "Employee Name",
//       "Designation",
//       "Site",
//       "Date",
//       "Status",
//       "Attendance Days",
//       "Overtime Hours",
//       "Remarks",
//     ];

//     const rows = filteredRecords.map((record) => [
//       record.employeeCode,
//       record.employeeName,
//       record.designation,
//       record.siteName,
//       record.date,
//       record.status,
//       statusDays[record.status],
//       record.overtimeHours,
//       record.remarks,
//     ]);

//     const escapeCsv = (value: string | number) =>
//       `"${String(value).replace(/"/g, '""')}"`;

//     const csv = [headers, ...rows]
//       .map((row) => row.map(escapeCsv).join(","))
//       .join("\r\n");

//     const blob = new Blob(["\uFEFF" + csv], {
//       type: "text/csv;charset=utf-8;",
//     });

//     const url = URL.createObjectURL(blob);
//     const anchor = document.createElement("a");
//     anchor.href = url;
//     anchor.download = `attendance-${selectedDate}.csv`;
//     anchor.click();
//     URL.revokeObjectURL(url);
//   }

//   return (
//     <div className="space-y-6">
//       <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
//         <div>
//           <div className="flex items-center gap-2">
//             <CalendarDays className="h-6 w-6 text-[#3E8828]" />
//             <h1 className="text-2xl font-semibold tracking-tight">
//               Attendance
//             </h1>
//           </div>

//           <p className="mt-1 text-sm text-muted-foreground">
//             Record and review daily employee attendance, overtime and site-wise
//             workforce presence.
//           </p>
//         </div>

//         <div className="flex flex-wrap gap-2">
//           <Button variant="outline" onClick={exportCsv}>
//             <Download className="mr-2 h-4 w-4" />
//             Export CSV
//           </Button>

//           <Button
//             onClick={handleSaveDraft}
//             className="bg-[#3E8828] hover:bg-[#347321]"
//           >
//             <Save className="mr-2 h-4 w-4" />
//             Save Draft
//           </Button>
//         </div>
//       </div>

//       <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
//         <SummaryCard
//           label="Employees Listed"
//           value={summary.total}
//           icon={<Users className="h-5 w-5" />}
//         />
//         <SummaryCard
//           label="Present"
//           value={summary.present}
//           detail="Full day"
//           icon={<Check className="h-5 w-5" />}
//         />
//         <SummaryCard
//           label="Absent"
//           value={summary.absent}
//           icon={<Users className="h-5 w-5" />}
//         />
//         <SummaryCard
//           label="Half Day"
//           value={summary.halfDay}
//           icon={<Clock3 className="h-5 w-5" />}
//         />
//         <SummaryCard
//           label="Overtime"
//           value={`${summary.overtime.toFixed(1)} hrs`}
//           detail="Total listed hours"
//           icon={<Clock3 className="h-5 w-5" />}
//         />
//       </div>

//       <Card>
//         <CardContent className="space-y-4 p-4">
//           <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-4">
//             <div>
//               <label className="mb-2 block text-sm font-medium">
//                 Attendance Date
//               </label>
//               <Input
//                 type="date"
//                 value={selectedDate}
//                 onChange={(event) => setSelectedDate(event.target.value)}
//               />
//             </div>

//             <div>
//               <label className="mb-2 block text-sm font-medium">
//                 Site / Plant
//               </label>
//               <Select
//                 value={selectedSite}
//                 onValueChange={(value) => {
//                   if (value !== null) setSelectedSite(value);
//                 }}
//               >
//                 <SelectTrigger className="w-full">
//                   <SelectValue className="truncate">
//                     {selectedSite === "ALL"
//                       ? "All Sites"
//                       : (siteOptions.find((site) => site.id === selectedSite)
//                           ?.name ?? selectedSite)}
//                   </SelectValue>
//                 </SelectTrigger>
//                 <SelectContent>
//                   <SelectItem value="ALL">All Sites</SelectItem>
//                   {siteOptions.map((site) => (
//                     <SelectItem key={site.id} value={site.id}>
//                       {site.name}
//                     </SelectItem>
//                   ))}
//                 </SelectContent>
//               </Select>
//             </div>

//             <div>
//               <label className="mb-2 block text-sm font-medium">
//                 Attendance Status
//               </label>
//               <Select
//                 value={selectedStatus}
//                 onValueChange={(value) => {
//                   if (value !== null) setSelectedStatus(value);
//                 }}
//               >
//                 <SelectTrigger className="w-full">
//                   <SelectValue>
//                     {selectedStatus === "ALL"
//                       ? "All Statuses"
//                       : (statusOptions.find(
//                           (option) => option.value === selectedStatus,
//                         )?.label ?? selectedStatus)}
//                   </SelectValue>
//                 </SelectTrigger>
//                 <SelectContent>
//                   <SelectItem value="ALL">All Statuses</SelectItem>
//                   {statusOptions.map((option) => (
//                     <SelectItem key={option.value} value={option.value}>
//                       {option.label}
//                     </SelectItem>
//                   ))}
//                 </SelectContent>
//               </Select>
//             </div>

//             <div>
//               <label className="mb-2 block text-sm font-medium">
//                 Search Employee
//               </label>
//               <div className="relative">
//                 <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
//                 <Input
//                   className="pl-9"
//                   placeholder="Name, code or designation"
//                   value={search}
//                   onChange={(event) => setSearch(event.target.value)}
//                 />
//               </div>
//             </div>
//           </div>

//           <div className="flex flex-wrap items-center justify-between gap-3 border-t pt-4">
//             <p className="text-sm text-muted-foreground">
//               {filteredRecords.length} attendance records for{" "}
//               {selectedDate || "selected date"}
//             </p>

//             <Button variant="outline" onClick={markAllPresent}>
//               <Check className="mr-2 h-4 w-4" />
//               Mark filtered site present
//             </Button>
//           </div>
//         </CardContent>
//       </Card>

//       {saveMessage && (
//         <div
//           role="status"
//           className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900"
//         >
//           {saveMessage}
//         </div>
//       )}

//       <Card className="overflow-hidden">
//         <div className="border-b p-4">
//           <h2 className="font-semibold">Daily Attendance Register</h2>
//           <p className="mt-1 text-sm text-muted-foreground">
//             Change each employee's status, overtime and remarks before saving
//             the draft.
//           </p>
//         </div>

//         {filteredRecords.length === 0 ? (
//           <div className="flex min-h-[220px] items-center justify-center p-6 text-center">
//             <div>
//               <p className="font-medium">No attendance records found</p>
//               <p className="mt-1 text-sm text-muted-foreground">
//                 Try another date, site or filter.
//               </p>
//             </div>
//           </div>
//         ) : (
//           <div className="overflow-x-auto">
//             <Table>
//               <TableHeader>
//                 <TableRow>
//                   <TableHead>Employee</TableHead>
//                   <TableHead>Designation</TableHead>
//                   <TableHead>Site / Plant</TableHead>
//                   <TableHead>Status</TableHead>
//                   <TableHead>Days</TableHead>
//                   <TableHead>OT Hours</TableHead>
//                   <TableHead>Remarks</TableHead>
//                   <TableHead>Source</TableHead>
//                 </TableRow>
//               </TableHeader>

//               <TableBody>
//                 {filteredRecords.map((record) => (
//                   <TableRow key={record.id}>
//                     <TableCell>
//                       <p className="font-medium">{record.employeeName}</p>
//                       <p className="text-xs text-muted-foreground">
//                         {record.employeeCode}
//                       </p>
//                     </TableCell>

//                     <TableCell>{record.designation}</TableCell>

//                     <TableCell>
//                       <div className="max-w-[220px] truncate">
//                         {record.siteName}
//                       </div>
//                     </TableCell>

//                     <TableCell className="min-w-[155px]">
//                       <Select
//                         value={record.status}
//                         onValueChange={(value) =>
//                           updateRecord(record.id, {
//                             status: value as AttendanceStatus,
//                           })
//                         }
//                       >
//                         <SelectTrigger className="w-full">
//                           <SelectValue>
//                             {statusOptions.find(
//                               (option) => option.value === record.status,
//                             )?.label ?? record.status}
//                           </SelectValue>
//                         </SelectTrigger>
//                         <SelectContent>
//                           {statusOptions.map((option) => (
//                             <SelectItem key={option.value} value={option.value}>
//                               {option.label}
//                             </SelectItem>
//                           ))}
//                         </SelectContent>
//                       </Select>
//                       <div className="mt-1">
//                         <AttendanceStatusBadge status={record.status} />
//                       </div>
//                     </TableCell>

//                     <TableCell>
//                       {statusDays[record.status].toFixed(1)}
//                     </TableCell>

//                     <TableCell>
//                       <Input
//                         type="number"
//                         min="0"
//                         max="24"
//                         step="0.5"
//                         className="w-24"
//                         value={record.overtimeHours}
//                         onChange={(event) => {
//                           const value = Number(event.target.value);
//                           if (
//                             Number.isFinite(value) &&
//                             value >= 0 &&
//                             value <= 24
//                           ) {
//                             updateRecord(record.id, {
//                               overtimeHours: value,
//                             });
//                           }
//                         }}
//                         aria-label={`Overtime hours for ${record.employeeName}`}
//                       />
//                     </TableCell>

//                     <TableCell>
//                       <Input
//                         className="min-w-[150px]"
//                         value={record.remarks}
//                         placeholder="Add remark"
//                         onChange={(event) =>
//                           updateRecord(record.id, {
//                             remarks: event.target.value,
//                           })
//                         }
//                         aria-label={`Remarks for ${record.employeeName}`}
//                       />
//                     </TableCell>

//                     <TableCell className="text-xs text-muted-foreground">
//                       {record.source}
//                     </TableCell>
//                   </TableRow>
//                 ))}
//               </TableBody>
//             </Table>
//           </div>
//         )}
//       </Card>
//     </div>
//   );
// }

// interface SummaryCardProps {
//   label: string;
//   value: string | number;
//   detail?: string;
//   icon: ReactNode;
// }

// function SummaryCard({ label, value, detail, icon }: SummaryCardProps) {
//   return (
//     <Card>
//       <CardContent className="flex items-start justify-between gap-3 p-5">
//         <div>
//           <p className="text-sm text-muted-foreground">{label}</p>
//           <p className="mt-2 text-2xl font-semibold">{value}</p>
//           {detail && (
//             <p className="mt-1 text-xs text-muted-foreground">{detail}</p>
//           )}
//         </div>
//         <div className="rounded-lg bg-[#E8F3E3] p-2 text-[#3E8828]">{icon}</div>
//       </CardContent>
//     </Card>
//   );
// }
