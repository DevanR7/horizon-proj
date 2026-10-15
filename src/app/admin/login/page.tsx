import { InteractiveDotGrid } from "@/components/ui/InteractiveDotGrid";
import {
  AdminLoginNav,
  AdminLoginForm,
  AdminLoginSecurityFooter,
  AdminLoginTelemetryVisual,
} from "./components";

export default function AdminLoginPage() {
  return (
    <div className="w-full min-h-screen bg-[#f8f7f9] dark:bg-[#09090B] text-zinc-900 dark:text-[#e4e1e5] antialiased relative overflow-hidden font-sans selection:bg-[#800020] selection:text-white dark:selection:bg-[#6b081e] dark:selection:text-[#ffb2b6]">
      {/* Interactive Dot Grid Background (ReactBits cursor-tracking pattern) */}
      <InteractiveDotGrid className="fixed inset-0 z-0 pointer-events-none" />

      <main className="w-full min-h-screen grid grid-cols-1 lg:grid-cols-12 relative z-10">
        {/* Left Architectural Admin Enclave Panel (cols 1-7) */}
        <div className="lg:col-span-7 flex flex-col justify-between p-6 sm:p-10 lg:p-14 min-h-screen border-b lg:border-b-0 lg:border-r border-zinc-200 dark:border-[#27272A]/70 bg-white/80 dark:bg-[#09090B]/70 backdrop-blur-md">
          <AdminLoginNav />
          <AdminLoginForm />
          <AdminLoginSecurityFooter />
        </div>

        {/* Right Complementary Canvas: Architectural Telemetry & Dynamic Grid (cols 8-12) */}
        <AdminLoginTelemetryVisual />
      </main>
    </div>
  );
}
