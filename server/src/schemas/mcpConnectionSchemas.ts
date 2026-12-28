import { z } from 'zod';

export const ApproveMcpAuthorizationSchema = z.object({
  workspaceId: z.string().min(1),
  includeFiles: z.boolean().optional(),
  allowCategoryEditing: z.boolean().optional(),
});

export const SetCategoryEditingSchema = z.object({ isAllowed: z.boolean() });

export const CategoryHistoryQuerySchema = z.object({
  skip: z.coerce.number().int().min(0).default(0),
});

export const CreatePersonalMcpTokenSchema = z.object({
  workspaceId: z.string().min(1),
  name: z.string().trim().min(1).max(50),
  includeFiles: z.boolean().optional(),
});

export type ApproveMcpAuthorizationDTO = z.infer<typeof ApproveMcpAuthorizationSchema>;
export type CreatePersonalMcpTokenDTO = z.infer<typeof CreatePersonalMcpTokenSchema>;
export type SetCategoryEditingDTO = z.infer<typeof SetCategoryEditingSchema>;
export type CategoryHistoryQuery = z.infer<typeof CategoryHistoryQuerySchema>;
