
import { createBrowserRouter, Navigate } from "react-router-dom";

import { AppShell } from "../components/layout/AppShell";
import { NotFoundPage } from "../components/common/NotFoundPage";
import { DashboardPage } from "../features/dashboard/DashboardPage";
import { EmployeesPage } from "@/features/employees/pages/employees-page";
import { EmployeeCreatePage } from "@/features/employees/pages/employee-create-page";
import { EmployeeProfilePage } from "@/features/employees/pages/employee-profile-page";
import { AttendancePage } from "@/features/attendance/pages/attendance-page";
import { PayrollPage } from "@/features/payroll/pages/payroll-page";
import { PayrollRunPage } from "@/features/payroll/pages/payroll-run-page";
import { AdvancesPage } from "@/features/advances/pages/advances-page";
import { StatutoryPage } from "@/features/statutory/pages/statutory-page";
import { SitesPage } from "@/features/sites/pages/sites-page";
import { ReportsPage } from "@/features/reports/pages/reports-page";
import { DocumentsPage } from "@/features/documents/pages/documents-page";
import { SettingsPage } from "@/features/settings/pages/settings-page";
import { HomePage } from "@/features/home/pages/home-page";
import LoginPage from "@/features/auth/LoginPage";
import ProtectedRoute from "@/features/auth/ProtectedRoute";
import AdminRoute from "@/features/auth/AdminRoute";
import { CreateUserPage } from "@/features/users/pages/create-user-page";
import { UsersPage } from "@/features/users/pages/users-page";
import { UserDetailsPage } from "@/features/users/pages/user-details-page";

export const router = createBrowserRouter([
  {
    path: "/",
    element: <Navigate to="/app/dashboard" replace />,
  },

  // Login is a separate top-level route.
  {
    path: "/login",
    element: <LoginPage />,
  },

  // All existing application pages are protected.
  {
    path: "/app",
    element: <ProtectedRoute />,
    children: [
      {
        element: <AppShell />,
        children: [
          {
            index: true,
            element: <Navigate to="dashboard" replace />,
          },
          {
            path: "home",
            element: <HomePage />,
          },
          {
            path: "dashboard",
            element: <DashboardPage />,
          },
          {
            path: "employees",
            element: <EmployeesPage />,
          },
          {
            path: "employees/new",
            element: <EmployeeCreatePage />,
          },
          {
            path: "employees/:employeeId/edit",
            element: <EmployeeCreatePage />,
          },
          {
            path: "employees/:employeeId",
            element: <EmployeeProfilePage />,
          },
          {
            path: "attendance",
            element: <AttendancePage />,
          },
          {
            path: "payroll",
            element: <PayrollPage />,
          },
          {
            path: "payroll/:payrollRunId",
            element: <PayrollRunPage />,
          },
          {
            path: "advances",
            element: <AdvancesPage />,
          },
          {
            path: "statutory",
            element: <StatutoryPage />,
          },
          {
            path: "sites",
            element: <SitesPage />,
          },
          {
            path: "reports",
            element: <ReportsPage />,
          },
          {
            path: "documents",
            element: <DocumentsPage />,
          },
          {
            path: "settings",
            element: <SettingsPage />,
          },
          {
            element: <AdminRoute />,
            children: [
              {
                path: "users",
                element: <UsersPage />,
              },
              {
                path: "users/new",
                element: <CreateUserPage />,
              },
              {
                path: "users/preview",
                element: <UserDetailsPage />,
              },
              {
                path: "users/:userId",
                element: <UserDetailsPage />,
              },
            ],
          },
        ],
      },
    ],
  },

  {
    path: "*",
    element: <NotFoundPage />,
  },
]);
