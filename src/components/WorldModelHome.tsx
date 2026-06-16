import { useState } from "react";
import type { ReactNode } from "react";
import { ArrowRight, BrainCircuit, Building2, ChevronDown, Database, HeartPulse, Workflow } from "lucide-react";

import { Button } from "@/components/ui/button";
import { useI18n } from "@/i18n";

type WorldModelHomeProps = {
  onEnterPlatform: () => void;
};

export function WorldModelHome({ onEnterPlatform }: WorldModelHomeProps) {
  const [showSections, setShowSections] = useState(false);
  const [openSection, setOpenSection] = useState<"principle" | "platform" | "about" | null>(null);
  const { language, t } = useI18n();

  function revealSections() {
    setShowSections(true);
    window.setTimeout(() => {
      document.getElementById("world-model-sections")?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 80);
  }

  return (
    <main className="min-h-screen bg-slate-950 text-white">
      <section
        className="relative flex min-h-[calc(100vh-57px)] items-center overflow-hidden bg-cover bg-center px-10"
        style={{ backgroundImage: "url('/assets/world-model-hero.png')" }}
      >
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_34%_45%,rgba(14,165,233,0.18),transparent_30%),linear-gradient(90deg,rgba(2,6,23,0.92),rgba(2,6,23,0.58),rgba(2,6,23,0.28))]" />
        <div className="absolute left-10 top-8 z-10">
          <img src="/assets/mayin-logo.png" alt="MayIn.ai 每因智能" className="h-12 w-auto brightness-0 invert" />
        </div>

        <div className="relative z-10 mx-auto w-full max-w-[1440px]">
          <div className="max-w-4xl">
            <h1 className="text-8xl font-semibold tracking-normal text-white">{t("worldModel")}</h1>
            <p className="mt-6 max-w-2xl text-xl leading-9 text-slate-200">
              {t("heroCopy")}
            </p>
            <div className="mt-8 flex items-center gap-3">
              <Button type="button" size="lg" onClick={revealSections} className="bg-white text-slate-950 hover:bg-cyan-50">
                {t("expandEntries")}
                <ChevronDown className="h-5 w-5" />
              </Button>
              <Button type="button" size="lg" variant="outline" className="border-white/30 bg-white/10 text-white hover:bg-white/20" onClick={onEnterPlatform}>
                {t("enterPlatform")}
                <ArrowRight className="h-5 w-5" />
              </Button>
            </div>
          </div>
        </div>
      </section>

      {showSections ? (
        <section id="world-model-sections" className="bg-slate-50 px-10 py-12 text-slate-950">
          <div className="mx-auto max-w-[1440px] border-y border-slate-300 py-8">
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
              <FeatureCard
                tone="light"
                icon={<BrainCircuit className="h-9 w-9" />}
                title={t("worldPrinciple")}
                body={t("principleShort")}
                open={openSection === "principle"}
                onToggle={() => setOpenSection(openSection === "principle" ? null : "principle")}
              />
              <FeatureCard
                tone="dark"
                icon={<HeartPulse className="h-9 w-9" />}
                title={t("cardioPlatform")}
                body={t("platformShort")}
                open={openSection === "platform"}
                onToggle={() => setOpenSection(openSection === "platform" ? null : "platform")}
              />
              <FeatureCard
                tone="yellow"
                icon={<Building2 className="h-9 w-9" />}
                title={t("aboutUs")}
                body={t("aboutShort")}
                open={openSection === "about"}
                onToggle={() => setOpenSection(openSection === "about" ? null : "about")}
              />
            </div>

            {openSection ? (
              <div className="mt-8 border-t border-slate-300 pt-8">
                {openSection === "principle" ? <WorldModelDetail language={language} /> : null}
                {openSection === "platform" ? <PlatformDetail onEnterPlatform={onEnterPlatform} /> : null}
                {openSection === "about" ? <AboutDetail /> : null}
              </div>
            ) : null}
          </div>
        </section>
      ) : null}
    </main>
  );
}

function FeatureCard({
  tone,
  icon,
  title,
  body,
  open,
  onToggle,
}: {
  tone: "light" | "dark" | "yellow";
  icon: ReactNode;
  title: string;
  body: string;
  open: boolean;
  onToggle: () => void;
}) {
  const { t } = useI18n();
  const toneClass =
    tone === "dark"
      ? "border-black bg-black text-white"
      : tone === "yellow"
        ? "border-yellow-300 bg-yellow-300 text-slate-950"
        : "border-slate-300 bg-white text-slate-950";
  const buttonClass = tone === "dark" ? "text-white" : "text-slate-950";

  return (
    <article className={`min-h-[310px] border p-8 ${toneClass}`}>
      <div className="mb-8 opacity-80">{icon}</div>
      <h2 className="max-w-[280px] text-4xl font-semibold leading-tight tracking-normal">{title}</h2>
      <p className="mt-6 min-h-24 border-t border-current/20 pt-5 text-sm leading-7 opacity-80">{body}</p>
      <button type="button" className={`mt-8 inline-flex items-center gap-3 text-sm font-semibold ${buttonClass}`} onClick={onToggle}>
        {open ? t("collapse") : t("learnMore")}
        <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-current text-[10px]">
          <ArrowRight className={`h-3.5 w-3.5 ${tone === "dark" ? "text-black" : "text-white"}`} />
        </span>
      </button>
    </article>
  );
}

function WorldModelDetail({ language }: { language: "zh" | "en" }) {
  const { t } = useI18n();
  const steps =
    language === "zh"
      ? [
          ["静态患者画像", "年龄、性别、诊断谱和病情背景，构成每次住院或随访 episode 的稳定上下文。"],
          ["时序事件记忆", "把检验、检查、症状、用药和操作按时间排序，避免把患者看成单个静态病例。"],
          ["动作集合推演", "现实临床常常同时发出多项医嘱或检查，模型需要处理并发动作集合。"],
          ["隐状态更新", "干预后更新潜在生理状态，减少长程模拟中错误逐步累积。"],
        ]
      : [
          ["Static patient profile", "Age, sex, diagnoses, and clinical context form the stable episode background."],
          ["Temporal event memory", "Labs, exams, symptoms, medications, and procedures are ordered over time instead of treated as a static case."],
          ["Action-set simulation", "Clinical practice often issues multiple concurrent actions, so the model reasons over an action set."],
          ["Latent state update", "After interventions, the hidden physiological state is updated to reduce long-horizon error accumulation."],
        ];

  return (
    <div className="grid grid-cols-[1fr_1.05fr] gap-8">
      <div>
        <div className="mb-4 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-sky-700">
          <Database className="h-4 w-4" />
          {t("arxivReference")}
        </div>
        <h3 className="max-w-4xl text-5xl font-semibold leading-tight tracking-normal">
          {language === "zh" ? "从静态问答走向患者状态演化模拟" : "From static QA to patient-state evolution simulation"}
        </h3>
        <p className="mt-6 text-base leading-8 text-slate-700">
          {language === "zh"
            ? "论文 EHRWorld 指出，普通医学 LLM 在单点医学知识任务上表现强，但在连续干预场景中容易丢失隐含生理状态，导致长程模拟误差累积。医疗世界模型需要以真实 EHR 时序轨迹为基础，显式区分被动观察事件和主动干预事件，并在每一步更新患者状态。"
            : "The EHRWorld paper argues that medical LLMs may do well on static knowledge tasks, yet struggle to maintain hidden physiological states under sequential interventions. A medical world model should be grounded in longitudinal EHR trajectories, distinguish passive observations from active interventions, and update patient state step by step."}
        </p>
      </div>
      <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-clinical">
        <div className="mb-5 flex items-center gap-2 text-sm font-semibold text-slate-900">
          <Workflow className="h-4 w-4 text-primary" />
          {language === "zh" ? "展开后的模型结构" : "Expanded Model Structure"}
        </div>
        <div className="grid grid-cols-2 gap-3">
          {steps.map(([title, body]) => (
            <div key={title} className="rounded-md border border-slate-200 bg-slate-50 p-4">
              <div className="text-lg font-semibold text-slate-950">{title}</div>
              <p className="mt-3 text-sm leading-6 text-slate-600">{body}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function PlatformDetail({ onEnterPlatform }: { onEnterPlatform: () => void }) {
  const { t, language } = useI18n();

  return (
    <div className="grid grid-cols-[1fr_320px] gap-8">
      <div>
        <h3 className="text-5xl font-semibold leading-tight tracking-normal">{t("cardioPlatform")}</h3>
        <p className="mt-6 text-base leading-8 text-slate-700">
          {language === "zh"
            ? "平台把心内科患者队列、快速查房、时间轴、关键指标趋势、未来风险区间和 What-if 方案模拟组合为一个医生端工作台。所有治疗相关内容均以待模拟方案、复核信息和不确定性来源表达。"
            : "The platform combines cardiology cohorts, quick rounds, timelines, key trends, future risk intervals, and what-if simulation into a clinician-facing workbench. Treatment-related content is framed as scenario simulation, review context, and uncertainty sources."}
        </p>
      </div>
      <div className="rounded-lg bg-emerald-50 p-5">
        <div className="text-lg font-semibold text-emerald-950">
          {language === "zh" ? "进入医生端原型" : "Open clinician prototype"}
        </div>
        <p className="mt-3 text-sm leading-6 text-emerald-900">
          {language === "zh" ? "查看 12 名患者、风险排序、病程时间轴和方案模拟。" : "View 12 patients, risk ranking, timelines, and scenario simulation."}
        </p>
        <Button type="button" className="mt-5 h-auto whitespace-normal text-left leading-5" onClick={onEnterPlatform}>
          {t("openCardioPlatform")}
          <ArrowRight className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}

function AboutDetail() {
  const { t } = useI18n();

  return (
    <div className="grid grid-cols-[320px_1fr] gap-8">
      <div className="h-24 overflow-hidden rounded-lg bg-white shadow-clinical">
        <img src="/assets/mayin-logo-main.svg" alt="MayIn.ai 每因智能" className="h-full w-full object-cover" />
      </div>
      <div>
        <h3 className="text-5xl font-semibold leading-tight tracking-normal">{t("aboutMayinTitle")}</h3>
        <p className="mt-6 text-base leading-9 text-slate-700">{t("aboutMayinBody")}</p>
      </div>
    </div>
  );
}
