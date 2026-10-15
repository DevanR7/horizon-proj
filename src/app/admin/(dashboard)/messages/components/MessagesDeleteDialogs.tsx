"use client";

import React from "react";
import dynamic from "next/dynamic";
import { MessageItem } from "../types";
import { useLanguage } from "@/context/LanguageContext";

const ConfirmDialog = dynamic(
  () => import("@/components/ui/ConfirmDialog").then((mod) => mod.ConfirmDialog),
  { ssr: false }
);

interface MessagesDeleteDialogsProps {
  deleteTarget: MessageItem | null;
  onCloseSingle: () => void;
  onConfirmSingle: () => void;
  isBulkDeleteOpen: boolean;
  selectedCount: number;
  onCloseBulk: () => void;
  onConfirmBulk: () => void;
}

export function MessagesDeleteDialogs({
  deleteTarget,
  onCloseSingle,
  onConfirmSingle,
  isBulkDeleteOpen,
  selectedCount,
  onCloseBulk,
  onConfirmBulk,
}: MessagesDeleteDialogsProps) {
  const { t, language } = useLanguage();
  const mDict = t.admin.messages;
  const isId = language === "id";

  return (
    <>
      {/* Confirm Single Delete Dialog */}
      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={onCloseSingle}
        onConfirm={onConfirmSingle}
        title={mDict.dialogSingleDeleteTitle}
        description={
          <>
            {isId ? (
              <>
                Apakah Anda yakin ingin menghapus pesan dari{" "}
                <strong>&ldquo;{deleteTarget?.name}&rdquo;</strong> (
                <em>{deleteTarget?.email}</em>)? {mDict.dialogSingleDeleteWarning}
              </>
            ) : (
              <>
                Are you sure you want to delete the message from{" "}
                <strong>&ldquo;{deleteTarget?.name}&rdquo;</strong> (
                <em>{deleteTarget?.email}</em>)? {mDict.dialogSingleDeleteWarning}
              </>
            )}
          </>
        }
      />

      {/* Confirm Bulk Delete Dialog */}
      <ConfirmDialog
        isOpen={isBulkDeleteOpen}
        onClose={onCloseBulk}
        onConfirm={onConfirmBulk}
        title={mDict.dialogBulkDeleteTitle}
        description={
          <>
            {isId ? (
              <>
                Apakah Anda yakin ingin menghapus{" "}
                <strong>{selectedCount} pesan</strong> yang telah dipilih? {mDict.dialogBulkDeleteWarning}
              </>
            ) : (
              <>
                Are you sure you want to delete{" "}
                <strong>{selectedCount} selected messages</strong>? {mDict.dialogBulkDeleteWarning}
              </>
            )}
          </>
        }
      />
    </>
  );
}
export default MessagesDeleteDialogs;
