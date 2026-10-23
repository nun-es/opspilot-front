import { z } from "zod";

export const organizationSchema = z.object({
  name: z.string().trim().min(1, "Informe o nome da empresa.").max(150, "O nome deve ter no máximo 150 caracteres."),
});

export type OrganizationFormData = z.infer<typeof organizationSchema>;
