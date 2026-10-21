import { z } from "zod";

import { ticketPriorities, ticketTypes } from "@/features/tickets/types/ticket";

const ticketDetails = {
  title: z.string().trim().min(1, "Informe o título.").max(200, "Use no máximo 200 caracteres."),
  description: z.string().trim().min(1, "Informe a descrição."),
  type: z.enum(ticketTypes, { required_error: "Selecione o tipo." }),
};

export const createTicketSchema = z.object({
  ...ticketDetails,
  priority: z.enum(ticketPriorities, { required_error: "Selecione a prioridade." }),
  managedServiceId: z.string().uuid("Selecione um serviço."),
  teamId: z.union([z.string().uuid(), z.literal("")]).optional(),
});

export const updateTicketSchema = z.object(ticketDetails);
export const resolveTicketSchema = z.object({ resolutionDescription: z.string().trim().min(1, "Descreva a solução aplicada.") });
export const commentSchema = z.object({ content: z.string().trim().min(1, "Escreva um comentário."), internal: z.boolean() });

export type CreateTicketFormData = z.infer<typeof createTicketSchema>;
export type UpdateTicketFormData = z.infer<typeof updateTicketSchema>;
export type ResolveTicketFormData = z.infer<typeof resolveTicketSchema>;
export type CommentFormData = z.infer<typeof commentSchema>;
