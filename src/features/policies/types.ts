import type { ID, ISODateTime } from "@/shared/types/common";

export interface PolicyResponse {
  id: ID;
  title: string;
  slug: string;
  content: string;
  type: "SHIPPING" | "PAYMENT" | "RETURN";
  status: "ACTIVE" | "INACTIVE";
  updatedAt: ISODateTime;
}
