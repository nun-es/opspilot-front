export type NotificationEventType="TICKET_CREATED"|"TICKET_ASSIGNED"|"TICKET_TEAM_CHANGED"|"TICKET_PRIORITY_CHANGED"|"PUBLIC_COMMENT"|"TICKET_RESOLVED"|"SLA_WARNING"|"SLA_BREACH"|"INCIDENT_DETECTED"|"INCIDENT_CONFIRMED"|"INCIDENT_ESCALATED"|"INCIDENT_RESOLVED";
export interface AppNotification{id:string;eventType:NotificationEventType;title:string;body:string;resourceType:"TICKET"|"INCIDENT"|null;resourceId:string|null;readAt:string|null;createdAt:string}
export interface NotificationPage{content:AppNotification[];totalElements:number;totalPages:number}
export interface NotificationPreference{eventType:NotificationEventType;emailEnabled:boolean;inAppEnabled:boolean;externalEnabled:boolean}
export interface NotificationIntegration{id:string;name:string;channel:string;webhookUrl:string;enabled:boolean;includeSensitiveData:boolean}
