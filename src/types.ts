export type RiskLevel = "低" | "中" | "中高" | "高" | "高风险趋势";
export type Confidence = "高" | "中" | "低";
export type Trend = "上升" | "稳定" | "下降";

export type RiskWindow = {
  level: RiskLevel;
  interval: string;
  confidence: Confidence;
  trend: Trend;
};

export type PatientEvent = {
  date: string;
  type: "Inquiry" | "Intervention" | "Outcome";
  name: string;
  summary: string;
  abnormal?: boolean;
};

export type TrendPoint = {
  date: string;
  value: number;
};

export type PatientTrend = {
  label: string;
  unit: string;
  points: TrendPoint[];
};

export type Patient = {
  id: string;
  age: number;
  sex: "男" | "女";
  mainProblem: string;
  diagnoses: string[];
  comorbidities: string[];
  attentionLevel: "低" | "中" | "中高" | "高";
  dataCompleteness: number;
  risk7d: RiskWindow;
  risk30d: RiskWindow;
  risk90d: RiskWindow;
  attentionHint: string;
  uncertainty: string[];
  keyReasons: string[];
  timeline: PatientEvent[];
  trends: PatientTrend[];
  currentSummary: string;
  reviewItems: string[];
};

export type SimulationResult = {
  before: {
    risk7d: RiskWindow;
    risk30d: RiskWindow;
    risk90d: RiskWindow;
  };
  after: {
    risk7d: RiskWindow;
    risk30d: RiskWindow;
    risk90d: RiskWindow;
  };
  best: {
    risk7d: RiskWindow;
    risk30d: RiskWindow;
    risk90d: RiskWindow;
    selectedActions: string[];
    evidenceReview: string[];
    uncertainty: string[];
    searchSummary: string;
  };
  selectedActions: string[];
  stateDirection: string[];
  uncertainty: string[];
  evidenceReview: string[];
  expertReview: string[];
  warning: string;
};

export type SimulationAction = {
  label: string;
  group: "冠心病 / 胸痛" | "心衰" | "房颤" | "血压 / 代谢" | "检查与监测";
  match: string[];
  evidence: string;
  mechanism: string;
  uncertainty: string;
  effect: {
    risk7d: [number, number];
    risk30d: [number, number];
    risk90d: [number, number];
  };
};

export type SimulationActionGroup = {
  title: string;
  match: string[];
  actions: SimulationAction[];
};

export type DetailMode = "quick" | "deep" | "simulate";
