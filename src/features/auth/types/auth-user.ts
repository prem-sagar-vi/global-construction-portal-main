export interface AuthUser {
  userId: string;
  username: string;
  fullName: string | null;
  email: string;
  profilePicUrl?: string | null;
  companyId: string | null;
  employeeId: string | null;
  roles: string[];
}