import { z } from 'zod';

const UserSchema = z.object({
  id: z.number(),
  email: z.string().email(),
  password: z.string().min(6),
  name: z.string().min(1),
  phoneNumber: z.string().min(10).max(15),
  avatar: z.string().optional(),
  status: z.enum(['active', 'inactive', 'suspended']).default('active'),
  roleId: z.string().optional(),
  createdById: z.string().optional(),
  updatedById: z.string().optional(),
  deletedAt: z.date(),
  createdAt: z.date(),
  updatedAt: z.date(),
});

export type User = z.infer<typeof UserSchema>;
