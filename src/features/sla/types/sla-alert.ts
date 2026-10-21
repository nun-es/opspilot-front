export const slaAlertKinds = ["FIRST_RESPONSE_WARNING", "FIRST_RESPONSE_BREACH", "RESOLUTION_WARNING", "RESOLUTION_BREACH"] as const;
export const slaAlertStatuses = ["PENDING", "DELIVERED", "SKIPPED", "FAILED"] as const;

export type SlaAlertKind = (typeof slaAlertKinds)[number];
export type SlaAlertStatus = (typeof slaAlertStatuses)[number];

export interface SlaAlert {
  id: string;
  ticketId: string;
  recipientUserId: string;
  recipientName: string;
  kind: SlaAlertKind;
  status: SlaAlertStatus;
  dueAt: string;
  createdAt: string;
  deliveredAt: string | null;
  failedAt: string | null;
}

export interface SpringPage<T> {
  content: T[];
  number: number;
  size: number;
  totalElements: number;
  totalPages: number;
  first: boolean;
  last: boolean;
  numberOfElements: number;
  empty: boolean;
}
