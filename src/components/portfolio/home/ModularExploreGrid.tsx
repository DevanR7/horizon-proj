import { Card3D } from "@/components/ui/Card3D";
import { ScrollReveal } from "@/components/ui/ScrollReveal";
import { T } from "@/context/LanguageContext";
import {
  ArrowRight,
  Cpu,
  ShieldCheck,
  Layers,
  BriefcaseBusiness,
  Award,
  Users,
} from "lucide-react";

export function ModularExploreGrid() {
  return (
    <section className="relative z-20 w-full py-16 sm:py-24 bg-white dark:bg-[#0b0f17]">
      <div className="w-full max-w-7xl 2xl:max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-12">
        <ScrollReveal direction="up" distance={20} delay={0}>
          <div className="flex flex-col items-center text-center mb-12">
            <h2 className="font-geist text-3xl sm:text-4xl font-semibold tracking-tight text-zinc-900 dark:text-white">
              <T k="explore.title" fallback="Explore the Multidisciplinary Portfolio" />
            </h2>
          </div>
        </ScrollReveal>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Card 1: About & Ethos */}
          <ScrollReveal direction="up" distance={26} delay={0} className="h-full">
            <Card3D
              href="/about"
              glowColor="rgba(194, 155, 114, 0.25)"
              className="p-6 rounded-2xl bg-white/80 dark:bg-slate-900/75 backdrop-blur-md border border-slate-200/80 dark:border-slate-800 shadow-sm hover:border-sky-500/60 transition-colors duration-300 group flex flex-col justify-between h-full"
            >
              <div>
                <div
                  style={{ transform: "translateZ(26px)" }}
                  className="w-10 h-10 rounded-xl bg-sky-500/10 border border-sky-500/20 flex items-center justify-center text-sky-600 dark:text-sky-400 mb-4 group-hover:scale-105 transition-transform"
                >
                  <Cpu className="w-5 h-5" />
                </div>
                <h3
                  style={{ transform: "translateZ(20px)" }}
                  className="font-geist text-lg font-semibold text-zinc-900 dark:text-white mb-2"
                >
                  <T k="explore.aboutTitle" fallback="About & Ethos" />
                </h3>
                <p
                  style={{ transform: "translateZ(14px)" }}
                  className="text-xs text-zinc-600 dark:text-[#A8A29E] leading-relaxed font-light"
                >
                  <T k="explore.aboutDesc" fallback="Work philosophy, systems thinking, and multidisciplinary capability pillars." />
                </p>
              </div>
              <div
                style={{ transform: "translateZ(22px)" }}
                className="mt-6 flex items-center gap-1.5 text-xs font-medium text-sky-600 dark:text-sky-400"
              >
                <span>
                  <T k="explore.learnMore" fallback="Learn More" />
                </span>
                <ArrowRight className="w-3 h-3 group-hover:translate-x-1 transition-transform" />
              </div>
            </Card3D>
          </ScrollReveal>

          {/* Card 2: Process & Flow */}
          <ScrollReveal direction="up" distance={26} delay={80} className="h-full">
            <Card3D
              href="/about#process"
              glowColor="rgba(14, 165, 233, 0.25)"
              className="p-6 rounded-2xl bg-white/80 dark:bg-slate-900/75 backdrop-blur-md border border-slate-200/80 dark:border-slate-800 shadow-sm hover:border-sky-500/60 transition-colors duration-300 group flex flex-col justify-between h-full"
            >
              <div>
                <div
                  style={{ transform: "translateZ(26px)" }}
                  className="w-10 h-10 rounded-xl bg-sky-500/10 border border-sky-500/20 flex items-center justify-center text-sky-600 dark:text-sky-400 mb-4 group-hover:scale-105 transition-transform"
                >
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <h3
                  style={{ transform: "translateZ(20px)" }}
                  className="font-geist text-lg font-semibold text-zinc-900 dark:text-white mb-2"
                >
                  <T k="explore.processTitle" fallback="Process & Flow" />
                </h3>
                <p
                  style={{ transform: "translateZ(14px)" }}
                  className="text-xs text-zinc-600 dark:text-[#A8A29E] leading-relaxed font-light"
                >
                  <T k="explore.processDesc" fallback="4-stage execution cycle: discovery & scoping, strategic design, verified delivery, and measurable growth." />
                </p>
              </div>
              <div
                style={{ transform: "translateZ(22px)" }}
                className="mt-6 flex items-center gap-1.5 text-xs font-medium text-sky-600 dark:text-sky-400"
              >
                <span>
                  <T k="explore.viewProcess" fallback="View Process" />
                </span>
                <ArrowRight className="w-3 h-3 group-hover:translate-x-1 transition-transform" />
              </div>
            </Card3D>
          </ScrollReveal>

          {/* Card 3: Case Studies */}
          <ScrollReveal direction="up" distance={26} delay={160} className="h-full">
            <Card3D
              href="/projects"
              glowColor="rgba(16, 185, 129, 0.25)"
              className="p-6 rounded-2xl bg-white/80 dark:bg-slate-900/75 backdrop-blur-md border border-slate-200/80 dark:border-slate-800 shadow-sm hover:border-emerald-500/60 transition-colors duration-300 group flex flex-col justify-between h-full"
            >
              <div>
                <div
                  style={{ transform: "translateZ(26px)" }}
                  className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-600 dark:text-emerald-400 mb-4 group-hover:scale-105 transition-transform"
                >
                  <Layers className="w-5 h-5" />
                </div>
                <h3
                  style={{ transform: "translateZ(20px)" }}
                  className="font-geist text-lg font-semibold text-zinc-900 dark:text-white mb-2"
                >
                  <T k="explore.casesTitle" fallback="Case Studies" />
                </h3>
                <p
                  style={{ transform: "translateZ(14px)" }}
                  className="text-xs text-zinc-600 dark:text-[#A8A29E] leading-relaxed font-light"
                >
                  <T k="explore.casesDesc" fallback="Production web systems, digital marketing campaigns, and creative showcase." />
                </p>
              </div>
              <div
                style={{ transform: "translateZ(22px)" }}
                className="mt-6 flex items-center gap-1.5 text-xs font-medium text-emerald-600 dark:text-emerald-400"
              >
                <span>
                  <T k="explore.viewProjects" fallback="View Projects" />
                </span>
                <ArrowRight className="w-3 h-3 group-hover:translate-x-1 transition-transform" />
              </div>
            </Card3D>
          </ScrollReveal>

          {/* Card 4: Track Record */}
          <ScrollReveal direction="up" distance={26} delay={240} className="h-full">
            <Card3D
              href="/experience"
              glowColor="rgba(245, 158, 11, 0.25)"
              className="p-6 rounded-2xl bg-white/80 dark:bg-slate-900/75 backdrop-blur-md border border-slate-200/80 dark:border-slate-800 shadow-sm hover:border-amber-500/60 transition-colors duration-300 group flex flex-col justify-between h-full"
            >
              <div>
                <div
                  style={{ transform: "translateZ(26px)" }}
                  className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-600 dark:text-amber-400 mb-4 group-hover:scale-105 transition-transform"
                >
                  <BriefcaseBusiness className="w-5 h-5" />
                </div>
                <h3
                  style={{ transform: "translateZ(20px)" }}
                  className="font-geist text-lg font-semibold text-zinc-900 dark:text-white mb-2"
                >
                  <T k="explore.expTitle" fallback="Track Record" />
                </h3>
                <p
                  style={{ transform: "translateZ(14px)" }}
                  className="text-xs text-zinc-600 dark:text-[#A8A29E] leading-relaxed font-light"
                >
                  <T k="explore.expDesc" fallback="Career milestones, professional experience, and key project delivery track record." />
                </p>
              </div>
              <div
                style={{ transform: "translateZ(22px)" }}
                className="mt-6 flex items-center gap-1.5 text-xs font-medium text-amber-600 dark:text-amber-400"
              >
                <span>
                  <T k="explore.viewTimeline" fallback="View Timeline" />
                </span>
                <ArrowRight className="w-3 h-3 group-hover:translate-x-1 transition-transform" />
              </div>
            </Card3D>
          </ScrollReveal>

          {/* Card 5: Certifications & Honors */}
          <ScrollReveal direction="up" distance={26} delay={320} className="h-full">
            <Card3D
              href="/certificates"
              glowColor="rgba(194, 155, 114, 0.3)"
              className="p-6 rounded-2xl bg-white/80 dark:bg-slate-900/75 backdrop-blur-md border border-slate-200/80 dark:border-slate-800 shadow-sm hover:border-sky-500/60 transition-colors duration-300 group flex flex-col justify-between h-full"
            >
              <div>
                <div
                  style={{ transform: "translateZ(26px)" }}
                  className="w-10 h-10 rounded-xl bg-sky-500/15 border border-sky-500/30 flex items-center justify-center text-sky-600 dark:text-sky-400 mb-4 group-hover:scale-105 transition-transform"
                >
                  <Award className="w-5 h-5" />
                </div>
                <h3
                  style={{ transform: "translateZ(20px)" }}
                  className="font-geist text-lg font-semibold text-zinc-900 dark:text-white mb-2"
                >
                  <T k="explore.certTitle" fallback="Certifications & Honors" />
                </h3>
                <p
                  style={{ transform: "translateZ(14px)" }}
                  className="text-xs text-zinc-600 dark:text-[#A8A29E] leading-relaxed font-light"
                >
                  <T k="explore.certDesc" fallback="Official credentials, architectural accreditations, and verified professional competency licenses." />
                </p>
              </div>
              <div
                style={{ transform: "translateZ(22px)" }}
                className="mt-6 flex items-center gap-1.5 text-xs font-medium text-sky-600 dark:text-sky-400"
              >
                <span>
                  <T k="explore.viewCerts" fallback="View Certificates" />
                </span>
                <ArrowRight className="w-3 h-3 group-hover:translate-x-1 transition-transform" />
              </div>
            </Card3D>
          </ScrollReveal>

          {/* Card 6: Activity & Leadership */}
          <ScrollReveal direction="up" distance={26} delay={400} className="h-full">
            <Card3D
              href="/activities"
              glowColor="rgba(168, 85, 247, 0.25)"
              className="p-6 rounded-2xl bg-white/80 dark:bg-slate-900/75 backdrop-blur-md border border-slate-200/80 dark:border-slate-800 shadow-sm hover:border-purple-500/60 transition-colors duration-300 group flex flex-col justify-between h-full"
            >
              <div>
                <div
                  style={{ transform: "translateZ(26px)" }}
                  className="w-10 h-10 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-600 dark:text-purple-400 mb-4 group-hover:scale-105 transition-transform"
                >
                  <Users className="w-5 h-5" />
                </div>
                <h3
                  style={{ transform: "translateZ(20px)" }}
                  className="font-geist text-lg font-semibold text-zinc-900 dark:text-white mb-2"
                >
                  <T k="explore.actTitle" fallback="Activity & Leadership" />
                </h3>
                <p
                  style={{ transform: "translateZ(14px)" }}
                  className="text-xs text-zinc-600 dark:text-[#A8A29E] leading-relaxed font-light"
                >
                  <T k="explore.actDesc" fallback="Governance footprints, technical community initiatives, keynote symposia, and committee leadership." />
                </p>
              </div>
              <div
                style={{ transform: "translateZ(22px)" }}
                className="mt-6 flex items-center gap-1.5 text-xs font-medium text-purple-600 dark:text-purple-400"
              >
                <span>
                  <T k="explore.viewActs" fallback="View Activities" />
                </span>
                <ArrowRight className="w-3 h-3 group-hover:translate-x-1 transition-transform" />
              </div>
            </Card3D>
          </ScrollReveal>
        </div>
      </div>
    </section>
  );
}
