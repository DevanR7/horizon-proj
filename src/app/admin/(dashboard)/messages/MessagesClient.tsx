"use client";

import React, { useState, useTransition, useMemo } from "react";
import {
  CheckCheck,
  Trash2,
  MailOpen,
  Mail,
  ArrowLeft,
  RotateCcw,
  FileSpreadsheet,
  ExternalLink,
} from "lucide-react";
import { Button, toast } from "@/components/ui";
import {
  AdminPageHeader,
  AdminFloatingBar,
  AdminBackButton,
  PageHeaderCard,
} from "@/components/admin";
import dynamic from "next/dynamic";

const PageHeaderModal = dynamic(
  () => import("@/components/admin/PageHeaderModal").then((m) => m.PageHeaderModal),
  { ssr: false }
);
import { PageHeaderItem } from "@/lib/page-headers-types";
import {
  markAsReadAction,
  deleteMessageAction,
  markAllAsReadAction,
  deleteMultipleMessagesAction,
  markMultipleAsReadAction,
  markMultipleAsUnreadAction,
} from "./actions";
import { MessageItem, FilterTab, SortOrder } from "./types";
import { useLanguage } from "@/context/LanguageContext";
import {
  MessagesStatsCards,
  MessageReader,
  MessagesFilterBar,
  MessagesListPane,
  MessagesDeleteDialogs,
} from "./components";

interface MessagesClientProps {
  initialMessages: MessageItem[];
  initialContactHeader?: PageHeaderItem;
}

export function MessagesClient({
  initialMessages,
  initialContactHeader,
}: MessagesClientProps) {
  const { t, language } = useLanguage();
  const mDict = t.admin.messages;

  const [contactHeader, setContactHeader] = useState<PageHeaderItem>(
    initialContactHeader || { pageKey: "contact" }
  );
  const [isContactHeaderModalOpen, setIsContactHeaderModalOpen] = useState(false);

  const [filter, setFilter] = useState<FilterTab>("ALL");
  const [sortOrder, setSortOrder] = useState<SortOrder>("NEWEST");
  const [search, setSearch] = useState("");
  const [selectedMessage, setSelectedMessage] = useState<MessageItem | null>(
    initialMessages.length > 0 ? initialMessages[0] : null
  );
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [deleteTarget, setDeleteTarget] = useState<MessageItem | null>(null);
  const [isBulkDeleteOpen, setIsBulkDeleteOpen] = useState(false);
  const [isPending, startTransition] = useTransition();

  // Mobile navigation state: whether currently viewing reader on small screens
  const [isMobileViewingReader, setIsMobileViewingReader] = useState(false);

  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  // Filter & Sort messages
  const filtered = useMemo(() => {
    const list = initialMessages.filter((msg) => {
      if (filter === "UNREAD" && msg.isRead) return false;
      if (filter === "READ" && !msg.isRead) return false;
      if (!search.trim()) return true;

      const query = search.toLowerCase();
      return (
        msg.name.toLowerCase().includes(query) ||
        msg.email.toLowerCase().includes(query) ||
        (msg.subject && msg.subject.toLowerCase().includes(query)) ||
        msg.message.toLowerCase().includes(query)
      );
    });

    return list.sort((a, b) => {
      const timeA = new Date(a.createdAt).getTime();
      const timeB = new Date(b.createdAt).getTime();
      return sortOrder === "NEWEST" ? timeB - timeA : timeA - timeB;
    });
  }, [initialMessages, filter, search, sortOrder]);

  // Counts
  const totalCount = initialMessages.length;
  const unreadCount = initialMessages.filter((m) => !m.isRead).length;
  const readCount = initialMessages.filter((m) => m.isRead).length;

  // Pagination slicing
  const totalItems = filtered.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const safeCurrentPage = Math.min(Math.max(1, currentPage), totalPages);

  const paginatedMessages = useMemo(() => {
    const start = (safeCurrentPage - 1) * pageSize;
    return filtered.slice(start, start + pageSize);
  }, [filtered, safeCurrentPage, pageSize]);

  // Reset pagination on filter or search change
  const handleFilterChange = (newFilter: FilterTab) => {
    setFilter(newFilter);
    setCurrentPage(1);
  };

  const handleSearchChange = (val: string) => {
    setSearch(val);
    setCurrentPage(1);
  };

  const handleResetFilter = () => {
    setSearch("");
    setFilter("ALL");
    setSortOrder("NEWEST");
    setCurrentPage(1);
  };

  // Helper for Initials
  const getInitials = (name: string) => {
    if (!name) return "??";
    const parts = name.trim().split(/\s+/);
    if (parts.length === 1) return parts[0].substring(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  };

  // Selection handlers
  const handleSelectMessage = (msg: MessageItem) => {
    setSelectedMessage(msg);
    setIsMobileViewingReader(true);

    if (!msg.isRead) {
      startTransition(async () => {
        await markAsReadAction(msg.id, true);
      });
    }
  };

  const handleToggleRead = (msg: MessageItem, e?: React.MouseEvent) => {
    e?.stopPropagation();
    startTransition(async () => {
      const newStatus = !msg.isRead;
      const res = await markAsReadAction(msg.id, newStatus);
      if (res.success) {
        toast.info(
          newStatus
            ? mDict.toastMarkReadSingle
            : mDict.toastMarkUnreadSingle
        );
        if (selectedMessage?.id === msg.id) {
          setSelectedMessage({ ...msg, isRead: newStatus });
        }
      } else {
        toast.error(res.error || "Gagal memperbarui status.");
      }
    });
  };

  const handleMarkAllRead = () => {
    if (unreadCount === 0) {
      toast.info(mDict.toastAllAlreadyRead);
      return;
    }
    startTransition(async () => {
      const res = await markAllAsReadAction();
      if (res.success) {
        toast.success(mDict.toastMarkAllReadSuccess);
        if (selectedMessage) {
          setSelectedMessage({ ...selectedMessage, isRead: true });
        }
      } else {
        toast.error(res.error || "Gagal menandai semua pesan.");
      }
    });
  };

  // Multi-select Checkboxes
  const handleToggleCheck = (id: number, e: React.MouseEvent) => {
    e.stopPropagation();
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleToggleSelectAll = () => {
    if (paginatedMessages.every((m) => selectedIds.includes(m.id))) {
      // Unselect current page
      const currentIds = new Set(paginatedMessages.map((m) => m.id));
      setSelectedIds((prev) => prev.filter((id) => !currentIds.has(id)));
    } else {
      // Select current page
      const combined = new Set([...selectedIds, ...paginatedMessages.map((m) => m.id)]);
      setSelectedIds(Array.from(combined));
    }
  };

  const isCurrentPageAllSelected =
    paginatedMessages.length > 0 &&
    paginatedMessages.every((m) => selectedIds.includes(m.id));

  const isCurrentPageSomeSelected =
    paginatedMessages.some((m) => selectedIds.includes(m.id)) &&
    !isCurrentPageAllSelected;

  // Single Delete
  const confirmDelete = async () => {
    if (!deleteTarget) return;
    const res = await deleteMessageAction(deleteTarget.id);
    if (res.success) {
      toast.success(mDict.toastDeleteSingleSuccess);
      if (selectedMessage?.id === deleteTarget.id) {
        // Pick next available message or null
        const remaining = filtered.filter((m) => m.id !== deleteTarget.id);
        setSelectedMessage(remaining.length > 0 ? remaining[0] : null);
        setIsMobileViewingReader(false);
      }
      setSelectedIds((prev) => prev.filter((id) => id !== deleteTarget.id));
    } else {
      toast.error(res.error || "Gagal menghapus pesan.");
    }
    setDeleteTarget(null);
  };

  // Bulk Delete
  const confirmBulkDelete = async () => {
    if (selectedIds.length === 0) return;
    const res = await deleteMultipleMessagesAction(selectedIds);
    if (res.success) {
      toast.success(mDict.toastBulkDeleteSuccess.replace("{count}", String(selectedIds.length)));
      if (selectedMessage && selectedIds.includes(selectedMessage.id)) {
        const remaining = filtered.filter((m) => !selectedIds.includes(m.id));
        setSelectedMessage(remaining.length > 0 ? remaining[0] : null);
        setIsMobileViewingReader(false);
      }
      setSelectedIds([]);
    } else {
      toast.error(res.error || "Gagal menghapus beberapa pesan.");
    }
    setIsBulkDeleteOpen(false);
  };

  // Bulk Mark Read
  const handleBulkMarkRead = () => {
    if (selectedIds.length === 0) return;
    startTransition(async () => {
      const res = await markMultipleAsReadAction(selectedIds);
      if (res.success) {
        toast.success(mDict.toastBulkMarkReadSuccess.replace("{count}", String(selectedIds.length)));
        if (selectedMessage && selectedIds.includes(selectedMessage.id)) {
          setSelectedMessage({ ...selectedMessage, isRead: true });
        }
        setSelectedIds([]);
      } else {
        toast.error(res.error || "Gagal memperbarui status pesan.");
      }
    });
  };

  // Bulk Mark Unread
  const handleBulkMarkUnread = () => {
    if (selectedIds.length === 0) return;
    startTransition(async () => {
      const res = await markMultipleAsUnreadAction(selectedIds);
      if (res.success) {
        toast.success(`${selectedIds.length} pesan ditandai belum dibaca.`);
        if (selectedMessage && selectedIds.includes(selectedMessage.id)) {
          setSelectedMessage({ ...selectedMessage, isRead: false });
        }
        setSelectedIds([]);
      } else {
        toast.error(res.error || "Gagal memperbarui status pesan.");
      }
    });
  };

  // Export Messages to Microsoft Excel / Spreadsheet format
  const handleExportExcel = () => {
    const dataToExport: MessageItem[] =
      selectedIds.length > 0
        ? initialMessages.filter((m: MessageItem) => selectedIds.includes(m.id))
        : filtered;

    if (dataToExport.length === 0) {
      toast.error(
        language === "en"
          ? "No messages to export."
          : "Tidak ada pesan untuk diekspor."
      );
      return;
    }

    const exportTime = new Date().toLocaleString("id-ID", {
      dateStyle: "full",
      timeStyle: "medium",
    });

    const escapeHtml = (str: string | null | undefined) => {
      if (!str) return "";
      return String(str)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;")
        .replace(/\n/g, "<br/>");
    };

    const tableRows = dataToExport
      .map((m: MessageItem, idx: number) => {
        const formattedDate = new Date(m.createdAt).toLocaleString("id-ID", {
          day: "2-digit",
          month: "short",
          year: "numeric",
          hour: "2-digit",
          minute: "2-digit",
        });

        const isUnread = !m.isRead;
        const statusStyle = isUnread
          ? "background-color: #fef3c7; color: #b45309; font-weight: bold; text-align: center; border-radius: 4px;"
          : "background-color: #dcfce7; color: #15803d; font-weight: bold; text-align: center; border-radius: 4px;";
        const statusText = isUnread ? "BELUM DIBACA" : "DIBACA";
        const rowBg = idx % 2 === 1 ? "background-color: #f9f9fb;" : "background-color: #ffffff;";

        return `
          <tr style="${rowBg}">
            <td style="padding: 8px 10px; border: 1px solid #e4e4e7; text-align: center; font-family: monospace;">${m.id}</td>
            <td style="padding: 8px 10px; border: 1px solid #e4e4e7; white-space: nowrap;">${formattedDate}</td>
            <td style="padding: 8px 10px; border: 1px solid #e4e4e7; font-weight: 600;">${escapeHtml(m.name)}</td>
            <td style="padding: 8px 10px; border: 1px solid #e4e4e7; color: #1d4ed8;">${escapeHtml(m.email)}</td>
            <td style="padding: 8px 10px; border: 1px solid #e4e4e7; font-weight: 500;">${escapeHtml(m.subject || "(Tanpa Subjek)")}</td>
            <td style="padding: 6px 10px; border: 1px solid #e4e4e7; ${statusStyle}">${statusText}</td>
            <td style="padding: 8px 10px; border: 1px solid #e4e4e7; line-height: 1.4;">${escapeHtml(m.message)}</td>
          </tr>
        `;
      })
      .join("");

    const template = `
      <html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" xmlns="http://www.w3.org/TR/REC-html40">
      <head>
        <meta http-equiv="content-type" content="text/plain; charset=UTF-8"/>
        <!--[if gte mso 9]>
        <xml>
          <x:ExcelWorkbook>
            <x:ExcelWorksheets>
              <x:ExcelWorksheet>
                <x:Name>Pesan Masuk Horizon</x:Name>
                <x:WorksheetOptions>
                  <x:DisplayGridlines/>
                </x:WorksheetOptions>
              </x:ExcelWorksheet>
            </x:ExcelWorksheets>
          </x:ExcelWorkbook>
        </xml>
        <![endif]-->
        <style>
          body { font-family: 'Segoe UI', Tahoma, Arial, sans-serif; }
          th {
            background-color: #800020;
            color: #ffffff;
            font-weight: bold;
            padding: 10px;
            border: 1px solid #600018;
            text-align: left;
            font-size: 11pt;
          }
          td {
            font-size: 10pt;
            vertical-align: top;
          }
        </style>
      </head>
      <body>
        <table style="margin-bottom: 16px;">
          <tr>
            <td colspan="7" style="font-size: 16pt; font-weight: bold; color: #800020; padding-bottom: 4px;">
              Laporan Pesan Masuk Portfolio Horizon
            </td>
          </tr>
          <tr>
            <td colspan="7" style="font-size: 10pt; color: #71717a; padding-bottom: 12px;">
              Waktu Ekspor: ${exportTime} &bull; Total: ${dataToExport.length} pesan
            </td>
          </tr>
        </table>

        <table border="1" style="border-collapse: collapse; width: 100%;">
          <thead>
            <tr>
              <th style="width: 50px; text-align: center;">ID</th>
              <th style="width: 150px;">Waktu Masuk</th>
              <th style="width: 160px;">Nama Pengirim</th>
              <th style="width: 180px;">Email</th>
              <th style="width: 200px;">Subjek Pesan</th>
              <th style="width: 120px; text-align: center;">Status</th>
              <th style="width: 400px;">Isi Pesan Lengkap</th>
            </tr>
          </thead>
          <tbody>
            ${tableRows}
          </tbody>
        </table>
      </body>
      </html>
    `;

    const blob = new Blob([template], {
      type: "application/vnd.ms-excel;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    const today = new Date().toISOString().slice(0, 10);
    link.href = url;
    link.download = `laporan_pesan_horizon_${today}.xls`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    toast.success(
      language === "en"
        ? `${dataToExport.length} messages exported to Excel Spreadsheet.`
        : `${dataToExport.length} pesan berhasil diekspor ke Excel Spreadsheet.`
    );
  };

  return (
    <div className="flex flex-col gap-7 font-sans pb-24">
      {/* 1. Page Header */}
      <AdminPageHeader
        category={mDict.category}
        badgeText={mDict.badgeText}
        title={mDict.pageTitle}
        subtitle={mDict.pageSubtitle}
        actions={
          <div className="flex items-center gap-2.5 flex-wrap">
            <a
              href="/contact"
              target="_blank"
              rel="noreferrer"
              className="hidden md:inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium text-zinc-700 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-white bg-zinc-100 hover:bg-zinc-200 dark:bg-[#1f1f23] dark:hover:bg-[#27272a] border border-zinc-200 dark:border-white/10 transition-colors"
            >
              <span>{language === "en" ? "View Public Form" : "Lihat Halaman Publik"}</span>
              <ExternalLink className="w-3.5 h-3.5 opacity-70" />
            </a>

            {(filter !== "ALL" || search) && (
              <Button
                variant="ghost"
                size="sm"
                onClick={handleResetFilter}
                leftIcon={<RotateCcw className="w-3.5 h-3.5" />}
              >
                {mDict.btnResetFilter}
              </Button>
            )}

            <Button
              variant="outline"
              size="sm"
              onClick={handleExportExcel}
              disabled={initialMessages.length === 0}
              leftIcon={<FileSpreadsheet className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />}
            >
              {language === "en" ? "Export to Excel" : "Ekspor ke Excel"}
            </Button>

            {unreadCount > 0 && (
              <Button
                variant="outline"
                size="sm"
                onClick={handleMarkAllRead}
                isLoading={isPending}
                leftIcon={<CheckCheck className="w-4 h-4 text-emerald-500" />}
                className="font-medium shadow-xs"
              >
                {mDict.btnMarkAllRead} ({unreadCount})
              </Button>
            )}
          </div>
        }
      />

      {/* 2. Contact Page Public Header Management */}
      <PageHeaderCard
        pageKey="contact"
        header={contactHeader}
        onEdit={() => setIsContactHeaderModalOpen(true)}
        publicPath="/contact"
      />

      {/* 3. Interactive KPI Summary Cards */}
      <MessagesStatsCards
        totalCount={totalCount}
        unreadCount={unreadCount}
        readCount={readCount}
        latestMessage={initialMessages[0] || null}
        activeFilter={filter}
        onFilterChange={handleFilterChange}
        onSelectMessage={(msg) => handleSelectMessage(msg)}
      />

      {/* 3. Mobile Back-to-List Bar */}
      {isMobileViewingReader && (
        <div className="lg:hidden flex items-center justify-between p-3.5 rounded-xl bg-white dark:bg-[#18181b] border border-zinc-200 dark:border-[#27272a] shadow-xs">
          <AdminBackButton
            onClick={() => setIsMobileViewingReader(false)}
            label={mDict.mobileBackToList}
            className="font-semibold text-[#800020] dark:text-[#ffb2b6]"
          />
          <span className="text-[11px] text-zinc-400">
            {mDict.mobileQueueCount.replace("{count}", String(paginatedMessages.length))}
          </span>
        </div>
      )}

      {/* 4. Main Master-Detail Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-7 items-start">
        {/* Left Column: Messages List & Controls (5 Cols on Desktop) */}
        <div
          className={`lg:col-span-5 flex flex-col gap-4.5 ${
            isMobileViewingReader ? "hidden lg:flex" : "flex"
          }`}
        >
          <MessagesFilterBar
            filter={filter}
            totalCount={totalCount}
            unreadCount={unreadCount}
            readCount={readCount}
            onFilterChange={handleFilterChange}
            search={search}
            onSearchChange={handleSearchChange}
            sortOrder={sortOrder}
            onSortOrderChange={setSortOrder}
            hasMessagesOnPage={paginatedMessages.length > 0}
            isCurrentPageAllSelected={isCurrentPageAllSelected}
            isCurrentPageSomeSelected={isCurrentPageSomeSelected}
            selectedCount={selectedIds.length}
            onToggleSelectAll={handleToggleSelectAll}
            onClearSelection={() => setSelectedIds([])}
          />

          <MessagesListPane
            filtered={filtered}
            paginatedMessages={paginatedMessages}
            search={search}
            filter={filter}
            onResetFilter={handleResetFilter}
            selectedMessage={selectedMessage}
            selectedIds={selectedIds}
            onSelectMessage={handleSelectMessage}
            onToggleCheck={handleToggleCheck}
            onToggleRead={handleToggleRead}
            onQuickDelete={(msg, e) => {
              e.stopPropagation();
              setDeleteTarget(msg);
            }}
            safeCurrentPage={safeCurrentPage}
            totalItems={totalItems}
            pageSize={pageSize}
            onPageChange={setCurrentPage}
            onPageSizeChange={(newSize) => {
              setPageSize(newSize);
              setCurrentPage(1);
            }}
            getInitials={getInitials}
          />
        </div>

        {/* Right Column: Selected Message Reader (7 Cols on Desktop - Sticky) */}
        <div
          className={`lg:col-span-7 lg:sticky lg:top-6 flex flex-col gap-4 ${
            !isMobileViewingReader ? "hidden lg:flex" : "flex"
          }`}
        >
          <MessageReader
            message={selectedMessage}
            isPending={isPending}
            onToggleRead={handleToggleRead}
            onDelete={(msg) => setDeleteTarget(msg)}
            senderInitials={getInitials}
          />
        </div>
      </div>

      {/* 5. Confirmation Dialogs */}
      <MessagesDeleteDialogs
        deleteTarget={deleteTarget}
        onCloseSingle={() => setDeleteTarget(null)}
        onConfirmSingle={confirmDelete}
        isBulkDeleteOpen={isBulkDeleteOpen}
        selectedCount={selectedIds.length}
        onCloseBulk={() => setIsBulkDeleteOpen(false)}
        onConfirmBulk={confirmBulkDelete}
      />

      {/* 6. Floating Action Bar for Checked Items */}
      <AdminFloatingBar
        show={selectedIds.length > 0}
        status="changed"
        message={mDict.floatingSelectedCount.replace("{count}", String(selectedIds.length))}
        description={mDict.floatingSelectedDesc}
        saveLabel={mDict.btnDeleteSelected.replace("{count}", String(selectedIds.length))}
        saveIcon={<Trash2 className="w-4 h-4" />}
        onSave={() => setIsBulkDeleteOpen(true)}
        cancelLabel={mDict.btnCancelSelection}
        onCancel={() => setSelectedIds([])}
        extraActions={
          <div className="flex items-center gap-1.5 flex-wrap">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleExportExcel}
              leftIcon={<FileSpreadsheet className="w-3.5 h-3.5 text-emerald-500" />}
              className="font-medium cursor-pointer"
            >
              {language === "en"
                ? `Export Selected to Excel (${selectedIds.length})`
                : `Ekspor ke Excel (${selectedIds.length})`}
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleBulkMarkRead}
              disabled={isPending}
              leftIcon={<MailOpen className="w-3.5 h-3.5 text-emerald-500" />}
              className="font-medium cursor-pointer"
            >
              {mDict.btnMarkSelectedRead}
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleBulkMarkUnread}
              disabled={isPending}
              leftIcon={<Mail className="w-3.5 h-3.5 text-amber-500" />}
              className="font-medium cursor-pointer"
            >
              {language === "en" ? "Mark Unread" : "Tandai Belum Dibaca"}
            </Button>
          </div>
        }
        enableKeyboardShortcut={false}
      />

      {/* Contact Page Header Customization Modal (Lazy-Loaded) */}
      {contactHeader && isContactHeaderModalOpen && (
        <PageHeaderModal
          isOpen={isContactHeaderModalOpen}
          onClose={() => setIsContactHeaderModalOpen(false)}
          pageKey="contact"
          pageTitle={language === "en" ? "Contact & Channels (/contact)" : "Halaman Kontak & Saluran (/contact)"}
          initialHeader={contactHeader}
          onSuccess={(updated) => setContactHeader(updated)}
        />
      )}
    </div>
  );
}
export default MessagesClient;
