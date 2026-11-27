"use client";

import React, { useState, useTransition } from "react";
import { UserPlus, Users, ShieldCheck, Lock } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { PasswordInput } from "@/components/ui/PasswordInput";
import { toast } from "@/components/ui/Toast";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { AdminPageHeader, TabSwitcher } from "@/components/admin";
import {
  deleteAdminUserAction,
  revokeUserSessionsAction,
  setupMy2FAAction,
} from "./actions";
import dynamic from "next/dynamic";
import { UserItem, UsersClientProps, TwoFactorSetupData } from "./types";
import {
  UsersStatsCards,
  UsersTwoFactorBanner,
  UsersTableView,
  EmergencyRecoveryKeyCard,
  SecurityAuditLogCard,
} from "./components";

const UserCreateModal = dynamic(
  () => import("./components/UserCreateModal").then((m) => m.UserCreateModal),
  { ssr: false }
);
const UserEditModal = dynamic(
  () => import("./components/UserEditModal").then((m) => m.UserEditModal),
  { ssr: false }
);
const UserTwoFactorSetupModal = dynamic(
  () => import("./components/UserTwoFactorSetupModal").then((m) => m.UserTwoFactorSetupModal),
  { ssr: false }
);
const UserTwoFactorDisableModal = dynamic(
  () => import("./components/UserTwoFactorDisableModal").then((m) => m.UserTwoFactorDisableModal),
  { ssr: false }
);

export function UsersClient({
  initialUsers,
  currentUserId,
  hasMasterRecoveryKey = false,
  isRecoveryEnabled = true,
  initialAuditLogs = [],
  totalAuditLogsCount = 0,
}: UsersClientProps) {
  const [users, setUsers] = useState<UserItem[]>(initialUsers);
  const [search, setSearch] = useState("");
  const [activeTab, setActiveTab] = useState<"ACCOUNTS" | "AUDIT_LOGS">("ACCOUNTS");
  const [isPending, startTransition] = useTransition();

  // Modal Dialog States
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [userToEdit, setUserToEdit] = useState<UserItem | null>(null);
  const [show2FASetupModal, setShow2FASetupModal] = useState(false);
  const [show2FADisableModal, setShow2FADisableModal] = useState(false);
  const [setupData, setSetupData] = useState<TwoFactorSetupData | null>(null);

  // Confirmation States
  const [userToDelete, setUserToDelete] = useState<UserItem | null>(null);
  const [deletePassword, setDeletePassword] = useState("");
  const [userToRevoke, setUserToRevoke] = useState<UserItem | null>(null);

  const currentUser = users.find((u) => u.id === currentUserId);
  const isMy2FAEnabled = currentUser?.twoFactorEnabled ?? false;

  // Handle New Admin Added
  const handleUserCreated = (newUser: { id: number; email: string; name: string | null }) => {
    setUsers((prev) => [
      ...prev,
      {
        id: newUser.id,
        email: newUser.email,
        name: newUser.name,
        role: "ADMIN",
        tokenVersion: 1,
        twoFactorEnabled: false,
        createdAt: new Date().toISOString(),
      },
    ]);
  };

  // Handle Admin Updated
  const handleUserUpdated = (updatedUser: UserItem) => {
    setUsers((prev) =>
      prev.map((u) => (u.id === updatedUser.id ? { ...u, ...updatedUser } : u))
    );
  };

  // Start 2FA Setup
  const handleStart2FASetup = () => {
    startTransition(async () => {
      const res = await setupMy2FAAction();
      if (!res.success || !res.setupData) {
        toast.error(res.error || "Gagal menyiapkan 2FA.");
      } else {
        setSetupData(res.setupData);
        setShow2FASetupModal(true);
      }
    });
  };

  // 2FA Activation Success
  const handle2FAActivated = () => {
    setUsers((prev) =>
      prev.map((u) =>
        u.id === currentUserId ? { ...u, twoFactorEnabled: true } : u
      )
    );
  };

  // 2FA Deactivation Success
  const handle2FADisabled = () => {
    setUsers((prev) =>
      prev.map((u) =>
        u.id === currentUserId ? { ...u, twoFactorEnabled: false } : u
      )
    );
  };

  // Confirm Delete Admin
  const handleConfirmDelete = async () => {
    if (!userToDelete) return;
    if (!deletePassword.trim()) {
      toast.error("Masukkan kata sandi Anda saat ini untuk mengonfirmasi penghapusan akun.");
      return;
    }
    const { id, email } = userToDelete;

    const res = await deleteAdminUserAction(id, deletePassword);
    if (!res.success) {
      toast.error(res.error || "Gagal menghapus akun pengelola.");
    } else {
      toast.success(`Akun ${email} berhasil dihapus.`);
      setUsers((prev) => prev.filter((u) => u.id !== id));
      setDeletePassword("");
      setUserToDelete(null);
    }
  };

  // Confirm Revoke Sessions
  const handleConfirmRevoke = async () => {
    if (!userToRevoke) return;
    const { id, email } = userToRevoke;

    const res = await revokeUserSessionsAction(id);
    if (!res.success) {
      toast.error(res.error || "Gagal mencabut sesi.");
    } else {
      toast.success(`Seluruh sesi login untuk ${email} berhasil dicabut.`);
      setUsers((prev) =>
        prev.map((u) =>
          u.id === id ? { ...u, tokenVersion: u.tokenVersion + 1 } : u
        )
      );
      setUserToRevoke(null);
    }
  };

  return (
    <div className="w-full max-w-7xl mx-auto space-y-6 pb-16 font-sans">
      {/* 1. Header Section */}
      <AdminPageHeader
        category="Keamanan Sistem"
        badgeText="TOTP & Autentikasi"
        title="Pengelola & Keamanan 2FA"
        subtitle="Kelola akun administrator portofolio dan proteksi otentikasi dua langkah (TOTP)."
        actions={
          <Button
            type="button"
            variant="primary"
            size="sm"
            leftIcon={<UserPlus className="w-4 h-4" />}
            onClick={() => setShowCreateModal(true)}
          >
            Tambah Admin
          </Button>
        }
      />

      {/* 2. KPI / Metrics Cards */}
      <UsersStatsCards users={users} currentUserId={currentUserId} />

      {/* 3. Section Navigation Tabs */}
      <div className="flex items-center justify-between border-b border-zinc-200 dark:border-[#27272a] pb-3">
        <TabSwitcher<"ACCOUNTS" | "AUDIT_LOGS">
          tabs={[
            {
              id: "ACCOUNTS",
              label: "Pengelola & Hak Akses",
              icon: <Users className="w-4 h-4" />,
              badge: users.length,
            },
            {
              id: "AUDIT_LOGS",
              label: "Riwayat Audit Keamanan",
              icon: <ShieldCheck className="w-4 h-4" />,
              badge: totalAuditLogsCount || initialAuditLogs.length,
            },
          ]}
          activeTab={activeTab}
          onChange={setActiveTab}
          size="md"
        />
      </div>

      {/* TAB 1: ACCOUNTS & CREDENTIALS */}
      {activeTab === "ACCOUNTS" && (
        <div className="space-y-6 animate-fadeIn">
          {/* Banner Status 2FA Pengguna Aktif */}
          <UsersTwoFactorBanner
            isEnabled={isMy2FAEnabled}
            onEnableClick={handleStart2FASetup}
            onDisableClick={() => setShow2FADisableModal(true)}
            isLoading={isPending}
          />

          {/* Enclave Emergency Master Recovery Key Card */}
          <EmergencyRecoveryKeyCard
            hasKeyConfigured={hasMasterRecoveryKey}
            isEnabled={isRecoveryEnabled}
          />

          {/* Daftar Akun Administrator Table */}
          <UsersTableView
            users={users}
            currentUserId={currentUserId}
            search={search}
            onSearchChange={setSearch}
            onEditUser={(user) => {
              setUserToEdit(user);
              setShowEditModal(true);
            }}
            onRevokeSession={(user) => setUserToRevoke(user)}
            onDeleteUser={(user) => setUserToDelete(user)}
          />
        </div>
      )}

      {/* TAB 2: LIVE SECURITY AUDIT LOGS */}
      {activeTab === "AUDIT_LOGS" && (
        <div className="animate-fadeIn">
          <SecurityAuditLogCard
            initialLogs={initialAuditLogs}
            initialTotal={totalAuditLogsCount}
          />
        </div>
      )}

      {/* MODAL 1: Tambah Pengelola Baru */}
      {showCreateModal && (
        <UserCreateModal
          isOpen={showCreateModal}
          onClose={() => setShowCreateModal(false)}
          onSuccess={handleUserCreated}
        />
      )}

      {/* MODAL 1.5: Edit Pengelola */}
      {showEditModal && (
        <UserEditModal
          isOpen={showEditModal}
          onClose={() => {
            setShowEditModal(false);
            setUserToEdit(null);
          }}
          user={userToEdit}
          currentUserId={currentUserId}
          onSuccess={handleUserUpdated}
        />
      )}

      {/* MODAL 2: Setup 2FA (Scan QR Code) */}
      {show2FASetupModal && (
        <UserTwoFactorSetupModal
          isOpen={show2FASetupModal}
          onClose={() => setShow2FASetupModal(false)}
          setupData={setupData}
          onSuccess={handle2FAActivated}
        />
      )}

      {/* MODAL 3: Konfirmasi Nonaktifkan 2FA */}
      {show2FADisableModal && (
        <UserTwoFactorDisableModal
          isOpen={show2FADisableModal}
          onClose={() => setShow2FADisableModal(false)}
          onSuccess={handle2FADisabled}
        />
      )}

      {/* DIALOG: Konfirmasi Hapus Akun Admin */}
      <ConfirmDialog
        isOpen={Boolean(userToDelete)}
        onClose={() => {
          setDeletePassword("");
          setUserToDelete(null);
        }}
        onConfirm={handleConfirmDelete}
        title="Hapus Akun Pengelola"
        description={
          <div className="space-y-3 text-left">
            <p>
              Apakah Anda yakin ingin menghapus akun pengelola{" "}
              <strong className="text-zinc-900 dark:text-white font-mono">
                {userToDelete?.email}
              </strong>
              ? Hak akses administratif akun ini akan dicabut secara permanen.
            </p>
            <PasswordInput
              id="delete-admin-current-password"
              name="currentPassword"
              required
              label="Konfirmasi Kata Sandi Anda"
              placeholder="Masukkan kata sandi Anda..."
              value={deletePassword}
              onChange={(e) => setDeletePassword(e.target.value)}
              leftIcon={<Lock className="w-4 h-4" />}
              addonVariant="inline"
            />
          </div>
        }
        confirmText="Ya, Hapus Akun"
        cancelText="Batal"
        variant="danger"
        isLoading={isPending}
      />

      {/* DIALOG: Konfirmasi Cabut Sesi Aktif */}
      <ConfirmDialog
        isOpen={Boolean(userToRevoke)}
        onClose={() => setUserToRevoke(null)}
        onConfirm={handleConfirmRevoke}
        title="Cabut Seluruh Sesi Login"
        description={
          <span>
            Seluruh sesi login aktif untuk akun{" "}
            <strong className="text-zinc-900 dark:text-white font-mono">
              {userToRevoke?.email}
            </strong>{" "}
            akan segera dibatalkan pada semua browser dan perangkat. Pengguna
            wajib masuk ulang untuk melanjutkan.
          </span>
        }
        confirmText="Cabut Sesi"
        cancelText="Batal"
        variant="warning"
        isLoading={isPending}
      />
    </div>
  );
}
