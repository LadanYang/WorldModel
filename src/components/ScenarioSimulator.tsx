import { useEffect, useMemo, useRef, useState } from "react";
import {
  Activity,
  AlertTriangle,
  Beaker,
  Brain,
  ChevronDown,
  ChevronUp,
  ClipboardList,
  GitBranch,
  Loader2,
  Play,
  RotateCcw,
  SearchCheck,
  Settings2,
  Sparkles,
  Stethoscope,
} from "lucide-react";

import { simulateScenario, simulationActionGroups } from "@/data/mockPatients";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { SimulationRiskEvolution } from "@/components/SimulationRiskEvolution";
import { useI18n } from "@/i18n";
import { localizeClinicalText } from "@/lib/localizeClinicalText";
import { cn } from "@/lib/utils";
import type { Patient, SimulationAction, SimulationResult } from "@/types";

type ScenarioSimulatorProps = {
  patient: Patient;
};

type SimulationMode = "auto" | "manual";

const simulationStepKeys = [
  "getPatientData",
  "encodePatientState",
  "enumerateTreatmentPlans",
  "rolloutCandidates",
  "propagateUncertainty",
  "summarizeRisk",
];

const processNodeMeta = [
  { key: "getPatientData", icon: ClipboardList, active: "border-sky-300 bg-sky-50 text-sky-950", dot: "bg-sky-500" },
  { key: "encodePatientState", icon: Brain, active: "border-indigo-300 bg-indigo-50 text-indigo-950", dot: "bg-indigo-500" },
  { key: "enumerateTreatmentPlans", icon: GitBranch, active: "border-violet-300 bg-violet-50 text-violet-950", dot: "bg-violet-500" },
  { key: "rolloutCandidates", icon: Activity, active: "border-emerald-300 bg-emerald-50 text-emerald-950", dot: "bg-emerald-500" },
  { key: "propagateUncertainty", icon: AlertTriangle, active: "border-amber-300 bg-amber-50 text-amber-950", dot: "bg-amber-500" },
  { key: "summarizeRisk", icon: SearchCheck, active: "border-cyan-300 bg-cyan-50 text-cyan-950", dot: "bg-cyan-500" },
];

const groupNameEn: Record<string, string> = {
  "冠心病 / 胸痛": "Coronary / Chest Pain",
  心衰: "Heart Failure",
  房颤: "Atrial Fibrillation",
  "血压 / 代谢": "Blood Pressure / Metabolic",
};

const actionTextEn: Record<string, { label: string; evidence: string }> = {
  "高强度他汀用药复核（阿托伐他汀 / 瑞舒伐他汀）": {
    label: "High-intensity statin review (atorvastatin / rosuvastatin)",
    evidence: "Chronic coronary disease secondary prevention and post-ACS intensive lipid-lowering evidence",
  },
  "依折麦布 / PCSK9 抑制剂适用性核查": {
    label: "Ezetimibe / PCSK9 inhibitor suitability review",
    evidence: "IMPROVE-IT and FOURIER evidence for intensified LDL-C management",
  },
  "抗血小板方案复核（阿司匹林 / P2Y12）": {
    label: "Antiplatelet regimen review (aspirin / P2Y12)",
    evidence: "Coronary thrombosis secondary prevention and post-PCI follow-up consensus",
  },
  "β受体阻滞剂适用性核查（心率 / 血压）": {
    label: "Beta-blocker suitability review (heart rate / blood pressure)",
    evidence: "Post-MI, angina symptom control, and heart-rate management evidence",
  },
  "ACEI / ARB 用药适用性核查（高血压 / 糖尿病）": {
    label: "ACEI / ARB suitability review (hypertension / diabetes)",
    evidence: "Long-term evidence for coronary disease with hypertension, diabetes, or kidney risk",
  },
  "复查 hs-cTnI + ECG": {
    label: "Repeat hs-cTnI + ECG",
    evidence: "Chest-pain stratification with serial biomarkers and ECG",
  },
  "补充冠脉 CTA / 缺血评估信息": {
    label: "Add coronary CTA / ischemia assessment information",
    evidence: "Open clinical pathways for chest-pain and coronary anatomy/function stratification",
  },
  "入院观察与连续监测": {
    label: "Inpatient observation and continuous monitoring",
    evidence: "Continuous observation pathway for high-attention acute symptoms",
  },
  "ARNI / ACEI / ARB 用药适用性核查": {
    label: "ARNI / ACEI / ARB suitability review",
    evidence: "2022 AHA/ACC/HFSA heart-failure guideline framework",
  },
  "循证 β受体阻滞剂适用性核查": {
    label: "Evidence-based beta-blocker suitability review",
    evidence: "HFrEF long-term pharmacotherapy and heart-rate control evidence",
  },
  "MRA 适用性核查（血钾 / 肾功）": {
    label: "MRA suitability review (potassium / renal function)",
    evidence: "Long-term benefit evidence for mineralocorticoid receptor antagonists in heart failure",
  },
  "SGLT2 抑制剂适用性核查（达格列净 / 恩格列净）": {
    label: "SGLT2 inhibitor suitability review (dapagliflozin / empagliflozin)",
    evidence: "DAPA-HF, EMPEROR, and cardio-renal metabolic evidence",
  },
  "袢利尿剂与容量状态复核": {
    label: "Loop diuretic and volume-status review",
    evidence: "Heart-failure congestion control and volume assessment pathway",
  },
  "复查肾功 / 电解质": {
    label: "Repeat renal function / electrolytes",
    evidence: "Safety monitoring pathway during HF medication and diuretic adjustment",
  },
  远程体重监测: {
    label: "Remote weight monitoring",
    evidence: "Weight and symptom tracking in heart-failure follow-up",
  },
  心超复查: {
    label: "Repeat echocardiography",
    evidence: "LVEF, structure, and valve-state review for heart-failure stratification",
  },
  "DOAC / 华法林抗凝方案复核": {
    label: "DOAC / warfarin anticoagulation review",
    evidence: "2023 ACC/AHA/ACCP/HRS AF guideline and DOAC evidence",
  },
  "INR / 肾功监测": {
    label: "INR / renal-function monitoring",
    evidence: "Warfarin TTR and DOAC renal-dose review pathway",
  },
  出血风险评估: {
    label: "Bleeding-risk assessment",
    evidence: "Net anticoagulation benefit should be assessed with bleeding risk",
  },
  "心率控制药物复核（β阻滞剂 / 地尔硫卓）": {
    label: "Rate-control medication review (beta-blocker / diltiazem)",
    evidence: "AF rate-control pathway and symptom-burden management evidence",
  },
  "节律控制 / 消融适用性核查": {
    label: "Rhythm-control / ablation suitability review",
    evidence: "Symptomatic AF rhythm-control and selected-population ablation evidence",
  },
  房颤负荷评估: {
    label: "AF burden assessment",
    evidence: "Ambulatory ECG / wearable monitoring for AF burden and symptom linkage",
  },
  "ARB / ACEI / CCB / 噻嗪类组合复核": {
    label: "ARB / ACEI / CCB / thiazide combination review",
    evidence: "SPRINT, JNC/WHO/Cochrane hypertension pharmacotherapy evidence",
  },
  "动态血压 / 家庭血压监测": {
    label: "Ambulatory / home blood-pressure monitoring",
    evidence: "Out-of-office BP for white-coat, masked, and nocturnal hypertension",
  },
  "SGLT2 / GLP-1RA 心肾代谢风险复核": {
    label: "SGLT2 / GLP-1RA cardio-renal-metabolic risk review",
    evidence: "ADA 2025 cardiovascular risk management and SGLT2/GLP-1RA evidence",
  },
  "体重 / 运动 / 睡眠连续记录": {
    label: "Continuous weight / exercise / sleep recording",
    evidence: "Lifestyle variables as external states in cardiovascular risk models",
  },
};

const allActionDetails = simulationActionGroups.flatMap((group) => group.actions);

function wait(ms: number) {
  return new Promise((resolve) => {
    window.setTimeout(resolve, ms);
  });
}

function evidenceText(evidence: string, language: "zh" | "en") {
  if (language === "zh") return evidence;
  const match = allActionDetails.find((action) => action.evidence === evidence);
  return match ? (actionTextEn[match.label]?.evidence ?? evidence) : evidence;
}

function actionLabel(action: string, language: "zh" | "en") {
  return language === "zh" ? action : (actionTextEn[action]?.label ?? action);
}

function patientProfile(patient: Patient) {
  return [patient.mainProblem, ...patient.diagnoses, ...patient.comorbidities, patient.attentionHint, ...patient.keyReasons].join(" ");
}

function actionMatchesPatient(action: SimulationAction, patient: Patient) {
  const profile = patientProfile(patient);
  return action.match.some((keyword) => profile.includes(keyword));
}

function candidateCount(actionCount: number) {
  if (actionCount <= 0) return 0;
  return 2 ** actionCount - 1;
}

function actionLabels(actions: SimulationAction[]) {
  return actions.map((action) => action.label);
}

function ProcessVisualization({
  currentStep,
  candidateActionCount,
  candidateCombinationCount,
  mode,
}: {
  currentStep: number;
  candidateActionCount: number;
  candidateCombinationCount: number;
  mode: SimulationMode;
}) {
  const { language, t } = useI18n();
  const progress = Math.round(((currentStep + 1) / simulationStepKeys.length) * 100);

  return (
    <Card className="overflow-hidden border-sky-200 bg-slate-950 text-white shadow-[0_22px_60px_rgba(2,6,23,0.22)]">
      <CardContent className="grid min-h-[330px] grid-cols-[280px_1fr] gap-6 p-6">
        <div className="relative flex items-center justify-center overflow-hidden rounded-xl border border-white/10 bg-[radial-gradient(circle_at_center,rgba(56,189,248,0.28),rgba(15,23,42,0.1)_48%,rgba(15,23,42,0.92)_75%)]">
          <div className="absolute h-52 w-52 animate-spin rounded-full border border-dashed border-cyan-300/30" />
          <div className="absolute h-36 w-36 rounded-full border border-sky-300/20" />
          <div className="relative flex h-28 w-28 flex-col items-center justify-center rounded-full border border-cyan-200/40 bg-slate-900/80 shadow-[0_0_42px_rgba(14,165,233,0.28)]">
            <Loader2 className="mb-2 h-8 w-8 animate-spin text-cyan-200" />
            <span className="text-2xl font-semibold">{progress}%</span>
            <span className="mt-1 text-[11px] uppercase tracking-[0.16em] text-cyan-100/80">
              {mode === "auto" ? t("autoModeShort") : t("manualModeShort")}
            </span>
          </div>
        </div>

        <div className="space-y-5">
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 text-sm font-semibold text-cyan-100">
                <Sparkles className="h-4 w-4" />
                {t("simulationProcess")}
              </div>
              <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-300">{t("worldModelProcessHelp")}</p>
            </div>
            <div className="grid grid-cols-2 gap-2 text-right text-xs">
              <div className="rounded-lg border border-white/10 bg-white/5 px-3 py-2">
                <div className="text-slate-400">{t("candidateActions")}</div>
                <div className="mt-1 text-lg font-semibold text-white">{candidateActionCount}</div>
              </div>
              <div className="rounded-lg border border-white/10 bg-white/5 px-3 py-2">
                <div className="text-slate-400">{t("candidateCombinations")}</div>
                <div className="mt-1 text-lg font-semibold text-white">{candidateCombinationCount}</div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            {processNodeMeta.map((node, index) => {
              const Icon = node.icon;
              const active = index <= currentStep;
              const running = index === currentStep;

              return (
                <div
                  key={node.key}
                  className={cn(
                    "min-h-28 rounded-lg border p-3 transition-all",
                    active ? node.active : "border-white/10 bg-white/5 text-slate-400",
                    running && "ring-2 ring-cyan-200/50",
                  )}
                >
                  <div className="mb-3 flex items-center justify-between">
                    <span className={cn("h-2.5 w-2.5 rounded-full", active ? node.dot : "bg-slate-600")} />
                    <Icon className="h-4 w-4" />
                  </div>
                  <div className="text-sm font-semibold leading-5">{t(node.key)}</div>
                  <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-black/10">
                    <div
                      className={cn("h-full rounded-full transition-all", active ? node.dot : "bg-slate-600")}
                      style={{ width: active ? (running ? "72%" : "100%") : "18%" }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="rounded-lg border border-white/10 bg-white/5 p-3 text-xs leading-5 text-slate-300">
            {language === "zh"
              ? "可视化展示的是原型中的推演流程：患者状态被编码为隐状态，候选方案组合进入多步疾病演化 rollout，再并列传播数据缺失、长期窗口漂移与安全边界不确定性。"
              : "This prototype visualizes the rollout path: patient state is encoded into a latent state, candidate plans enter multi-step disease-evolution rollouts, and uncertainty from missing data, horizon drift, and safety boundaries is propagated in parallel."}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export function ScenarioSimulator({ patient }: ScenarioSimulatorProps) {
  const [manualActions, setManualActions] = useState<string[]>([]);
  const [showManual, setShowManual] = useState(false);
  const [result, setResult] = useState<SimulationResult | null>(null);
  const [isRunning, setIsRunning] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [runMode, setRunMode] = useState<SimulationMode>("auto");
  const autoRunKey = useRef<string | null>(null);
  const { language, t } = useI18n();

  const relevantActions = useMemo(() => {
    const matched = allActionDetails.filter((action) => actionMatchesPatient(action, patient));
    return matched.length > 0 ? matched : allActionDetails.slice(0, 4);
  }, [patient]);
  const automaticActions = useMemo(() => relevantActions.slice(0, Math.min(4, relevantActions.length)), [relevantActions]);
  const automaticActionLabels = useMemo(() => actionLabels(automaticActions), [automaticActions]);
  const manualActionDetails = useMemo(
    () => allActionDetails.filter((action) => manualActions.includes(action.label)),
    [manualActions],
  );
  const displayedEvidence = useMemo(() => {
    if (result) return result.evidenceReview;
    const activeActions = runMode === "auto" ? automaticActions : manualActionDetails;
    return Array.from(new Set(activeActions.map((action) => action.evidence))).slice(0, 6);
  }, [automaticActions, manualActionDetails, result, runMode]);
  const totalCandidateCount = candidateCount(relevantActions.length);

  useEffect(() => {
    setManualActions(automaticActionLabels);
    setShowManual(false);
    setResult(null);
    setCurrentStep(0);
    setRunMode("auto");
    autoRunKey.current = null;
  }, [automaticActionLabels, patient.id]);

  useEffect(() => {
    if (autoRunKey.current === patient.id || automaticActionLabels.length === 0) return;
    autoRunKey.current = patient.id;
    void runSimulation("auto", automaticActionLabels);
  }, [automaticActionLabels, patient.id]);

  function toggleAction(action: string, checked: boolean) {
    setManualActions((current) => (checked ? [...current, action] : current.filter((item) => item !== action)));
    setResult(null);
    setRunMode("manual");
  }

  async function runSimulation(mode: SimulationMode, actions: string[]) {
    if (actions.length === 0 || isRunning) return;

    setResult(null);
    setRunMode(mode);
    setIsRunning(true);
    setCurrentStep(0);

    for (let index = 0; index < simulationStepKeys.length; index += 1) {
      setCurrentStep(index);
      await wait(620);
    }

    setResult(simulateScenario(patient, actions));
    setIsRunning(false);
  }

  function reset() {
    setManualActions(automaticActionLabels);
    setResult(null);
    setIsRunning(false);
    setCurrentStep(0);
    setRunMode("auto");
  }

  return (
    <div className="space-y-5">
      <Card className="border-sky-200">
        <CardHeader className="flex-row items-center justify-between gap-4 pb-3">
          <CardTitle className="flex min-w-0 items-center gap-2">
            <Beaker className="h-5 w-5 shrink-0 text-primary" />
            <span className="min-w-0 leading-6">{t("whatIfAnalysis")}</span>
          </CardTitle>
          <Badge variant="secondary" className="shrink-0">{patient.id} · {localizeClinicalText(patient.mainProblem, language)}</Badge>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="grid grid-cols-[1.1fr_0.9fr] gap-4">
            <section className="rounded-xl border border-sky-200 bg-gradient-to-br from-sky-50 via-white to-cyan-50 p-5">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2 text-lg font-semibold text-slate-950">
                    <Sparkles className="h-5 w-5 text-primary" />
                    {t("autoAnalysisTitle")}
                  </div>
                  <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-600">{t("autoAnalysisDesc")}</p>
                </div>
                <Badge variant={runMode === "auto" ? "mid" : "secondary"}>{t("autoMode")}</Badge>
              </div>

              <div className="mt-5 grid grid-cols-3 gap-3">
                <div className="rounded-lg border border-sky-100 bg-white p-3">
                  <div className="text-xs font-semibold text-slate-500">{t("candidateActions")}</div>
                  <div className="mt-2 text-2xl font-semibold text-slate-950">{relevantActions.length}</div>
                </div>
                <div className="rounded-lg border border-violet-100 bg-white p-3">
                  <div className="text-xs font-semibold text-slate-500">{t("candidateCombinations")}</div>
                  <div className="mt-2 text-2xl font-semibold text-slate-950">{totalCandidateCount}</div>
                </div>
                <div className="rounded-lg border border-emerald-100 bg-white p-3">
                  <div className="text-xs font-semibold text-slate-500">{t("autoSelectedForAfter")}</div>
                  <div className="mt-2 text-2xl font-semibold text-slate-950">{automaticActions.length}</div>
                </div>
              </div>
            </section>

            <section className="rounded-xl border border-slate-200 bg-white p-5">
              <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                <ClipboardList className="h-4 w-4 text-primary" />
                {t("currentSimulationScope")}
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                {(runMode === "auto" ? automaticActionLabels : manualActions).slice(0, 5).map((action) => (
                  <Badge key={action} variant="secondary">
                    {actionLabel(action, language)}
                  </Badge>
                ))}
              </div>
              <div className="mt-4 flex flex-wrap items-center gap-2">
                <Button
                  type="button"
                  onClick={() => void runSimulation("auto", automaticActionLabels)}
                  disabled={isRunning || automaticActionLabels.length === 0}
                >
                  {isRunning && runMode === "auto" ? <Loader2 className="h-4 w-4 animate-spin" /> : <Play className="h-4 w-4" />}
                  {result ? t("rerunAutoAnalysis") : t("runAutoAnalysis")}
                </Button>
                <Button type="button" variant="outline" onClick={() => setShowManual((value) => !value)} disabled={isRunning}>
                  <Settings2 className="h-4 w-4" />
                  {showManual ? t("hideManualScenario") : t("manualScenarioSettings")}
                  {showManual ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                </Button>
                <Button type="button" variant="outline" onClick={reset} disabled={isRunning || (!result && runMode === "auto")}>
                  <RotateCcw className="h-4 w-4" />
                  {t("clear")}
                </Button>
              </div>
            </section>
          </div>

          {showManual ? (
            <div className="space-y-4 rounded-xl border border-slate-200 bg-slate-50 p-4">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <div className="text-sm font-semibold text-slate-900">{t("manualScenarioSettings")}</div>
                  <div className="mt-1 text-xs leading-5 text-slate-500">{t("manualScenarioHelp")}</div>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="secondary">
                    {t("selectedActions")} {manualActions.length} {t("simulationItems")}
                  </Badge>
                  <Button
                    type="button"
                    onClick={() => void runSimulation("manual", manualActions)}
                    disabled={isRunning || manualActions.length === 0}
                  >
                    {isRunning && runMode === "manual" ? <Loader2 className="h-4 w-4 animate-spin" /> : <Play className="h-4 w-4" />}
                    {t("runManualSimulation")}
                  </Button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
                {simulationActionGroups.map((group) => {
                  const relevant = group.actions.some((action) => relevantActions.includes(action));

                  return (
                    <section
                      key={group.title}
                      className={cn(
                        "rounded-lg border bg-white p-4",
                        relevant ? "border-sky-200 shadow-clinical" : "border-slate-200",
                      )}
                    >
                      <div className="mb-3 flex items-center justify-between gap-2">
                        <h3 className="text-sm font-semibold text-slate-900">{language === "zh" ? group.title : (groupNameEn[group.title] ?? group.title)}</h3>
                        {relevant ? <Badge variant="mid">{t("relevantCurrent")}</Badge> : null}
                      </div>
                      <div className="space-y-3">
                        {group.actions.map((action) => {
                          const checked = manualActions.includes(action.label);

                          return (
                            <label
                              key={action.label}
                              className={cn(
                                "block cursor-pointer rounded-md border border-slate-200 px-3 py-2 text-sm hover:bg-sky-50",
                                checked && "border-primary bg-sky-50",
                                isRunning && "cursor-not-allowed opacity-70",
                              )}
                            >
                              <div className="flex items-start gap-3">
                                <Checkbox
                                  checked={checked}
                                  disabled={isRunning}
                                  onCheckedChange={(value) => toggleAction(action.label, value === true)}
                                />
                                <span className="font-medium leading-5">{actionLabel(action.label, language)}</span>
                              </div>
                              <div className="mt-2 pl-7 text-xs leading-5 text-slate-500">
                                {language === "zh" ? action.evidence : (actionTextEn[action.label]?.evidence ?? action.evidence)}
                              </div>
                            </label>
                          );
                        })}
                      </div>
                    </section>
                  );
                })}
              </div>
            </div>
          ) : null}
        </CardContent>
      </Card>

      {displayedEvidence.length > 0 ? (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2">
              <SearchCheck className="h-4 w-4 text-primary" />
              {t("evidenceTags")}
            </CardTitle>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-2">
            {displayedEvidence.map((evidence) => (
              <Badge key={evidence} variant="secondary">
                {evidenceText(evidence, language)}
              </Badge>
            ))}
          </CardContent>
        </Card>
      ) : null}

      {isRunning ? (
        <ProcessVisualization
          currentStep={currentStep}
          candidateActionCount={relevantActions.length}
          candidateCombinationCount={totalCandidateCount}
          mode={runMode}
        />
      ) : !result ? (
        <Card>
          <CardContent className="flex min-h-40 items-center justify-center text-sm text-slate-500">
            {automaticActionLabels.length > 0 ? t("autoAnalysisQueued") : t("chooseScenario")}
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-5">
          <SimulationRiskEvolution patient={patient} result={result} />

          <div className="grid grid-cols-3 gap-5">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle>{t("futureDirection")}</CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2">
                  {result.stateDirection.map((item) => (
                    <li key={item} className="rounded-md bg-emerald-50 px-3 py-2 text-sm leading-6 text-emerald-900">
                      {localizeClinicalText(item, language)}
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-3">
                <CardTitle>{t("keyUncertainty")}</CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2">
                  {result.uncertainty.map((item) => (
                    <li key={item} className="rounded-md border border-amber-200 bg-amber-50 px-3 py-2 text-sm leading-6 text-amber-900">
                      {localizeClinicalText(item, language)}
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-3">
                <CardTitle>{t("expertReview")}</CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2">
                  {result.expertReview.map((item) => (
                    <li key={item} className="rounded-md bg-sky-50 px-3 py-2 text-sm leading-6 text-sky-900">
                      {localizeClinicalText(item, language)}
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          </div>

          <div className="flex items-center gap-3 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm font-medium text-amber-900">
            <AlertTriangle className="h-4 w-4 shrink-0" />
            {localizeClinicalText(result.warning, language)}
          </div>
        </div>
      )}
    </div>
  );
}
