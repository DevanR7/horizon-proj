import React from "react";
import { LoadingSpinner } from "@/components/ui/Loading";

export default function RootLoading() {
  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-center bg-[#141211] text-[#F5F2EB] relative overflow-hidden select-none">
      {/* Background ambient light */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-[#C29B72]/15 rounded-full blur-[100px] pointer-events-none" />

      <div className="relative flex flex-col items-center gap-5 z-10 animate-fadeIn">
        {/* Animated Horizon Arc Graphic */}
        <div className="relative w-16 h-16 flex items-center justify-center">
          <div className="absolute inset-0 rounded-full border border-[#C29B72]/30 animate-ping opacity-30" />
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#C29B72]/20 to-[#9E7D63]/15 border border-[#C29B72]/30 flex items-center justify-center p-3 shadow-xl backdrop-blur-md">
            <img
              src="/Horizon-Logo-White.png"
              alt="Horizon"
              className="w-8 h-8 object-contain filter drop-shadow-md animate-pulse"
            />
          </div>
        </div>

        <div className="flex flex-col items-center gap-1.5">
          <span className="font-geist text-sm font-semibold tracking-wider uppercase text-zinc-300">
            Project Horizon Arc
          </span>
          <LoadingSpinner size="sm" variant="gradient" label="Memuat halaman..." />
        </div>
      </div>
    </div>
  );
}
