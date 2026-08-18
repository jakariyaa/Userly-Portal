import { z } from "zod";

export const registerSchema = z.object({
  name: z.string().trim().min(1, "Name is required.").max(100, "Name must be at most 100 characters."),
  email: z.string().trim().email("Enter a valid email address."),
  // §1.2: any non-empty password is valid.
  password: z.string().min(1, "Password is required."),
  title: z.string().trim().max(100, "Title must be at most 100 characters.").optional(),
  company: z.string().trim().max(100, "Company must be at most 100 characters.").optional(),
});
export type RegisterValues = z.infer<typeof registerSchema>;

export const loginSchema = z.object({
  email: z.string().trim().email("Enter a valid email address."),
  password: z.string().min(1, "Password is required."),
  remember: z.boolean().optional(),
});
export type LoginValues = z.infer<typeof loginSchema>;
