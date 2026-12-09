export type SiteStatus = "ACTIVE" | "COMPLETED" | "SUSPENDED" | "ON_HOLD";

export interface SiteRequest {
  companyId: string;
  clientId: string;
  siteCode: string;
  siteName: string;
  location: string | null;
  address: string | null;
  city: string | null;
  state: string | null;
  pincode: string | null;
  contractStartDate: string | null;
  contractEndDate: string | null;
  status: SiteStatus;
}

export interface SiteRecord extends SiteRequest {
  siteId: string;
  createdAt: string | null;
  updatedAt: string | null;
}
