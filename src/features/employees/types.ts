export type EmployeeStatus =
  | "ACTIVE"
  | "INACTIVE"
  | "ON_LEAVE"
  | "TERMINATED";

export type EmployeeMaritalStatus =
  | "SINGLE"
  | "MARRIED"
  | "DIVORCED"
  | "WIDOWED"
  | "OTHER";

export interface Employee {
  id: string;
  apiEmployeeId?: string;
  employeeCode: string;

  firstName: string;
  middleName?: string;
  lastName: string;
  fatherName: string;

  dob: string;
  gender: "MALE" | "FEMALE" | "OTHER";
  maritalStatus: EmployeeMaritalStatus;

  mobile: string;

  designation: string;
  department: string;
  category: string;
  skill: string;

  siteId: string;
  siteName: string;

  dateOfJoining: string;
  dateOfTermination?: string;

  aadhaarNo?: string;
  panNo?: string;
  uanNo?: string;
  pfAccountNo?: string;
  esicNo?: string;

  bankName?: string;
  accountNo?: string;
  ifscCode?: string;

  status: EmployeeStatus;

  bloodGroup?: string;
  shoeSize?: string;
  billableStatus?: string;
  companyId?: string;
  gatePassNo?: string;
  createdAt?: string;
  updatedAt?: string;
}

export function getEmployeeFullName(
  employee: Pick<Employee, "firstName" | "middleName" | "lastName">,
) {
  return [employee.firstName, employee.middleName, employee.lastName]
    .filter(Boolean)
    .join(" ");
}