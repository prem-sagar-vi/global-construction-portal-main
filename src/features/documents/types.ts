export type DocumentType =
  | "IDENTITY"
  | "MEDICAL"
  | "GATE_PASS"
  | "CERTIFICATE"
  | "CONTRACT"
  | "OTHER";

export type DocumentVerificationStatus = "PENDING" | "VERIFIED" | "REJECTED";

export interface EmployeeDocumentRecord {
  id: string;
  employeeCode: string;
  employeeName: string;
  documentType: DocumentType;
  documentName: string;
  fileName: string;
  fileSize: number;
  mimeType: string;
  issueDate: string;
  expiryDate: string;
  verificationStatus: DocumentVerificationStatus;
  uploadedAt: string;
}
