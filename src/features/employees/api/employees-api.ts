import { apiClient } from "@/lib/api-client";
import type { Employee, EmployeeStatus } from "../types";

interface ApiEmployee {
	employeeId: string;
	employeeCode: string;
	billableStatus?: string | null;
	companyId?: string | null;
	firstName: string;
	middleName?: string | null;
	lastName: string;
	fatherName?: string | null;
	dateOfBirth?: string | null;
	gender: Employee["gender"];
	maritalStatus: Employee["maritalStatus"];
	mobileNo?: string | null;
	designationId?: string | null;
	departmentId?: string | null;
	grade?: string | null;
	gatePassNo?: string | null;
	joiningDate?: string | null;
	terminationDate?: string | null;
	status: EmployeeStatus;
	bloodGroup?: string | null;
	createdAt?: string | null;
	updatedAt?: string | null;
}

interface ApiEmployeePayload {
	employeeCode: string;
	billableStatus?: string;
	bloodGroup?: string;
	companyId?: string;
	dateOfBirth: string | null;
	departmentId: string;
	designationId: string;
	fatherName: string;
	firstName: string;
	gatePassNo?: string;
	gender: Employee["gender"];
	grade: string;
	joiningDate: string;
	lastName: string;
	maritalStatus: Employee["maritalStatus"];
	middleName?: string;
	mobileNo: string;
	status: EmployeeStatus;
	terminationDate: string | null;
}

export interface EmployeeLookupOption {
	id: string;
	label: string;
	companyId?: string;
	departmentId?: string;
}

export interface EmployeeLookups {
	companies: EmployeeLookupOption[];
	departments: EmployeeLookupOption[];
	designations: EmployeeLookupOption[];
}

type ApiRecord = Record<string, unknown>;

function isApiRecord(value: unknown): value is ApiRecord {
	return typeof value === "object" && value !== null && !Array.isArray(value);
}

function extractList(value: unknown): ApiRecord[] {
	if (Array.isArray(value)) return value.filter(isApiRecord);
	if (!isApiRecord(value)) return [];

	for (const key of ["data", "content", "items"]) {
		const nested = value[key];
		if (Array.isArray(nested)) return nested.filter(isApiRecord);
	}

	return [];
}

function firstText(record: ApiRecord, keys: string[]): string | undefined {
	for (const key of keys) {
		const value = record[key];
		if (typeof value === "string" && value.trim()) return value.trim();
		if (typeof value === "number") return String(value);
	}
	return undefined;
}

function mapLookupOptions(
	value: unknown,
	idKeys: string[],
	labelKeys: string[],
): EmployeeLookupOption[] {
	return extractList(value).flatMap((record) => {
		const id = firstText(record, idKeys);
		if (!id) return [];

		return [{
			id,
			label: firstText(record, labelKeys) ?? "Unnamed",
			companyId: firstText(record, ["companyId", "company_id"]),
			departmentId: firstText(record, ["departmentId", "department_id"]),
		}];
	});
}

export async function getEmployeeLookups(): Promise<EmployeeLookups> {
	const [companiesResponse, departmentsResponse, designationsResponse] =
		await Promise.all([
			apiClient.get<unknown>("/companies"),
			apiClient.get<unknown>("/departments"),
			apiClient.get<unknown>("/designations"),
		]);

	return {
		companies: mapLookupOptions(
			companiesResponse.data,
			["companyId", "company_id", "id"],
			["companyName", "name", "company_name"],
		),
		departments: mapLookupOptions(
			departmentsResponse.data,
			["departmentId", "department_id", "id"],
			["departmentName", "name", "department_name"],
		),
		designations: mapLookupOptions(
			designationsResponse.data,
			["designationId", "designation_id", "id"],
			["designationName", "name", "designation_name"],
		),
	};
}

function formatBloodGroup(value?: string | null) {
	if (!value) return undefined;

	const match = /^(AB|A|B|O)_(POSITIVE|NEGATIVE)$/.exec(value);
	if (!match) return value.replaceAll("_", " ");

	return `${match[1]}${match[2] === "POSITIVE" ? "+" : "-"}`;
}

function toApiBloodGroup(value?: string) {
	if (!value) return undefined;
	if (/^(AB|A|B|O)_(POSITIVE|NEGATIVE)$/.test(value)) return value;
	if (value.endsWith("+")) return `${value.slice(0, -1)}_POSITIVE`;
	if (value.endsWith("-")) return `${value.slice(0, -1)}_NEGATIVE`;
	return value.replaceAll(" ", "_").toUpperCase();
}

function apiTextValue(value: string) {
	return value === "—" ? "" : value;
}

function mapEmployeeToApiPayload(
	employee: Omit<Employee, "id"> | Employee,
): ApiEmployeePayload {
	return {
		employeeCode: employee.employeeCode,
		billableStatus: employee.billableStatus,
		bloodGroup: toApiBloodGroup(employee.bloodGroup),
		companyId: employee.companyId,
		dateOfBirth: employee.dob || null,
		departmentId: apiTextValue(employee.department),
		designationId: apiTextValue(employee.designation),
		fatherName: employee.fatherName,
		firstName: employee.firstName,
		gatePassNo: employee.gatePassNo,
		gender: employee.gender,
		grade: apiTextValue(employee.category),
		joiningDate: employee.dateOfJoining,
		lastName: employee.lastName,
		maritalStatus: employee.maritalStatus,
		middleName: employee.middleName,
		mobileNo: employee.mobile,
		status: employee.status,
		terminationDate: employee.dateOfTermination ?? null,
	};
}

function mapApiEmployee(employee: ApiEmployee): Employee {
	return {
		id: employee.employeeId,
		apiEmployeeId: employee.employeeId,
		employeeCode: employee.employeeCode,
		firstName: employee.firstName,
		middleName: employee.middleName ?? undefined,
		lastName: employee.lastName,
		fatherName: employee.fatherName ?? "",
		dob: employee.dateOfBirth ?? "",
		gender: employee.gender,
		maritalStatus: employee.maritalStatus,
		mobile: employee.mobileNo ?? "",
		designation: employee.designationId ?? "—",
		department: employee.departmentId ?? "—",
		category: employee.grade ?? "—",
		skill: "—",
		siteId: "",
		siteName: "—",
		dateOfJoining: employee.joiningDate ?? "",
		dateOfTermination: employee.terminationDate ?? undefined,
		status: employee.status,
		bloodGroup: formatBloodGroup(employee.bloodGroup),
		billableStatus: employee.billableStatus ?? undefined,
		companyId: employee.companyId ?? undefined,
		gatePassNo: employee.gatePassNo ?? undefined,
		createdAt: employee.createdAt ?? undefined,
		updatedAt: employee.updatedAt ?? undefined,
	};
}

export async function getEmployees(): Promise<Employee[]> {
	const response = await apiClient.get<ApiEmployee[]>("/employees");
	return response.data.map(mapApiEmployee);
}

export async function createEmployee(
	employee: Omit<Employee, "id">,
): Promise<void> {
	await apiClient.post("/employees", mapEmployeeToApiPayload(employee));
}

export async function updateEmployee(
	employee: Employee,
): Promise<void> {
	await apiClient.put(
		`/employees/${encodeURIComponent(employee.id)}`,
		mapEmployeeToApiPayload(employee),
	);
}

export async function deleteEmployee(employeeId: string): Promise<void> {
	await apiClient.delete(`/employees/${encodeURIComponent(employeeId)}`);
}