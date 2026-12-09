import { useState } from "react";
import {
  Bell,
  Building2,
  Clock3,
  RotateCcw,
  Save,
  SlidersHorizontal,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

import { defaultPortalSettings } from "../mock-data";
import type { PortalSettings, SettingsSection } from "../types";

const sections: {
  value: SettingsSection;
  label: string;
  icon: typeof Building2;
}[] = [
  { value: "ORGANIZATION", label: "Organization", icon: Building2 },
  { value: "ATTENDANCE", label: "Attendance", icon: Clock3 },
  { value: "NOTIFICATIONS", label: "Notifications", icon: Bell },
];

export function SettingsPage() {
  const [settings, setSettings] = useState<PortalSettings>(
    defaultPortalSettings,
  );
  const [section, setSection] = useState<SettingsSection>("ORGANIZATION");
  const [message, setMessage] = useState("");

  function update<K extends keyof PortalSettings>(
    key: K,
    value: PortalSettings[K],
  ) {
    setSettings((current) => ({ ...current, [key]: value }));
    setMessage("");
  }

  function saveSettings(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage(
      "Preferences updated in this browser session only. No server save is connected.",
    );
  }

  function resetSettings() {
    setSettings(defaultPortalSettings);
    setMessage("Demo preferences restored.");
  }

  const selectedSection = sections.find((item) => item.value === section)!;
  const SectionIcon = selectedSection.icon;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <SlidersHorizontal className="h-6 w-6 text-[#3E8828]" />
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Settings</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Organization profile and portal workflow preferences.
          </p>
        </div>
      </div>

      <div
        role="tablist"
        aria-label="Settings sections"
        className="grid min-w-0 grid-cols-2 gap-2 sm:flex sm:flex-wrap"
      >
        {sections.map((item) => {
          const Icon = item.icon;
          return (
            <Button
              key={item.value}
              role="tab"
              aria-selected={section === item.value}
              variant={section === item.value ? "default" : "outline"}
              className={
                `w-full justify-center sm:w-auto ${
                  section === item.value ? "bg-[#3E8828] hover:bg-[#347321]" : ""
                }`
              }
              onClick={() => setSection(item.value)}
            >
              <Icon className="mr-2 h-4 w-4" />
              {item.label}
            </Button>
          );
        })}
      </div>

      <form onSubmit={saveSettings}>
        <Card className="min-w-0">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <SectionIcon className="h-5 w-5 text-[#3E8828]" />
              {selectedSection.label}
            </CardTitle>
          </CardHeader>
          <CardContent className="min-w-0 space-y-5">
            {section === "ORGANIZATION" && (
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Company name">
                  <Input
                    value={settings.companyName}
                    onChange={(event) =>
                      update("companyName", event.target.value)
                    }
                    required
                  />
                </Field>
                <Field label="Contractor name">
                  <Input
                    value={settings.contractorName}
                    onChange={(event) =>
                      update("contractorName", event.target.value)
                    }
                    required
                  />
                </Field>
                <Field label="Contact person">
                  <Input
                    value={settings.contactPerson}
                    onChange={(event) =>
                      update("contactPerson", event.target.value)
                    }
                  />
                </Field>
                <Field label="Mobile">
                  <Input
                    type="tel"
                    value={settings.mobile}
                    onChange={(event) => update("mobile", event.target.value)}
                  />
                </Field>
                <Field label="Email">
                  <Input
                    type="email"
                    value={settings.email}
                    onChange={(event) => update("email", event.target.value)}
                  />
                </Field>
                <Field label="Office address">
                  <Input
                    value={settings.address}
                    onChange={(event) => update("address", event.target.value)}
                  />
                </Field>
              </div>
            )}

            {section === "ATTENDANCE" && (
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Default shift hours">
                  <Input
                    type="number"
                    min="1"
                    max="24"
                    step="0.5"
                    value={settings.defaultShiftHours}
                    onChange={(event) =>
                      update("defaultShiftHours", Number(event.target.value))
                    }
                  />
                </Field>
                <Field label="Attendance entry cutoff">
                  <Input
                    type="time"
                    value={settings.attendanceCutoff}
                    onChange={(event) =>
                      update("attendanceCutoff", event.target.value)
                    }
                  />
                </Field>
                <Toggle
                  label="Require a reason for attendance corrections"
                  checked={settings.requireCorrectionReason}
                  onChange={(value) => update("requireCorrectionReason", value)}
                />
              </div>
            )}

            {section === "NOTIFICATIONS" && (
              <div className="space-y-4">
                <Toggle
                  label="Attendance records awaiting review"
                  checked={settings.attendanceReviewAlerts}
                  onChange={(value) => update("attendanceReviewAlerts", value)}
                />
                <Toggle
                  label="Employee documents nearing expiry"
                  checked={settings.documentExpiryAlerts}
                  onChange={(value) => update("documentExpiryAlerts", value)}
                />
                <Toggle
                  label="Payroll ready for review"
                  checked={settings.payrollReviewAlerts}
                  onChange={(value) => update("payrollReviewAlerts", value)}
                />
              </div>
            )}

            <div className="flex flex-col-reverse gap-2 border-t pt-4 sm:flex-row sm:justify-end">
              <Button type="button" variant="outline" onClick={resetSettings}>
                <RotateCcw className="mr-2 h-4 w-4" />
                Reset Demo Settings
              </Button>
              <Button type="submit">
                <Save className="mr-2 h-4 w-4" />
                Save Preferences
              </Button>
            </div>
          </CardContent>
        </Card>
      </form>

      {message && (
        <p
          role="status"
          className="rounded-md border bg-white p-3 text-sm text-muted-foreground"
        >
          {message}
        </p>
      )}
      <p className="text-xs text-muted-foreground">
        Settings are local demo preferences and reset when this page reloads.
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

function Toggle({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (value: boolean) => void;
}) {
  return (
    <label className="flex items-center justify-between gap-4 rounded-md border p-3 text-sm">
      <span>{label}</span>
      <input
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
      />
    </label>
  );
}
