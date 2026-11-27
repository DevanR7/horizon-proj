export interface UserItem {
  id: number;
  email: string;
  name: string | null;
  role: string;
  tokenVersion: number;
  twoFactorEnabled: boolean;
  createdAt: string;
}

export interface AuditLogItem {
  id: number;
  userId: number | null;
  email: string;
  action: string;
  ipAddress: string | null;
  userAgent: string | null;
  details: string | null;
  createdAt: string;
}

export interface TwoFactorSetupData {
  secret: string;
  qrCodeUrl: string;
  uri: string;
}

export interface UsersClientProps {
  initialUsers: UserItem[];
  currentUserId: number;
  currentUserEmail: string;
  hasMasterRecoveryKey?: boolean;
  isRecoveryEnabled?: boolean;
  initialAuditLogs?: AuditLogItem[];
  totalAuditLogsCount?: number;
}


