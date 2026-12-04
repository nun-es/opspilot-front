/** Resposta de GET /features (FeaturesResponse). */
export interface Features {
  /** Falso quando o armazenamento S3 está desabilitado no backend. */
  ticketAttachmentsEnabled: boolean;
}
