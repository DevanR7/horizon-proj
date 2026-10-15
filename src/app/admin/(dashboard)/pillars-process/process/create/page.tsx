import { ProcessStepForm } from "../../components/ProcessStepForm";

export const metadata = {
  title: "Tambah Tahapan Metodologi | Horizon Admin",
  description: "Form penambahan tahapan alur rekayasa dan metodologi baru untuk halaman /process.",
};

export default function CreateProcessStepPage() {
  return <ProcessStepForm isEdit={false} />;
}
