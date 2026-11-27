"use client";

import React, { useState, useTransition, useMemo, useEffect } from "react";
import {
  ShieldCheck,
  ShieldAlert,
  LogIn,
  LogOut,
  KeyRound,
  RefreshCw,
  Search,
  Laptop,
  Smartphone,
  Tablet,
  Globe,
  Clock,
  Download,
  Copy,
  Check,
  UserCheck,
  UserX,
  UserPlus,
  AlertTriangle,
  Lock,
} from "lucide-react";
import { Badge, Button, Input, Tooltip, toast } from "@/components/ui";
import { AdminEmptyState, TabSwitcher } from "@/components/admin";
import { parseUserAgent } from "@/lib/analytics";
import { AuditLogItem } from "../types";
import { getAuditLogsAction } from "../actions";

interface SecurityAuditLogCardProps {
  initialLogs: AuditLogItem[];
  initialTotal: number;
}

type ActionCategory = "ALL" | "LOGIN" | "2FA" | "USER_MGMT" | "ALERTS";

export function SecurityAuditLogCard({
  initialLogs,
  initialTotal,
}: SecurityAuditLogCardProps) {
  const [logs, setLogs] = useState<AuditLogItem[]>(initialLogs);
  const [total, setTotal] = useState(initialTotal);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(Math.ceil(initialTotal / 25) || 1);
  const [actionFilter, setActionFilter] = useState<ActionCategory>("ALL");
  const [search, setSearch] = useState("");
  const [copiedIp, setCopiedIp] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  // Fetch / Refresh Logs
  const fetchLogs = (targetPage = 1, currentFilter = actionFilter, currentSearch = search) => {
    startTransition(async () => {
      const res = await getAuditLogsAction({
        page: targetPage,
        limit: 25,
        actionFilter: currentFilter,
        search: currentSearch,
      });

      if (res.success && res.logs) {
        setLogs(res.logs);
        setTotal(res.total || 0);
        setPage(res.page || 1);
        setTotalPages(res.totalPages || 1);
      } else {
        toast.error(res.error || "Gagal memuat log audit keamanan.");
      }
    });
  };

  // Debounced search
  useEffect(() => {
    const timer = setTimeout(() => {
      fetchLogs(1, actionFilter, search);
    }, 350);
    return () => clearTimeout(timer);
  }, [search]);

  const handleFilterChange = (newFilter: ActionCategory) => {
    setActionFilter(newFilter);
    fetchLogs(1, newFilter, search);
  };

  const handleCopyIp = (ip: string) => {
    if (!ip) return;
    navigator.clipboard.writeText(ip);
    setCopiedIp(ip);
    toast.success("Alamat IP disalin ke papan klip");
    setTimeout(() => setCopiedIp(null), 2000);
  };

  // Export CSV
  const handleExportCsv = () => {
    if (!logs.length) {
      toast.error("Tidak ada data log untuk diekspor.");
      return;
    }

    const headers = ["ID", "Waktu", "Aksi", "Email", "IP Address", "User Agent", "Detail"];
    const rows = logs.map((l) => [
      l.id,
      new Date(l.createdAt).toLocaleString("id-ID"),
      l.action,
      l.email,
      l.ipAddress || "-",
      `"${(l.userAgent || "").replace(/"/g, '""')}"`,
      `"${(l.details || "").replace(/"/g, '""')}"`,
    ]);

    const csvContent =
      "data:text/csv;charset=utf-8," +
      [headers.join(","), ...rows.map((e) => e.join(","))].join("\n");

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute(
      "download",
      `security_audit_logs_${new Date().toISOString().slice(0, 10)}.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success("Log audit berhasil diekspor ke CSV");
  };

  // Visual helper for action badges
  const renderActionBadge = (action: string) => {
    switch (action) {
      case "LOGIN_SUCCESS":
        return (
          <Badge variant="emerald" size="sm" className="gap-1 font-mono uppercase text-[10px]">
            <LogIn className="w-3 h-3" /> Login Sukses
          </Badge>
        );
      case "LOGIN_FAILED":
        return (
          <Badge variant="rose" size="sm" className="gap-1 font-mono uppercase text-[10px]">
            <ShieldAlert className="w-3 h-3" /> Login Gagal
          </Badge>
        );
      case "OAUTH_SUCCESS":
        return (
          <Badge variant="emerald" size="sm" className="gap-1 font-mono uppercase text-[10px]">
            <Globe className="w-3 h-3" /> OAuth Google
          </Badge>
        );
      case "OAUTH_FAILED":
        return (
          <Badge variant="rose" size="sm" className="gap-1 font-mono uppercase text-[10px]">
            <ShieldAlert className="w-3 h-3" /> OAuth Gagal
          </Badge>
        );
      case "LOGOUT":
        return (
          <Badge variant="zinc" size="sm" className="gap-1 font-mono uppercase text-[10px]">
            <LogOut className="w-3 h-3" /> Logout
          </Badge>
        );
      case "SESSION_REVOKED":
        return (
          <Badge variant="amber" size="sm" className="gap-1 font-mono uppercase text-[10px]">
            <Lock className="w-3 h-3" /> Sesi Dicabut
          </Badge>
        );
      case "PASSWORD_CHANGE":
        return (
          <Badge variant="burgundy" size="sm" className="gap-1 font-mono uppercase text-[10px]">
            <KeyRound className="w-3 h-3" /> Ubah Password
          </Badge>
        );
      case "TWO_FACTOR_ENABLED":
        return (
          <Badge variant="emerald" size="sm" className="gap-1 font-mono uppercase text-[10px]">
            <ShieldCheck className="w-3 h-3" /> 2FA Aktif
          </Badge>
        );
      case "TWO_FACTOR_DISABLED":
        return (
          <Badge variant="amber" size="sm" className="gap-1 font-mono uppercase text-[10px]">
            <AlertTriangle className="w-3 h-3" /> 2FA Nonaktif
          </Badge>
        );
      case "USER_CREATED":
        return (
          <Badge variant="burgundy" size="sm" className="gap-1 font-mono uppercase text-[10px]">
            <UserPlus className="w-3 h-3" /> Admin Baru
          </Badge>
        );
      case "USER_UPDATED":
        return (
          <Badge variant="zinc" size="sm" className="gap-1 font-mono uppercase text-[10px]">
            <UserCheck className="w-3 h-3" /> Admin Diedit
          </Badge>
        );
      case "USER_DELETED":
        return (
          <Badge variant="rose" size="sm" className="gap-1 font-mono uppercase text-[10px]">
            <UserX className="w-3 h-3" /> Admin Dihapus
          </Badge>
        );
      case "BACKUP_EXPORTED":
        return (
          <Badge variant="burgundy" size="sm" className="gap-1 font-mono uppercase text-[10px]">
            <Download className="w-3 h-3" /> Backup Diekspor
          </Badge>
        );
      case "BACKUP_RESTORED":
        return (
          <Badge variant="emerald" size="sm" className="gap-1 font-mono uppercase text-[10px]">
            <ShieldCheck className="w-3 h-3" /> Data Dipulihkan
          </Badge>
        );
      default:
        return (
          <Badge variant="zinc" size="sm" className="font-mono uppercase text-[10px]">
            {action}
          </Badge>
        );
    }
  };

  const formatRelativeTime = (isoString: string) => {
    try {
      const diffMs = Date.now() - new Date(isoString).getTime();
      const diffSec = Math.floor(diffMs / 1000);
      const diffMin = Math.floor(diffSec / 60);
      const diffHour = Math.floor(diffMin / 60);
      const diffDay = Math.floor(diffHour / 24);

      if (diffSec < 60) return "Baru saja";
      if (diffMin < 60) return `${diffMin} mnt lalu`;
      if (diffHour < 24) return `${diffHour} jam lalu`;
      if (diffDay < 7) return `${diffDay} hari lalu`;

      return new Date(isoString).toLocaleDateString("id-ID", {
        day: "numeric",
        month: "short",
        year: "numeric",
      });
    } catch {
      return isoString;
    }
  };

  return (
    <div className="rounded-2xl border border-zinc-200/90 dark:border-[#27272a] bg-white dark:bg-[#151518] shadow-xs overflow-hidden">
      {/* 1. Header Toolbar */}
      <div className="p-5 sm:p-6 border-b border-zinc-100 dark:border-[#27272a] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#800020]/10 text-[#800020] dark:text-[#ffb2b6] flex items-center justify-center shrink-0 border border-[#800020]/20">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm sm:text-base font-bold font-geist text-zinc-900 dark:text-white">
                Riwayat Audit & Aktivitas Keamanan
              </h3>
              <Badge variant="zinc" size="sm">
                {total} Event
              </Badge>
            </div>
            <p className="text-xs text-zinc-500 dark:text-[#a1a1aa] mt-0.5 font-sans">
              Catatan autentikasi login, sesi aktif, dan perubahan kredensial administratif.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <Button
            variant="outline"
            size="sm"
            onClick={handleExportCsv}
            disabled={!logs.length || isPending}
            leftIcon={<Download className="w-3.5 h-3.5" />}
          >
            Ekspor CSV
          </Button>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => fetchLogs(page, actionFilter, search)}
            disabled={isPending}
            leftIcon={<RefreshCw className={`w-3.5 h-3.5 ${isPending ? "animate-spin" : ""}`} />}
          >
            Segarkan
          </Button>
        </div>
      </div>

      {/* 2. Filter & Search Controls */}
      <div className="p-4 sm:p-5 border-b border-zinc-100 dark:border-[#27272a] bg-zinc-50/50 dark:bg-[#18181b]/50 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="w-full md:w-80">
          <Input
            placeholder="Cari email, IP, atau keterangan..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            leftIcon={<Search className="w-4 h-4 text-zinc-400" />}
          />
        </div>

        <div className="overflow-x-auto pb-1 md:pb-0">
          <TabSwitcher<ActionCategory>
            tabs={[
              { id: "ALL", label: "Semua Event" },
              { id: "LOGIN", label: "Login & OAuth" },
              { id: "2FA", label: "2FA Security" },
              { id: "USER_MGMT", label: "Hak Akses" },
              { id: "ALERTS", label: "Peringatan / Gagal" },
            ]}
            activeTab={actionFilter}
            onChange={handleFilterChange}
            size="sm"
          />
        </div>
      </div>

      {/* 3. Audit Logs Table */}
      {logs.length === 0 ? (
        <div className="p-10">
          <AdminEmptyState
            icon={<ShieldCheck className="w-6 h-6 text-zinc-400" />}
            title="Tidak Ada Riwayat Audit"
            description={
              search
                ? `Tidak ditemukan aktivitas keamanan yang sesuai dengan kata kunci "${search}".`
                : "Belum ada event audit yang tercatat pada kategori ini."
            }
          />
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-zinc-200/80 dark:border-[#27272a] bg-zinc-50/60 dark:bg-[#18181b]/80 text-zinc-500 dark:text-zinc-400 font-geist">
                <th className="py-3 px-4 font-semibold w-40">Waktu</th>
                <th className="py-3 px-4 font-semibold w-44">Tindakan / Event</th>
                <th className="py-3 px-4 font-semibold">Pengguna / Identitas</th>
                <th className="py-3 px-4 font-semibold w-36">Alamat IP</th>
                <th className="py-3 px-4 font-semibold hidden lg:table-cell">Perangkat / Browser</th>
                <th className="py-3 px-4 font-semibold hidden md:table-cell">Keterangan</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100 dark:divide-[#27272a]/60 font-sans">
              {logs.map((log) => {
                const ua = parseUserAgent(log.userAgent);
                const DeviceIcon =
                  ua.device === "Mobile"
                    ? Smartphone
                    : ua.device === "Tablet"
                    ? Tablet
                    : Laptop;

                return (
                  <tr
                    key={log.id}
                    className="hover:bg-zinc-50/70 dark:hover:bg-[#1f1f23]/50 transition-colors"
                  >
                    {/* Timestamp */}
                    <td className="py-3 px-4 whitespace-nowrap">
                      <Tooltip
                        content={new Date(log.createdAt).toLocaleString("id-ID", {
                          dateStyle: "full",
                          timeStyle: "medium",
                        })}
                        side="top"
                      >
                        <div className="flex items-center gap-1.5 cursor-help">
                          <Clock className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
                          <span className="font-geist font-medium text-zinc-900 dark:text-white">
                            {formatRelativeTime(log.createdAt)}
                          </span>
                        </div>
                      </Tooltip>
                      <span className="text-[10px] text-zinc-400 font-mono block mt-0.5">
                        {new Date(log.createdAt).toLocaleTimeString("id-ID", {
                          hour: "2-digit",
                          minute: "2-digit",
                          second: "2-digit",
                        })}
                      </span>
                    </td>

                    {/* Action Badge */}
                    <td className="py-3 px-4 whitespace-nowrap">
                      {renderActionBadge(log.action)}
                    </td>

                    {/* Email / User */}
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2">
                        <div className="w-6 h-6 rounded-full bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300 font-geist font-bold text-[10px] flex items-center justify-center shrink-0 uppercase border border-zinc-200/80 dark:border-white/5">
                          {log.email.charAt(0)}
                        </div>
                        <span className="font-mono text-zinc-800 dark:text-zinc-200 truncate max-w-[200px]">
                          {log.email}
                        </span>
                      </div>
                    </td>

                    {/* IP Address */}
                    <td className="py-3 px-4 whitespace-nowrap">
                      {log.ipAddress ? (
                        <div className="inline-flex items-center gap-1.5 group">
                          <span className="font-mono text-[11px] text-zinc-600 dark:text-zinc-400">
                            {log.ipAddress}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleCopyIp(log.ipAddress!)}
                            className="p-1 rounded hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 transition-colors"
                            title="Salin IP"
                          >
                            {copiedIp === log.ipAddress ? (
                              <Check className="w-3 h-3 text-emerald-500" />
                            ) : (
                              <Copy className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                            )}
                          </button>
                        </div>
                      ) : (
                        <span className="text-zinc-400 italic font-mono">-</span>
                      )}
                    </td>

                    {/* Device & Browser */}
                    <td className="py-3 px-4 hidden lg:table-cell whitespace-nowrap">
                      <div className="flex items-center gap-1.5 text-[11px] text-zinc-600 dark:text-zinc-300">
                        <DeviceIcon className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
                        <span>
                          {ua.browser} • {ua.os}
                        </span>
                      </div>
                    </td>

                    {/* Details */}
                    <td className="py-3 px-4 hidden md:table-cell text-zinc-500 dark:text-zinc-400 text-[11px] max-w-xs truncate">
                      {log.details || "-"}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* 4. Pagination Footer */}
      {totalPages > 1 && (
        <div className="p-4 border-t border-zinc-100 dark:border-[#27272a] bg-zinc-50/50 dark:bg-[#18181b]/50 flex items-center justify-between text-xs font-geist">
          <span className="text-zinc-500 dark:text-zinc-400">
            Halaman <strong className="text-zinc-900 dark:text-white">{page}</strong> dari{" "}
            <strong className="text-zinc-900 dark:text-white">{totalPages}</strong> (Total {total} event)
          </span>

          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="xs"
              onClick={() => fetchLogs(page - 1)}
              disabled={page <= 1 || isPending}
            >
              Sebelumnya
            </Button>
            <Button
              variant="outline"
              size="xs"
              onClick={() => fetchLogs(page + 1)}
              disabled={page >= totalPages || isPending}
            >
              Selanjutnya
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
