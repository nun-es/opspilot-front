import { z } from "zod";

import { roles } from "@/types/auth";
import { ticketPriorities } from "@/features/tickets/types/ticket";

const optionalDescription = z.string().max(500, "Use no máximo 500 caracteres.").optional();

export const teamSchema = z.object({ name: z.string().trim().min(1, "Informe o nome da equipe.").max(100, "Use no máximo 100 caracteres."), description: optionalDescription });
export type TeamFormData = z.infer<typeof teamSchema>;

export const serviceSchema = z.object({ name: z.string().trim().min(1, "Informe o nome do serviço.").max(150, "Use no máximo 150 caracteres."), description: optionalDescription });
export type ServiceFormData = z.infer<typeof serviceSchema>;

export const slaPolicySchema = z.object({
  managedServiceId: z.string().uuid("Selecione um serviço válido."),
  name: z.string().trim().min(1, "Informe o nome da política.").max(100, "Use no máximo 100 caracteres."),
  priority: z.enum(ticketPriorities),
  firstResponseMinutes: z.coerce.number().int().positive("O prazo deve ser positivo."),
  resolutionMinutes: z.coerce.number().int().positive("O prazo deve ser positivo."),
}).refine((data) => data.resolutionMinutes >= data.firstResponseMinutes, { path: ["resolutionMinutes"], message: "A resolução deve ser maior ou igual à primeira resposta." });
export type SlaPolicyFormData = z.infer<typeof slaPolicySchema>;

export const inviteUserSchema = z.object({
  name: z.string().trim().min(1, "Informe o nome.").max(150, "Use no máximo 150 caracteres."),
  email: z.string().trim().min(1, "Informe o e-mail.").email("Informe um e-mail válido.").max(255),
  roleName: z.enum(roles),
});
export type InviteUserFormData = z.infer<typeof inviteUserSchema>;
