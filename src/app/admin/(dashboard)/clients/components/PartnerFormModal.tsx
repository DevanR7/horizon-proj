"use client";

import React from "react";
import { Modal } from "@/components/ui/Modal";
import { PartnerForm } from "./PartnerForm";
import { PartnerItem } from "../types";

interface PartnerFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  partner?: PartnerItem | null;
  onSaved: () => void;
}

export function PartnerFormModal({
  isOpen,
  onClose,
  partner,
  onSaved,
}: PartnerFormModalProps) {
  if (!isOpen) return null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      maxWidth="5xl"
      title={partner ? `Edit: ${partner.name}` : "Tambah Klien / Mitra Baru"}
      description="Konfigurasi data identitas klien, sektor bisnis, logo instansi, dan cakupan proyek."
    >
      <div className="pt-2">
        <PartnerForm
          initialPartner={partner}
          mode={partner ? "edit" : "create"}
          isModal={true}
          onSuccess={() => {
            onSaved();
            onClose();
          }}
        />
      </div>
    </Modal>
  );
}
