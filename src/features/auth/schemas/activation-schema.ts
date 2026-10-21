import { z } from "zod";

export const activationSchema = z.object({
  password: z.string().min(8, "A senha deve ter pelo menos 8 caracteres."),
  passwordConfirmation: z.string().min(1, "Confirme a nova senha."),
}).refine((data) => data.password === data.passwordConfirmation, { path: ["passwordConfirmation"], message: "As senhas não coincidem." });

export type ActivationFormData = z.infer<typeof activationSchema>;
