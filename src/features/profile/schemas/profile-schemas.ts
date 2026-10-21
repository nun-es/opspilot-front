import { z } from "zod";

export const profileSchema = z.object({
  name: z.string().trim().min(1, "Informe seu nome completo.").max(150, "O nome deve ter no máximo 150 caracteres."),
});
export type ProfileFormData = z.infer<typeof profileSchema>;

export const passwordSchema = z.object({
  currentPassword: z.string().min(1, "Informe a senha atual."),
  newPassword: z.string().min(8, "A nova senha deve ter pelo menos 8 caracteres."),
  confirmPassword: z.string().min(1, "Confirme a nova senha."),
}).superRefine((data, ctx) => {
  if (data.newPassword !== data.confirmPassword) ctx.addIssue({ code: "custom", path: ["confirmPassword"], message: "As senhas não coincidem." });
  if (data.newPassword && data.newPassword === data.currentPassword) ctx.addIssue({ code: "custom", path: ["newPassword"], message: "Escolha uma senha diferente da atual." });
});
export type PasswordFormData = z.infer<typeof passwordSchema>;
