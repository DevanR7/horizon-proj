import prisma from "@/lib/prisma";

export type AuditAction =
  | "LOGIN_SUCCESS"
  | "LOGIN_FAILED"
  | "LOGOUT"
  | "OAUTH_SUCCESS"
  | "OAUTH_FAILED"
  | "SESSION_REVOKED"
  | "PASSWORD_CHANGE"
  | "USER_UPDATED"
  | "USER_CREATED"
  | "USER_DELETED"
  | "TWO_FACTOR_ENABLED"
  | "TWO_FACTOR_DISABLED"
  | "BACKUP_EXPORTED"
  | "BACKUP_RESTORED";

export interface RecordAuditLogParams {
  action: AuditAction;
  email: string;
  userId?: number | null;
  ipAddress?: string | null;
  userAgent?: string | null;
  details?: string | null;
}

/**
 * Catat aktivitas keamanan autentikasi admin ke database.
 * Non-blocking: Kegagalan pencatatan audit log tidak akan menggagalkan flow utama.
 */
export async function recordAuditLog(params: RecordAuditLogParams): Promise<void> {
  try {
    await prisma.adminAuditLog.create({
      data: {
        action: params.action,
        email: params.email.trim().toLowerCase(),
        userId: params.userId || null,
        ipAddress: params.ipAddress || null,
        userAgent: params.userAgent || null,
        details: params.details || null,
      },
    });
  } catch (error) {
    console.warn("[AuditLog] Failed to persist security audit event:", error);
  }
}

