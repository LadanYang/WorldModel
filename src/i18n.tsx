import { createContext, useContext } from "react";

export type Language = "zh" | "en";

type I18nContextValue = {
  language: Language;
  setLanguage: (language: Language) => void;
  t: (key: string) => string;
};

export const translations: Record<string, { zh: string; en: string }> = {
  safetyNotice: {
    zh: "本系统为临床辅助分析原型，展示内容为模拟数据，不构成自动诊疗建议，最终判断由医生完成。",
    en: "This clinical decision-support prototype uses simulated data only. It does not constitute automated diagnosis or treatment advice; final judgment remains with clinicians.",
  },
  languageToggle: { zh: "English", en: "中文" },
  worldModel: { zh: "世界模型", en: "World Model" },
  heroCopy: {
    zh: "将患者病程、检查、干预和结局统一到可推演的状态空间中，帮助医生理解疾病演化方向与关键不确定性。",
    en: "Unify clinical history, tests, interventions, and outcomes into a simulatable patient-state space for understanding disease evolution and key uncertainty.",
  },
  expandEntries: { zh: "展开产品入口", en: "Explore" },
  enterPlatform: { zh: "进入心内科平台", en: "Enter Cardiology Platform" },
  learnMore: { zh: "展开", en: "Learn More" },
  collapse: { zh: "收起", en: "Collapse" },
  worldPrinciple: { zh: "世界模型原理", en: "World Model Principles" },
  cardioPlatform: {
    zh: "基于世界模型的心内科患者管理平台",
    en: "Cardiology Patient Management Platform Based on World Models",
  },
  aboutUs: { zh: "关于我们", en: "About Us" },
  principleShort: {
    zh: "把患者状态、时间事件、临床动作和未来结局连接成可连续推演的模型。",
    en: "Connect patient states, temporal events, clinical actions, and future outcomes into a continuously simulatable model.",
  },
  platformShort: {
    zh: "面向医生端工作台，覆盖患者队列、快速查房、病程时间轴和 What-if 方案模拟。",
    en: "A clinician-facing workbench for patient cohorts, quick rounds, timelines, trends, and what-if simulation.",
  },
  aboutShort: {
    zh: "疾病演化世界模型平台公司，服务医院、药企、保险机构及患者群体。",
    en: "A disease-evolution world model platform serving hospitals, pharma, insurers, and patient populations.",
  },
  openCardioPlatform: { zh: "打开心内科患者管理平台", en: "Open Cardiology Platform" },
  arxivReference: {
    zh: "参考：EHRWorld, arXiv:2602.03569",
    en: "Reference: EHRWorld, arXiv:2602.03569",
  },
  aboutMayinTitle: { zh: "关于每因智能（MayIn.ai）：", en: "About MayIn / MayIn.ai:" },
  aboutMayinBody: {
    zh: "每因智能致力于成为全球领先的疾病演化世界模型平台公司。公司以疾病演化世界模型为核心技术底座，依托时序医疗数据、知识增强推理与动态决策智能体等AI技术，面向医院、药企、保险机构及患者群体，提供疾病风险预测、专病管理以及保险风控等全链条服务，推动医疗体系从“疾病诊断”走向“风险预测与闭环管理”。",
    en: "MayIn aims to become a leading disease-evolution world model platform company. With disease-evolution world models as its core technical foundation, the company uses temporal medical data, knowledge-augmented reasoning, and dynamic decision agents to serve hospitals, pharmaceutical companies, insurers, and patient populations. It provides disease risk prediction, specialty disease management, and insurance risk-control services, helping healthcare move from disease diagnosis toward risk prediction and closed-loop management.",
  },
  patientQueueWorkbench: { zh: "心内科患者世界模型工作台", en: "Cardiology Patient World Model Workbench" },
  queueSubtitle: { zh: "患者队列风险排序、快速查房与病程推演入口", en: "Cohort risk ranking, quick rounds, and patient trajectory simulation" },
  sourceDataTime: { zh: "原型数据时间", en: "Prototype Data Time" },
  highAttentionToday: { zh: "今日高关注患者", en: "High-Attention Patients Today" },
  risingRisk: { zh: "风险上升患者", en: "Rising-Risk Patients" },
  insufficientData: { zh: "数据不足患者", en: "Insufficient-Data Patients" },
  pendingReview: { zh: "待医生复核患者", en: "Pending Clinician Review" },
  cohortFilter: { zh: "队列筛选", en: "Cohort Filters" },
  all: { zh: "全部", en: "All" },
  coronaryDisease: { zh: "冠心病", en: "Coronary Disease" },
  heartFailure: { zh: "心衰", en: "Heart Failure" },
  atrialFibrillation: { zh: "房颤", en: "Atrial Fibrillation" },
  chestPain: { zh: "胸痛", en: "Chest Pain" },
  dataInsufficient: { zh: "数据不足", en: "Data Insufficient" },
  patientQueue: { zh: "患者队列", en: "Patient Cohort" },
  showing: { zh: "当前显示", en: "Showing" },
  patientId: { zh: "患者 ID", en: "Patient ID" },
  ageSex: { zh: "年龄/性别", en: "Age/Sex" },
  mainCardioProblem: { zh: "心内科主要问题", en: "Primary Cardiology Problem" },
  attentionLevel: { zh: "当前关注等级", en: "Attention Level" },
  risk30dInterval: { zh: "30天风险区间", en: "30-Day Risk Interval" },
  confidence: { zh: "置信度", en: "Confidence" },
  trend: { zh: "趋势", en: "Trend" },
  attentionHint: { zh: "关注提示", en: "Attention Signal" },
  mainUncertainty: { zh: "主要不确定性", en: "Main Uncertainty" },
  action: { zh: "操作", en: "Action" },
  viewDetails: { zh: "查看详情", en: "View Details" },
  completeness: { zh: "完整度", en: "Completeness" },
  ageUnit: { zh: "岁", en: "y" },
  male: { zh: "男", en: "Male" },
  female: { zh: "女", en: "Female" },
  approx: { zh: "约", en: "Approx." },
  quickRound: { zh: "快速查房", en: "Quick Rounds" },
  deepAnalysis: { zh: "深度分析", en: "Deep Analysis" },
  scenarioSimulation: { zh: "方案模拟", en: "Scenario Simulation" },
  riskUncertaintyTogether: { zh: "风险区间与不确定性并列展示", en: "Risk intervals are shown with uncertainty" },
  quickRoundCard: { zh: "快速查房卡", en: "Quick Round Card" },
  majorDiagnosis: { zh: "主要诊断", en: "Primary Diagnoses" },
  comorbidities: { zh: "合并症", en: "Comorbidities" },
  dataCompleteness: { zh: "数据完整度", en: "Data Completeness" },
  risk7d: { zh: "7天风险", en: "7-Day Risk" },
  risk30d: { zh: "30天风险", en: "30-Day Risk" },
  risk90d: { zh: "90天风险", en: "90-Day Risk" },
  longTermUncertainty: { zh: "长期预测不确定性较高，仅供趋势参考", en: "Long-horizon prediction has higher uncertainty; trend reference only" },
  keyReasons: { zh: "主要关注原因", en: "Key Attention Drivers" },
  modelUncertainty: { zh: "模型不确定性", en: "Model Uncertainty" },
  viewTimeline: { zh: "查看时间轴", en: "View Timeline" },
  enterSimulation: { zh: "进入方案模拟", en: "Open Simulation" },
  clinicianReviewed: { zh: "医生已复核", en: "Clinician Reviewed" },
  reviewed: { zh: "已复核", en: "Reviewed" },
  diseaseTimeline: { zh: "病程时间轴", en: "Clinical Timeline" },
  abnormalTag: { zh: "异常标签", en: "Abnormal" },
  currentStateSummary: { zh: "当前状态摘要", en: "Current State Summary" },
  risingEvidence: { zh: "风险上升证据", en: "Evidence of Rising Risk" },
  missingKeyData: { zh: "缺失关键数据", en: "Missing Key Data" },
  completenessHelp: { zh: "完整度用于提醒资料覆盖情况，不代表诊疗结论。", en: "Completeness reflects data coverage, not a clinical conclusion." },
  noInterventionPrediction: { zh: "不干预情况下的预测", en: "Prediction Without Additional Intervention" },
  explanationCard: { zh: "医生解释卡", en: "Clinician Explanation Card" },
  reviewableInfo: { zh: "医生可复核信息", en: "Clinician Review Items" },
  currentPageMock: {
    zh: "当前页面展示模拟数据，所有预测均以区间与置信度呈现，并保留医生复核信息。",
    en: "This page uses simulated data. All predictions are shown as intervals with confidence and clinician-review context.",
  },
  whatIfAnalysis: { zh: "方案模拟 / What-if Analysis", en: "Scenario Simulation / What-if Analysis" },
  relevantCurrent: { zh: "当前相关", en: "Relevant" },
  selectedActions: { zh: "已选择", en: "Selected" },
  simulationItems: { zh: "项待模拟方案", en: "scenario items" },
  clear: { zh: "清空", en: "Clear" },
  runSimulation: { zh: "运行模拟", en: "Run Simulation" },
  runAutoAnalysis: { zh: "运行自动推演", en: "Run Auto Analysis" },
  rerunAutoAnalysis: { zh: "重新运行自动推演", en: "Rerun Auto Analysis" },
  runManualSimulation: { zh: "运行手动模拟", en: "Run Manual Simulation" },
  simulating: { zh: "模拟中", en: "Simulating" },
  evidenceTags: { zh: "本轮医学依据标签", en: "Evidence Tags for This Run" },
  simulationProcess: { zh: "世界模型推演过程", en: "World Model Simulation Process" },
  worldModelProcessHelp: {
    zh: "系统默认遍历当前患者相关的候选用药、检查、监测和治疗路径，在世界模型中进行多步 rollout，并同步传播不确定性。",
    en: "By default, the system traverses patient-relevant medication, testing, monitoring, and treatment-path candidates, runs multi-step world-model rollouts, and propagates uncertainty in parallel.",
  },
  autoAnalysisTitle: { zh: "自动批量方案推演", en: "Automatic Batch Plan Simulation" },
  autoAnalysisDesc: {
    zh: "进入方案模拟后，世界模型会自动识别与当前患者相关的候选方案，遍历可能组合，并输出模拟前、模拟后与最佳方案的事件风险演化。",
    en: "When this view opens, the world model identifies patient-relevant candidate plans, traverses possible combinations, and outputs event-risk evolution for before, after, and best-plan states.",
  },
  autoMode: { zh: "自动模式", en: "Auto Mode" },
  autoModeShort: { zh: "自动", en: "Auto" },
  manualModeShort: { zh: "手动", en: "Manual" },
  candidateActions: { zh: "候选方案", en: "Candidate Plans" },
  candidateCombinations: { zh: "候选组合", en: "Candidate Sets" },
  autoSelectedForAfter: { zh: "模拟后纳入", en: "After Plan Items" },
  currentSimulationScope: { zh: "当前推演范围", en: "Current Simulation Scope" },
  manualScenarioSettings: { zh: "手动选择方案", en: "Manual Plan Selection" },
  hideManualScenario: { zh: "隐藏手动方案", en: "Hide Manual Plans" },
  manualScenarioHelp: {
    zh: "默认不需要手动选择。展开后可作为 what-if 对照，选择某一组待模拟方案并重新运行。",
    en: "Manual selection is optional. Expand this section to create a what-if comparison by choosing a specific plan set and running it again.",
  },
  autoAnalysisQueued: { zh: "自动推演准备中，即将展示世界模型计算过程", en: "Automatic analysis is queued; the world-model calculation flow will appear shortly." },
  encodePatientState: { zh: "编码患者隐状态与病程记忆", en: "Encode latent patient state and trajectory memory" },
  enumerateTreatmentPlans: { zh: "遍历候选用药 / 检查 / 治疗组合", en: "Enumerate candidate medication / testing / treatment sets" },
  rolloutCandidates: { zh: "多事件疾病演化 rollout", en: "Roll out multi-event disease evolution" },
  propagateUncertainty: { zh: "传播缺失数据与长期漂移不确定性", en: "Propagate missing-data and horizon-drift uncertainty" },
  chooseScenario: { zh: "请选择待模拟方案", en: "Please select scenario items" },
  beforeSimulation: { zh: "模拟前", en: "Before Simulation" },
  afterSimulation: { zh: "模拟后", en: "After Simulation" },
  comparisonTitle: { zh: "模拟前 vs 模拟后", en: "Before vs After Simulation" },
  timeWindow: { zh: "时间窗口", en: "Time Window" },
  beforeRisk: { zh: "模拟前风险区间", en: "Before Risk Interval" },
  afterRisk: { zh: "模拟后风险区间", en: "After Risk Interval" },
  stateDirection: { zh: "状态变化方向", en: "State Direction" },
  uncertainty: { zh: "不确定性", en: "Uncertainty" },
  trendReferenceOnly: { zh: "仅供趋势参考", en: "Trend reference only" },
  futureDirection: { zh: "未来状态方向", en: "Future State Direction" },
  keyUncertainty: { zh: "关键不确定性", en: "Key Uncertainty" },
  expertReview: { zh: "主任专家复核摘要", en: "Chief Cardiologist Review Summary" },
  completed: { zh: "完成", en: "Done" },
  running: { zh: "进行中", en: "Running" },
  waiting: { zh: "等待", en: "Waiting" },
  getPatientData: { zh: "获取患者病程数据", en: "Retrieve patient trajectory data" },
  alignTimeline: { zh: "对齐检验 / 检查 / 症状时间轴", en: "Align labs / exams / symptom timeline" },
  mapTreatment: { zh: "映射待模拟用药与治疗约束", en: "Map medication and treatment constraints" },
  simulateEvolution: { zh: "模拟疾病演化与不确定性传播", en: "Simulate disease evolution and uncertainty propagation" },
  summarizeRisk: { zh: "汇总风险区间与医生复核信息", en: "Summarize risk intervals and clinician review context" },
};

export const I18nContext = createContext<I18nContextValue>({
  language: "zh",
  setLanguage: () => undefined,
  t: (key) => translations[key]?.zh ?? key,
});

export function useI18n() {
  return useContext(I18nContext);
}

export function translateRiskLevel(value: string, language: Language) {
  if (language === "zh") return value;
  const map: Record<string, string> = {
    低: "Low",
    中: "Moderate",
    中高: "Moderate-High",
    高: "High",
    高风险趋势: "High-Risk Trend",
  };
  return map[value] ?? value;
}

export function translateConfidence(value: string, language: Language) {
  if (language === "zh") return value;
  const map: Record<string, string> = { 高: "High", 中: "Medium", 低: "Low" };
  return map[value] ?? value;
}

export function translateTrend(value: string, language: Language) {
  if (language === "zh") return value;
  const map: Record<string, string> = { 上升: "Rising", 稳定: "Stable", 下降: "Falling" };
  return map[value] ?? value;
}
