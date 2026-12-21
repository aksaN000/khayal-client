import { z } from "zod";

export const loginSchema = z.object({
  email: z.email("Enter a valid email address"),
  password: z.string().min(1, "Enter your password"),
});

export const passwordSchema = z
  .string()
  .min(6, "Password must be at least 6 characters")
  .regex(/[A-Z]/, "Password must include an uppercase letter")
  .regex(/[a-z]/, "Password must include a lowercase letter");

export const registerSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(60, "Name is too long"),
  email: z.email("Enter a valid email address"),
  // a photo can come later from My profile, where the getting-started list asks for it
  photoURL: z.union([z.literal(""), z.url("Paste a full link to the photo, or upload one")]),
  password: passwordSchema,
  accountType: z.enum(["user", "seller"]),
});
