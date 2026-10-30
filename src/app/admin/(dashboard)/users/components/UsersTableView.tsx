"use client";

import React, { useState, useMemo } from "react";
import { RefreshCw, Trash2, Search, UserCheck, Eye, EyeOff, Pencil } from "lucide-react";
import { AdminEmptyState } from "@/components/admin";
import { Tooltip } from "@/components/ui/Tooltip";
import { maskEmail } from "@/lib/utils";
import { UserItem } from "../types";

interface UsersTableViewProps {
  users: UserItem[];
  currentUserId: number;
  search: string;
  onSearchChange: (value: string) => void;
  onEditUser: (user: UserItem) => void;
  onRevokeSession: (user: UserItem) => void;
  onDeleteUser: (user: UserItem) => void;
}

export function UsersTableView({
  users,
  currentUserId,
  search,
  onSearchChange,
  onEditUser,
  onRevokeSession,
  onDeleteUser,
}: UsersTableViewProps) {
  const [showEmails, setShowEmails] = useState(false);
  const filteredUsers = useMemo(() => {
    if (!search.trim()) return users;
    const q = search.toLowerCase();
    return users.filter(
      (u) =>
        (u.name && u.name.toLowerCase().includes(q)) ||
        u.email.toLowerCase().includes(q)
    );
  }, [users, search]);

  return (
    <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-xs overflow-hidden">
      {/* Header & Filter Toolbar */}
      <div className="p-4 sm:p-5 border-b border-zinc-200 dark:border-zinc-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-semibold text-sm sm:text-base text-zinc-900 dark:text-white font-geist">
            Daftar Akun Pengelola
          </h2>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
            Menampilkan {filteredUsers.length} dari total {users.length} pengelola
          </p>
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          {/* Search Input */}
          <div className="relative flex-1 sm:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400 dark:text-zinc-500 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Cari nama atau email..."
              className="w-full text-xs pl-9 pr-3 py-2 rounded-lg bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-white placeholder-zinc-400 focus:outline-none focus:ring-1 focus:ring-[#800020] dark:focus:ring-[#ffb2b6] focus:border-transparent transition-all"
            />
          </div>

          {/* Privacy Toggle: Show / Mask Emails */}
          <Tooltip content={showEmails ? "Samarkan Email Pengelola" : "Tampilkan Email Penuh"} side="top">
            <button
              type="button"
              onClick={() => setShowEmails(!showEmails)}
              className="p-2 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800/60 hover:bg-zinc-100 dark:hover:bg-zinc-700/60 text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white transition-colors shrink-0 cursor-pointer"
              aria-label={showEmails ? "Samarkan Email Pengelola" : "Tampilkan Email Penuh"}
            >
              {showEmails ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </Tooltip>
        </div>
      </div>

      {/* Table or Empty State */}
      {filteredUsers.length === 0 ? (
        <AdminEmptyState
          icon={<UserCheck className="w-5 h-5" />}
          title="Tidak Ada Pengelola Ditemukan"
          description="Tidak ditemukan akun pengelola yang cocok dengan kata kunci pencarian Anda."
        />
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-zinc-50/75 dark:bg-zinc-800/40 text-zinc-500 dark:text-zinc-400 border-b border-zinc-200 dark:border-zinc-800 uppercase tracking-wider text-[11px] font-semibold">
              <tr>
                <th className="py-3 px-5">Pengguna</th>
                <th className="py-3 px-4">Hak Akses</th>
                <th className="py-3 px-4">Status 2FA</th>
                <th className="py-3 px-4">Versi Sesi</th>
                <th className="py-3 px-4">Dibuat Pada</th>
                <th className="py-3 px-5 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
              {filteredUsers.map((u) => {
                const isSelf = u.id === currentUserId;
                const initial = u.name
                  ? u.name.charAt(0).toUpperCase()
                  : u.email.charAt(0).toUpperCase();

                return (
                  <tr
                    key={u.id}
                    className="hover:bg-zinc-50/50 dark:hover:bg-zinc-800/30 transition-colors"
                  >
                    {/* Pengguna Column */}
                    <td className="py-3.5 px-5">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 font-bold flex items-center justify-center text-xs border border-zinc-200 dark:border-zinc-700 shrink-0">
                          {initial}
                        </div>
                        <div className="min-w-0">
                          <div className="font-semibold text-zinc-900 dark:text-white flex items-center gap-1.5 truncate">
                            <span>{u.name || "Administrator"}</span>
                            {isSelf && (
                              <span className="text-[10px] font-medium text-[#800020] dark:text-[#ffb2b6] bg-rose-50 dark:bg-[#2a0e14] px-1.5 py-0.2 rounded border border-rose-200 dark:border-[#521320] shrink-0">
                                Anda
                              </span>
                            )}
                          </div>
                          <span className="text-zinc-500 dark:text-zinc-400 text-[11px] font-mono block truncate">
                            {showEmails ? u.email : maskEmail(u.email)}
                          </span>
                        </div>
                      </div>
                    </td>

                    {/* Hak Akses Column */}
                    <td className="py-3.5 px-4">
                      <span className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
                        {u.role}
                      </span>
                    </td>

                    {/* Status 2FA Column - Quiet Status Indicator */}
                    <td className="py-3.5 px-4">
                      {u.twoFactorEnabled ? (
                        <span className="inline-flex items-center gap-1.5 text-xs text-zinc-700 dark:text-zinc-300">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />
                          <span>Aktif</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 text-xs text-zinc-500 dark:text-zinc-400">
                          <span className="w-1.5 h-1.5 rounded-full bg-zinc-400 dark:bg-zinc-600 shrink-0" />
                          <span>Nonaktif</span>
                        </span>
                      )}
                    </td>

                    {/* Versi Sesi Column */}
                    <td className="py-3.5 px-4 font-mono text-[11px] text-zinc-600 dark:text-zinc-400">
                      v{u.tokenVersion}
                    </td>

                    {/* Dibuat Pada Column */}
                    <td className="py-3.5 px-4 text-zinc-500 dark:text-zinc-400 text-[11px]">
                      {new Date(u.createdAt).toLocaleDateString("id-ID", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </td>

                    {/* Aksi Column */}
                    <td className="py-3.5 px-5 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <Tooltip content={isSelf ? "Edit Akun Saya" : "Edit Akun Pengelola"} side="top">
                          <button
                            type="button"
                            onClick={() => onEditUser(u)}
                            aria-label={isSelf ? "Edit Akun Saya" : "Edit Akun Pengelola"}
                            className="p-1.5 rounded-lg text-zinc-400 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-950/20 transition-colors cursor-pointer"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                        </Tooltip>

                        <Tooltip content="Cabut Seluruh Sesi Login Aktif" side="top">
                          <button
                            type="button"
                            onClick={() => onRevokeSession(u)}
                            aria-label="Cabut Seluruh Sesi Login Aktif"
                            className="p-1.5 rounded-lg text-zinc-400 hover:text-amber-600 hover:bg-amber-50 dark:hover:bg-amber-950/20 transition-colors cursor-pointer"
                          >
                            <RefreshCw className="w-3.5 h-3.5" />
                          </button>
                        </Tooltip>

                        {!isSelf && (
                          <Tooltip content="Hapus Akun Pengelola" side="top">
                            <button
                              type="button"
                              onClick={() => onDeleteUser(u)}
                              aria-label="Hapus Akun Pengelola"
                              className="p-1.5 rounded-lg text-zinc-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/20 transition-colors cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </Tooltip>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

