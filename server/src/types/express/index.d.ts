declare namespace Express {
  interface Request {
    id: string;
    userId: string;
    userRole: 'admin' | 'user';
    tokenIssuedAt?: number;
    workspaceId: string;
    validatedQuery?: unknown;
    validatedBody?: unknown;
  }
}
