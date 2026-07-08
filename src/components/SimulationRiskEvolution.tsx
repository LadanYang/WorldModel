import { ChevronDown, LineChart as LineChartIcon, SearchCheck, ShieldCheck } from "lucide-react";
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useI18n } from "@/i18n";
import { localizeClinicalText } from "@/lib/localizeClinicalText";
import type { Patient, RiskWindow, SimulationResult } from "@/types";

type SimulationRiskEvolutionProps = {
  patient: Patient;
  result: SimulationResult;
};

type WindowKey = "risk7d" | "risk30d" | "risk90d";
type PlanKey = "before" | "after" | "best";

type EventProfile = {
  id: string;
  labelZh: string;
  labelEn: string;
  keywords: string[];
  color: string;
  baseline: number;
  phase: number;
};

type RankedEvent = EventProfile & {
  score: number;
  rank: number;
  scale: number;
};

type TooltipState = {
  active?: boolean;
  label?: string;
  payload?: Array<{
    color?: string;
    dataKey?: string;
    name?: string;
    value?: number;
  }>;
};

const TOP_K = 3;
const dayPoints = [0, 3, 7, 14, 21, 30, 45, 60, 75, 90];

const eventProfiles: EventProfile[] = [
  {
    id: "acs",
    labelZh: "ACS / 再发胸痛事件",
    labelEn: "ACS / recurrent chest-pain event",
    keywords: ["冠心病", "胸痛", "ACS", "心绞痛", "PCI", "hs-cTnI"],
    color: "#ef4444",
    baseline: 15,
    phase: 0.2,
  },
  {
    id: "hf",
    labelZh: "心衰急性加重事件",
    labelEn: "acute heart-failure worsening event",
    keywords: ["心衰", "NT-proBNP", "LVEF", "容量", "气促", "体重"],
    color: "#0ea5e9",
    baseline: 14,
    phase: 1.1,
  },
  {
    id: "thromboembolism",
    labelZh: "血栓栓塞事件",
    labelEn: "thromboembolic event",
    keywords: ["房颤", "抗凝", "INR", "TIA", "脑缺血", "血栓"],
    color: "#8b5cf6",
    baseline: 12,
    phase: 1.8,
  },
  {
    id: "renal",
    labelZh: "肾功 / 电解质异常事件",
    labelEn: "renal / electrolyte abnormality event",
    keywords: ["CKD", "肾功能", "肾功", "eGFR", "电解质", "心肾"],
    color: "#f59e0b",
    baseline: 10,
    phase: 2.4,
  },
  {
    id: "bleeding",
    labelZh: "出血相关事件",
    labelEn: "bleeding-related event",
    keywords: ["抗凝", "出血", "阿司匹林", "P2Y12", "房颤", "PCI"],
    color: "#ec4899",
    baseline: 9,
    phase: 0.7,
  },
  {
    id: "bp",
    labelZh: "血压急性波动事件",
    labelEn: "acute blood-pressure volatility event",
    keywords: ["高血压", "血压", "收缩压", "舒张压", "睡眠"],
    color: "#14a085",
    baseline: 8,
    phase: 2.1,
  },
  {
    id: "metabolic",
    labelZh: "代谢心血管事件",
    labelEn: "metabolic cardiovascular event",
    keywords: ["糖尿病", "代谢", "HbA1c", "高脂血症", "甘油三酯", "LDL-C"],
    color: "#2563eb",
    baseline: 8,
    phase: 1.5,
  },
  {
    id: "urgent",
    labelZh: "急诊 / 再入院事件",
    labelEn: "emergency revisit / readmission event",
    keywords: ["急诊", "住院", "再入院", "术后", "COPD", "低氧"],
    color: "#dc2626",
    baseline: 7,
    phase: 2.8,
  },
];

const planStyles: Record<PlanKey, { labelZh: string; labelEn: string; strokeWidth: number; dash?: string; opacity: number }> = {
  before: { labelZh: "模拟前", labelEn: "Before", strokeWidth: 2.2, dash: "2 5", opacity: 0.78 },
  after: { labelZh: "模拟后", labelEn: "After", strokeWidth: 2.6, dash: "8 5", opacity: 0.9 },
  best: { labelZh: "最佳方案", labelEn: "Best plan", strokeWidth: 4, opacity: 1 },
};

const actionLabelEn: Record<string, string> = {
  "高强度他汀用药复核（阿托伐他汀 / 瑞舒伐他汀）": "High-intensity statin review (atorvastatin / rosuvastatin)",
  "依折麦布 / PCSK9 抑制剂适用性核查": "Ezetimibe / PCSK9 inhibitor suitability review",
  "抗血小板方案复核（阿司匹林 / P2Y12）": "Antiplatelet regimen review (aspirin / P2Y12)",
  "β受体阻滞剂适用性核查（心率 / 血压）": "Beta-blocker suitability review (heart rate / blood pressure)",
  "ACEI / ARB 用药适用性核查（高血压 / 糖尿病）": "ACEI / ARB suitability review (hypertension / diabetes)",
  "复查 hs-cTnI + ECG": "Repeat hs-cTnI + ECG",
  "补充冠脉 CTA / 缺血评估信息": "Add coronary CTA / ischemia assessment information",
  "入院观察与连续监测": "Inpatient observation and continuous monitoring",
  "ARNI / ACEI / ARB 用药适用性核查": "ARNI / ACEI / ARB suitability review",
  "循证 β受体阻滞剂适用性核查": "Evidence-based beta-blocker suitability review",
  "MRA 适用性核查（血钾 / 肾功）": "MRA suitability review (potassium / renal function)",
  "SGLT2 抑制剂适用性核查（达格列净 / 恩格列净）": "SGLT2 inhibitor suitability review (dapagliflozin / empagliflozin)",
  "袢利尿剂与容量状态复核": "Loop diuretic and volume-status review",
  "复查肾功 / 电解质": "Repeat renal function / electrolytes",
  远程体重监测: "Remote weight monitoring",
  心超复查: "Repeat echocardiography",
  "DOAC / 华法林抗凝方案复核": "DOAC / warfarin anticoagulation review",
  "INR / 肾功监测": "INR / renal-function monitoring",
  出血风险评估: "Bleeding-risk assessment",
  "心率控制药物复核（β阻滞剂 / 地尔硫卓）": "Rate-control medication review (beta-blocker / diltiazem)",
  "节律控制 / 消融适用性核查": "Rhythm-control / ablation suitability review",
  房颤负荷评估: "AF burden assessment",
  "ARB / ACEI / CCB / 噻嗪类组合复核": "ARB / ACEI / CCB / thiazide combination review",
  "动态血压 / 家庭血压监测": "Ambulatory / home blood-pressure monitoring",
  "SGLT2 / GLP-1RA 心肾代谢风险复核": "SGLT2 / GLP-1RA cardio-renal-metabolic risk review",
  "体重 / 运动 / 睡眠连续记录": "Continuous weight / exercise / sleep recording",
};

const evidenceTextEn: Record<string, string> = {
  "慢性冠脉疾病二级预防与 ACS 后强化降脂研究": "Chronic coronary disease secondary prevention and post-ACS intensive lipid-lowering evidence",
  "IMPROVE-IT 与 FOURIER 等强化 LDL-C 管理研究": "IMPROVE-IT and FOURIER evidence for intensified LDL-C management",
  "冠脉疾病抗栓二级预防与 PCI 后随访共识": "Coronary thrombosis secondary prevention and post-PCI follow-up consensus",
  "心梗后、心绞痛症状控制与心率管理证据": "Post-MI, angina symptom control, and heart-rate management evidence",
  "冠心病合并高血压、糖尿病或肾脏风险的长期管理证据": "Long-term evidence for coronary disease with hypertension, diabetes, or kidney risk",
  "胸痛分层常用心肌标志物动态与心电图联合评估": "Chest-pain stratification with serial biomarkers and ECG",
  "胸痛与冠脉解剖/功能分层公开指南路径": "Open clinical pathways for chest-pain and coronary anatomy/function stratification",
  "高关注急性症状场景下的连续观察与再评估路径": "Continuous observation pathway for high-attention acute symptoms",
  "2022 AHA/ACC/HFSA 心衰指南框架": "2022 AHA/ACC/HFSA heart-failure guideline framework",
  "HFrEF 长期药物治疗证据与心率控制研究": "HFrEF long-term pharmacotherapy and heart-rate control evidence",
  "心衰矿物皮质激素受体拮抗剂长期获益证据": "Long-term benefit evidence for mineralocorticoid receptor antagonists in heart failure",
  "DAPA-HF、EMPEROR 与糖尿病心肾风险研究": "DAPA-HF, EMPEROR, and cardio-renal metabolic evidence",
  "心衰淤血控制与容量评估临床路径": "Heart-failure congestion control and volume assessment pathway",
  "心衰药物调整与利尿期间安全监测路径": "Safety monitoring pathway during HF medication and diuretic adjustment",
  "心衰随访中体重与症状连续监测经验": "Weight and symptom tracking in heart-failure follow-up",
  "LVEF、结构和瓣膜状态用于心衰分层与复核": "LVEF, structure, and valve-state review for heart-failure stratification",
  "2023 ACC/AHA/ACCP/HRS 房颤指南与 DOAC 研究": "2023 ACC/AHA/ACCP/HRS AF guideline and DOAC evidence",
  "华法林 TTR 与 DOAC 肾功能剂量核查路径": "Warfarin TTR and DOAC renal-dose review pathway",
  "抗凝净获益需与出血风险并列评估": "Net anticoagulation benefit should be assessed with bleeding risk",
  "房颤心率控制路径与症状负荷管理研究": "AF rate-control pathway and symptom-burden management evidence",
  "症状性房颤节律控制与部分人群导管消融研究": "Symptomatic AF rhythm-control and selected-population ablation evidence",
  "动态心电/可穿戴监测用于房颤负荷与症状关联判断": "Ambulatory ECG / wearable monitoring for AF burden and symptom linkage",
  "SPRINT、JNC/WHO/Cochrane 高血压药物证据": "SPRINT, JNC/WHO/Cochrane hypertension pharmacotherapy evidence",
  "院外血压用于识别白大衣、隐匿性和夜间高血压": "Out-of-office BP for white-coat, masked, and nocturnal hypertension",
  "ADA 2025 心血管风险管理与 SGLT2/GLP-1RA 研究": "ADA 2025 cardiovascular risk management and SGLT2/GLP-1RA evidence",
  "生活方式变量是心血管风险模型的重要外部状态": "Lifestyle variables as external states in cardiovascular risk models",
};

function localizeSimulationText(text: string, language: "zh" | "en") {
  if (language === "zh") return text;
  return actionLabelEn[text] ?? evidenceTextEn[text] ?? localizeClinicalText(text, language);
}

function parseInterval(interval: string) {
  const values = interval.match(/\d+/g)?.map(Number) ?? [0, 0];
  return { low: values[0] ?? 0, high: values[1] ?? values[0] ?? 0 };
}

function riskWindow(result: SimulationResult, plan: PlanKey, key: WindowKey) {
  return result[plan][key] as RiskWindow;
}

function upperAnchors(result: SimulationResult, plan: PlanKey) {
  return {
    d7: parseInterval(riskWindow(result, plan, "risk7d").interval).high,
    d30: parseInterval(riskWindow(result, plan, "risk30d").interval).high,
    d90: parseInterval(riskWindow(result, plan, "risk90d").interval).high,
  };
}

function profileText(patient: Patient, result: SimulationResult) {
  return [
    patient.mainProblem,
    ...patient.diagnoses,
    ...patient.comorbidities,
    patient.attentionHint,
    ...patient.keyReasons,
    ...patient.uncertainty,
    ...result.selectedActions,
  ].join(" ");
}

function rankEvents(patient: Patient, result: SimulationResult) {
  const text = profileText(patient, result);

  return eventProfiles
    .map((event) => {
      const matchCount = event.keywords.filter((keyword) => text.includes(keyword)).length;
      return {
        ...event,
        score: event.baseline + matchCount * 18 + parseInterval(result.before.risk30d.interval).high * 0.2,
      };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, TOP_K)
    .map((event, index) => ({ ...event, rank: index + 1, scale: 1 - index * 0.14 }));
}

function interpolate(day: number, anchors: ReturnType<typeof upperAnchors>) {
  if (day <= 7) return anchors.d7 * (0.68 + (day / 7) * 0.32);
  if (day <= 30) return anchors.d7 + ((anchors.d30 - anchors.d7) * (day - 7)) / 23;
  return anchors.d30 + ((anchors.d90 - anchors.d30) * (day - 30)) / 60;
}

function wave(day: number, event: RankedEvent, plan: PlanKey) {
  const planAmplitude = plan === "before" ? 2.1 : plan === "after" ? 1.55 : 1.1;
  const shortCycle = Math.sin(day / 4.8 + event.phase) * planAmplitude;
  const mediumCycle = Math.cos(day / 10.5 + event.phase * 0.7) * planAmplitude * 0.48;
  const eventPulse = Math.sin((day - event.rank * 5) / 7.5) * planAmplitude * 0.28;

  return shortCycle + mediumCycle + eventPulse;
}

function stageShape(day: number, event: RankedEvent, plan: PlanKey) {
  const shapeByDay: Record<number, number> = {
    0: 0.72,
    3: 0.92,
    7: 1,
    14: 0.84,
    21: 1.12,
    30: 1,
    45: 0.87,
    60: 1.15,
    75: 0.96,
    90: 1.05,
  };
  const dampen = plan === "before" ? 1 : plan === "after" ? 0.84 : 0.68;
  const eventOffset = Math.sin(event.phase + day / 18) * 0.025;

  return 1 + ((shapeByDay[day] ?? 1) - 1) * dampen + eventOffset;
}

function rawValue(day: number, event: RankedEvent, result: SimulationResult, plan: PlanKey) {
  const base = interpolate(day, upperAnchors(result, plan));
  const eventAdjusted = base * event.scale * stageShape(day, event, plan) + event.baseline * 0.08;
  return Math.max(1, eventAdjusted + wave(day, event, plan));
}

function buildEvolutionData(events: RankedEvent[], result: SimulationResult) {
  return dayPoints.map((day) => {
    const row: Record<string, number | string> = {
      day,
      label: day === 0 ? "D0" : `D${day}`,
    };

    events.forEach((event) => {
      const before = rawValue(day, event, result, "before");
      const after = Math.min(rawValue(day, event, result, "after"), before - 0.5);
      const best = Math.min(rawValue(day, event, result, "best"), after - 0.5);

      row[`${event.id}_before`] = Number(before.toFixed(1));
      row[`${event.id}_after`] = Number(Math.max(0.5, after).toFixed(1));
      row[`${event.id}_best`] = Number(Math.max(0.2, best).toFixed(1));
    });

    return row;
  });
}

function peakInterval(data: Array<Record<string, number | string>>, key: string) {
  const peak = Math.max(...data.map((item) => Number(item[key] ?? 0)));
  const low = Math.max(1, Math.round(peak * 0.62));
  const high = Math.max(low + 2, Math.round(peak));

  return `${low}%–${high}%`;
}

function EvolutionTooltip({ active, payload, label }: TooltipState) {
  if (!active || !payload?.length) return null;

  const sorted = [...payload].sort((a, b) => Number(b.value ?? 0) - Number(a.value ?? 0)).slice(0, 8);

  return (
    <div className="max-w-sm rounded-lg border border-slate-200 bg-white p-3 text-xs shadow-clinical">
      <div className="mb-2 font-semibold text-slate-900">{label}</div>
      <div className="space-y-1.5">
        {sorted.map((entry) => (
          <div key={entry.dataKey} className="flex items-center justify-between gap-5">
            <span className="inline-flex items-center gap-2 text-slate-600">
              <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: entry.color }} />
              {entry.name}
            </span>
            <span className="font-semibold text-slate-950">{Number(entry.value ?? 0).toFixed(1)}%</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function SimulationRiskEvolution({ patient, result }: SimulationRiskEvolutionProps) {
  const { language } = useI18n();
  const events = rankEvents(patient, result);
  const data = buildEvolutionData(events, result);
  const labels = {
    title: language === "zh" ? "事件风险演化推演" : "Event Risk Evolution Simulation",
    subtitle:
      language === "zh"
        ? `仅显示风险排名前 ${TOP_K} 的未来事件；同一事件使用同一颜色，线型区分模拟前、模拟后和最佳方案。图中为风险区间上界的波动轨迹。`
        : `Only the top ${TOP_K} future events by risk are shown. Each event keeps one color; line style separates before, after, and best plan. Curves show fluctuating upper-bound trajectories.`,
    eventRanking: language === "zh" ? "风险排名前 K 事件" : "Top-K Event Risk Ranking",
    bestDetail: language === "zh" ? "最佳方案" : "Best Plan",
    search: language === "zh" ? "世界模型批量模拟来源" : "World Model Batch Simulation Source",
    planItems: language === "zh" ? "方案组成" : "Plan Components",
    evidence: language === "zh" ? "证据标签" : "Evidence Tags",
    uncertainty: language === "zh" ? "不确定性与复核边界" : "Uncertainty and Review Boundaries",
    peakBefore: language === "zh" ? "模拟前峰值区间" : "Before Peak Interval",
    peakAfter: language === "zh" ? "模拟后峰值区间" : "After Peak Interval",
    peakBest: language === "zh" ? "最佳方案峰值区间" : "Best Plan Peak Interval",
    styleLegend: language === "zh" ? "线型说明" : "Line Style",
  };

  return (
    <Card className="border-sky-200 shadow-[0_18px_46px_rgba(14,116,144,0.12)]">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2">
          <LineChartIcon className="h-5 w-5 text-primary" />
          {labels.title}
        </CardTitle>
        <div className="mt-2 max-w-4xl text-sm leading-6 text-slate-500">{labels.subtitle}</div>
      </CardHeader>
      <CardContent className="space-y-5">
        <div className="grid grid-cols-[1fr_240px] gap-4">
          <div className="h-96 rounded-lg border border-slate-200 bg-white p-4">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data} margin={{ top: 12, right: 24, bottom: 4, left: -12 }}>
                <CartesianGrid stroke="#e2e8f0" strokeDasharray="4 4" />
                <XAxis dataKey="label" tick={{ fontSize: 12 }} tickLine={false} axisLine={false} />
                <YAxis
                  tick={{ fontSize: 12 }}
                  tickFormatter={(value) => `${value}%`}
                  tickLine={false}
                  axisLine={false}
                  domain={[0, "dataMax + 8"]}
                />
                <Tooltip content={(props: unknown) => <EvolutionTooltip {...(props as TooltipState)} />} />
                {events.flatMap((event) =>
                  (["before", "after", "best"] as PlanKey[]).map((plan) => {
                    const planStyle = planStyles[plan];
                    const planLabel = language === "zh" ? planStyle.labelZh : planStyle.labelEn;
                    const eventLabel = language === "zh" ? event.labelZh : event.labelEn;

                    return (
                      <Line
                        key={`${event.id}_${plan}`}
                        type="monotone"
                        dataKey={`${event.id}_${plan}`}
                        name={`${eventLabel} · ${planLabel}`}
                        stroke={event.color}
                        strokeWidth={planStyle.strokeWidth}
                        strokeDasharray={planStyle.dash}
                        strokeOpacity={planStyle.opacity}
                        dot={plan === "best" ? { r: 3.5 } : false}
                        activeDot={{ r: 5 }}
                        isAnimationActive={false}
                      />
                    );
                  }),
                )}
              </LineChart>
            </ResponsiveContainer>
          </div>

          <aside className="space-y-3 rounded-lg border border-slate-200 bg-slate-50 p-4">
            <div className="text-sm font-semibold text-slate-900">{labels.eventRanking}</div>
            <div className="space-y-2">
              {events.map((event) => (
                <div key={event.id} className="rounded-md bg-white px-3 py-2 text-sm">
                  <div className="flex items-center gap-2 font-semibold text-slate-900">
                    <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: event.color }} />
                    {event.rank}. {language === "zh" ? event.labelZh : event.labelEn}
                  </div>
                </div>
              ))}
            </div>
            <div className="border-t border-slate-200 pt-3">
              <div className="mb-2 text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">{labels.styleLegend}</div>
              <div className="space-y-2 text-sm text-slate-700">
                <div className="flex items-center gap-2">
                  <span className="h-px w-10 border-t-2 border-dotted border-slate-600" />
                  {language === "zh" ? planStyles.before.labelZh : planStyles.before.labelEn}
                </div>
                <div className="flex items-center gap-2">
                  <span className="h-px w-10 border-t-2 border-dashed border-slate-600" />
                  {language === "zh" ? planStyles.after.labelZh : planStyles.after.labelEn}
                </div>
                <div className="flex items-center gap-2">
                  <span className="h-px w-10 border-t-4 border-solid border-slate-600" />
                  {language === "zh" ? planStyles.best.labelZh : planStyles.best.labelEn}
                </div>
              </div>
            </div>
          </aside>
        </div>

        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>{labels.eventRanking}</TableHead>
              <TableHead>{labels.peakBefore}</TableHead>
              <TableHead>{labels.peakAfter}</TableHead>
              <TableHead>{labels.peakBest}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {events.map((event) => (
              <TableRow key={event.id}>
                <TableCell className="font-semibold">
                  <span className="mr-2 inline-block h-2.5 w-2.5 rounded-full" style={{ backgroundColor: event.color }} />
                  {language === "zh" ? event.labelZh : event.labelEn}
                </TableCell>
                <TableCell>{peakInterval(data, `${event.id}_before`)}</TableCell>
                <TableCell>{peakInterval(data, `${event.id}_after`)}</TableCell>
                <TableCell className="font-semibold text-emerald-700">{peakInterval(data, `${event.id}_best`)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>

        <details open className="rounded-lg border border-emerald-200 bg-emerald-50/60 p-4">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-base font-semibold text-emerald-950">
            <span className="inline-flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-emerald-700" />
              {labels.bestDetail}
            </span>
            <ChevronDown className="h-4 w-4 text-emerald-700" />
          </summary>
          <div className="mt-4 grid grid-cols-[1.05fr_0.95fr] gap-4">
            <section className="rounded-lg bg-white p-4">
              <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-slate-900">
                <SearchCheck className="h-4 w-4 text-primary" />
                {labels.search}
              </div>
              <p className="text-sm leading-6 text-slate-700">{localizeClinicalText(result.best.searchSummary, language)}</p>
              <div className="mt-4 text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">{labels.planItems}</div>
              <div className="mt-3 flex flex-wrap gap-2">
                {result.best.selectedActions.map((action) => (
                  <Badge key={action} variant="low">
                    {localizeSimulationText(action, language)}
                  </Badge>
                ))}
              </div>
            </section>
            <section className="space-y-3">
              <div className="rounded-lg bg-white p-4">
                <div className="mb-2 text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">{labels.evidence}</div>
                <div className="flex flex-wrap gap-2">
                  {result.best.evidenceReview.map((item) => (
                    <Badge key={item} variant="secondary">
                      {localizeSimulationText(item, language)}
                    </Badge>
                  ))}
                </div>
              </div>
              <div className="rounded-lg border border-amber-200 bg-amber-50 p-4">
                <div className="mb-2 text-xs font-semibold uppercase tracking-[0.14em] text-amber-800">{labels.uncertainty}</div>
                <ul className="space-y-2">
                  {result.best.uncertainty.slice(0, 3).map((item) => (
                    <li key={item} className="text-sm leading-6 text-amber-900">
                      {localizeClinicalText(item, language)}
                    </li>
                  ))}
                </ul>
              </div>
            </section>
          </div>
        </details>
      </CardContent>
    </Card>
  );
}
