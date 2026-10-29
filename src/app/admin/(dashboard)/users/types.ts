export interface UserItem {
  id: number;
  email: string;
  name: string | null;
  role: string;
  tokenVersion: number;
  twoFactorEnabled: boolean;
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
  masterRecoveryKey?: string | null;
  isRecoveryEnabled?: boolean;
}

