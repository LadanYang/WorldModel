import { useMemo, useState } from "react";
import { AlertTriangle, Beaker, ClipboardList, Loader2, Play, RotateCcw, SearchCheck, Stethoscope } from "lucide-react";

import { simulateScenario, simulationActionGroups } from "@/data/mockPatients";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { SimulationRiskEvolution } from "@/components/SimulationRiskEvolution";
import { useI18n } from "@/i18n";
import { localizeClinicalText } from "@/lib/localizeClinicalText";
import { cn } from "@/lib/utils";
import type { Patient, SimulationResult } from "@/types";

type ScenarioSimulatorProps = {
  patient: Patient;
};

const simulationStepKeys = ["getPatientData", "alignTimeline", "mapTreatment", "simulateEvolution", "summarizeRisk"];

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
  "远程体重监测": {
    label: "Remote weight monitoring",
    evidence: "Weight and symptom tracking in heart-failure follow-up",
  },
  "心超复查": {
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
  "出血风险评估": {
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
  "房颤负荷评估": {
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

function wait(ms: number) {
  return new Promise((resolve) => {
    window.setTimeout(resolve, ms);
  });
}

function evidenceText(evidence: string, language: "zh" | "en") {
  if (language === "zh") return evidence;
  const match = simulationActionGroups.flatMap((group) => group.actions).find((action) => action.evidence === evidence);
  return match ? (actionTextEn[match.label]?.evidence ?? evidence) : evidence;
}

export function ScenarioSimulator({ patient }: ScenarioSimulatorProps) {
  const [selectedActions, setSelectedActions] = useState<string[]>([]);
  const [result, setResult] = useState<SimulationResult | null>(null);
  const [isRunning, setIsRunning] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const { language, t } = useI18n();

  const patientText = [patient.mainProblem, ...patient.diagnoses].join(" ");
  const relevantGroupTitles = useMemo(
    () => simulationActionGroups.filter((group) => group.match.some((keyword) => patientText.includes(keyword))).map((group) => group.title),
    [patientText],
  );
  const selectedActionDetails = useMemo(
    () => simulationActionGroups.flatMap((group) => group.actions).filter((action) => selectedActions.includes(action.label)),
    [selectedActions],
  );
  const selectedEvidence = Array.from(new Set(selectedActionDetails.map((action) => action.evidence)));

  function toggleAction(action: string, checked: boolean) {
    setSelectedActions((current) => (checked ? [...current, action] : current.filter((item) => item !== action)));
    setResult(null);
  }

  async function runSimulation() {
    if (selectedActions.length === 0 || isRunning) return;

    setResult(null);
    setIsRunning(true);

    for (let index = 0; index < simulationStepKeys.length; index += 1) {
      setCurrentStep(index);
      await wait(540);
    }

    setResult(simulateScenario(patient, selectedActions));
    setIsRunning(false);
  }

  function reset() {
    setSelectedActions([]);
    setResult(null);
    setIsRunning(false);
    setCurrentStep(0);
  }

  return (
    <div className="space-y-5">
      <Card>
        <CardHeader className="flex-row items-center justify-between pb-3">
          <CardTitle className="flex items-center gap-2">
            <Beaker className="h-5 w-5 text-primary" />
            {t("whatIfAnalysis")}
          </CardTitle>
          <Badge variant="secondary">{patient.id} · {localizeClinicalText(patient.mainProblem, language)}</Badge>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
            {simulationActionGroups.map((group) => {
              const relevant = relevantGroupTitles.includes(group.title);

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
                      const checked = selectedActions.includes(action.label);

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
                            <span className="font-medium leading-5">{language === "zh" ? action.label : (actionTextEn[action.label]?.label ?? action.label)}</span>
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

          <div className="flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50 px-4 py-3">
            <div className="flex items-center gap-2 text-sm text-slate-700">
              <ClipboardList className="h-4 w-4 text-primary" />
              {t("selectedActions")} {selectedActions.length} {t("simulationItems")}
            </div>
            <div className="flex items-center gap-2">
              <Button type="button" variant="outline" onClick={reset} disabled={isRunning || (selectedActions.length === 0 && !result)}>
                <RotateCcw className="h-4 w-4" />
                {t("clear")}
              </Button>
              <Button type="button" onClick={runSimulation} disabled={isRunning || selectedActions.length === 0}>
                {isRunning ? <Loader2 className="h-4 w-4 animate-spin" /> : <Play className="h-4 w-4" />}
                {isRunning ? t("simulating") : t("runSimulation")}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {selectedEvidence.length > 0 ? (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2">
              <SearchCheck className="h-4 w-4 text-primary" />
              {t("evidenceTags")}
            </CardTitle>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-2">
            {selectedEvidence.map((evidence) => (
              <Badge key={evidence} variant="secondary">
                {evidenceText(evidence, language)}
              </Badge>
            ))}
          </CardContent>
        </Card>
      ) : null}

      {isRunning ? (
        <Card className="border-sky-200 bg-sky-50/70">
          <CardContent className="grid min-h-52 grid-cols-[260px_1fr] gap-6 p-6">
            <div className="flex items-center justify-center">
              <div className="flex h-28 w-28 items-center justify-center rounded-full border border-sky-200 bg-white shadow-clinical">
                <Loader2 className="h-12 w-12 animate-spin text-primary" />
              </div>
            </div>
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-sm font-semibold text-sky-900">
                <Stethoscope className="h-4 w-4" />
                {t("simulationProcess")}
              </div>
              {simulationStepKeys.map((stepKey, index) => (
                <div
                  key={stepKey}
                  className={cn(
                    "flex items-center justify-between rounded-md border px-3 py-2 text-sm",
                    index <= currentStep ? "border-sky-200 bg-white text-slate-900" : "border-slate-200 bg-white/60 text-slate-400",
                  )}
                >
                  <span>{t(stepKey)}</span>
                  {index < currentStep ? (
                    <Badge variant="low">{t("completed")}</Badge>
                  ) : index === currentStep ? (
                    <Badge variant="mid">{t("running")}</Badge>
                  ) : (
                    <Badge variant="muted">{t("waiting")}</Badge>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      ) : !result ? (
        <Card>
          <CardContent className="flex min-h-40 items-center justify-center text-sm text-slate-500">
            {t("chooseScenario")}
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
