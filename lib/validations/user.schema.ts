import { z } from "zod";

export const UserRoleSchema = z.enum(["admin", "operator"]);
export type UserRole = z.infer<typeof UserRoleSchema>;

export const UsernameSchema = z
  .string()
  .trim()
  .min(3, "ชื่อผู้ใช้ต้องมีอย่างน้อย 3 ตัวอักษร")
  .max(32, "ชื่อผู้ใช้ต้องไม่เกิน 32 ตัวอักษร")
  .regex(
    /^[a-zA-Z0-9._-]+$/,
    "ชื่อผู้ใช้ใช้ได้เฉพาะตัวอักษรภาษาอังกฤษ ตัวเลข . _ และ -"
  );

export const PasswordSchema = z
  .string()
  .min(6, "รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร")
  .max(100, "รหัสผ่านต้องไม่เกิน 100 ตัวอักษร");

export const StoredUserSchema = z.object({
  id: z.string().trim().min(1),
  username: UsernameSchema,
  displayName: z.string().trim().min(2).max(80),
  passwordHash: z.string().min(1),
  role: UserRoleSchema,
  isActive: z.boolean(),
  createdAt: z.string(),
  updatedAt: z.string(),
});
export type StoredUser = z.infer<typeof StoredUserSchema>;

export const PublicUserSchema = StoredUserSchema.omit({ passwordHash: true });
export type PublicUser = z.infer<typeof PublicUserSchema>;

export const CreateUserInputSchema = z.object({
  username: UsernameSchema,
  displayName: z
    .string()
    .trim()
    .min(2, "ชื่อที่แสดงต้องมีอย่างน้อย 2 ตัวอักษร")
    .max(80, "ชื่อที่แสดงต้องไม่เกิน 80 ตัวอักษร"),
  password: PasswordSchema,
  role: UserRoleSchema.default("operator"),
  isActive: z.boolean().default(true),
});
export type CreateUserInput = z.infer<typeof CreateUserInputSchema>;

export const UpdateUserInputSchema = z.object({
  displayName: z
    .string()
    .trim()
    .min(2, "ชื่อที่แสดงต้องมีอย่างน้อย 2 ตัวอักษร")
    .max(80, "ชื่อที่แสดงต้องไม่เกิน 80 ตัวอักษร"),
  password: z
    .string()
    .optional()
    .refine(
      (val) => val === undefined || val === "" || val.length >= 6,
      "รหัสผ่านใหม่ต้องมีอย่างน้อย 6 ตัวอักษร"
    )
    .refine(
      (val) => val === undefined || val.length <= 100,
      "รหัสผ่านต้องไม่เกิน 100 ตัวอักษร"
    ),
  role: UserRoleSchema,
  isActive: z.boolean(),
});
export type UpdateUserInput = z.infer<typeof UpdateUserInputSchema>;

export const LoginInputSchema = z.object({
  username: z.string().trim().min(1, "กรุณาระบุชื่อผู้ใช้"),
  password: z.string().min(1, "กรุณาระบุรหัสผ่าน"),
});
export type LoginInput = z.infer<typeof LoginInputSchema>;

export const UserIdParamSchema = z.object({
  id: z.string().trim().min(1, "User ID parameter is required"),
});
