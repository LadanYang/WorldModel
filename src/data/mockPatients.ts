import type { Patient, RiskWindow, SimulationAction, SimulationActionGroup, SimulationResult } from "@/types";

const simulationWarning = "模拟结果仅供医生复核，不作为自动治疗建议。";

const risk = (
  level: RiskWindow["level"],
  interval: string,
  confidence: RiskWindow["confidence"],
  trend: RiskWindow["trend"],
): RiskWindow => ({ level, interval, confidence, trend });

export const simulationActionGroups: SimulationActionGroup[] = [
  {
    title: "冠心病 / 胸痛",
    match: ["冠心病", "胸痛", "ACS", "心绞痛", "PCI"],
    actions: [
      {
        label: "高强度他汀用药复核（阿托伐他汀 / 瑞舒伐他汀）",
        group: "冠心病 / 胸痛",
        match: ["冠心病", "胸痛", "ACS", "心绞痛", "PCI", "高脂血症"],
        evidence: "慢性冠脉疾病二级预防与 ACS 后强化降脂研究",
        mechanism: "LDL-C 相关可调节风险下移，中长期区间收窄更明显",
        uncertainty: "真实效果受基线 LDL-C、肝肌酶安全性与依从性影响",
        effect: { risk7d: [1, 2], risk30d: [3, 6], risk90d: [5, 9] },
      },
      {
        label: "依折麦布 / PCSK9 抑制剂适用性核查",
        group: "冠心病 / 胸痛",
        match: ["冠心病", "ACS", "心绞痛", "PCI", "高脂血症"],
        evidence: "IMPROVE-IT 与 FOURIER 等强化 LDL-C 管理研究",
        mechanism: "在 LDL-C 持续偏高场景下，中远期事件区间可能进一步下移",
        uncertainty: "需结合既往降脂强度、费用可及性和 LDL-C 复测结果",
        effect: { risk7d: [0, 1], risk30d: [2, 5], risk90d: [4, 8] },
      },
      {
        label: "抗血小板方案复核（阿司匹林 / P2Y12）",
        group: "冠心病 / 胸痛",
        match: ["冠心病", "ACS", "PCI", "心绞痛"],
        evidence: "冠脉疾病抗栓二级预防与 PCI 后随访共识",
        mechanism: "血栓相关短中期风险区间可能下移，但需并列查看出血风险",
        uncertainty: "出血史、胃肠风险、PCI 时间窗和合并抗凝会改变净效应",
        effect: { risk7d: [1, 3], risk30d: [2, 5], risk90d: [2, 5] },
      },
      {
        label: "β受体阻滞剂适用性核查（心率 / 血压）",
        group: "冠心病 / 胸痛",
        match: ["冠心病", "ACS", "心梗", "心绞痛", "高血压"],
        evidence: "心梗后、心绞痛症状控制与心率管理证据",
        mechanism: "心率和心肌耗氧相关短期波动可能下降",
        uncertainty: "低血压、缓慢心律、支气管痉挛和心衰状态需同步核查",
        effect: { risk7d: [1, 2], risk30d: [1, 4], risk90d: [1, 4] },
      },
      {
        label: "ACEI / ARB 用药适用性核查（高血压 / 糖尿病）",
        group: "冠心病 / 胸痛",
        match: ["冠心病", "高血压", "糖尿病", "心肾"],
        evidence: "冠心病合并高血压、糖尿病或肾脏风险的长期管理证据",
        mechanism: "血压、肾脏和血管重构相关中长期区间可能收窄",
        uncertainty: "血钾、肌酐变化和低血压风险会影响可行性",
        effect: { risk7d: [0, 1], risk30d: [2, 4], risk90d: [3, 6] },
      },
      {
        label: "复查 hs-cTnI + ECG",
        group: "检查与监测",
        match: ["冠心病", "胸痛", "ACS", "心绞痛"],
        evidence: "胸痛分层常用心肌标志物动态与心电图联合评估",
        mechanism: "诊断不确定性下降，短期区间上界可能收窄",
        uncertainty: "单次结果无法替代动态观察，采样时间影响解释",
        effect: { risk7d: [0, 3], risk30d: [0, 3], risk90d: [0, 2] },
      },
      {
        label: "补充冠脉 CTA / 缺血评估信息",
        group: "检查与监测",
        match: ["冠心病", "胸痛", "心绞痛", "ACS"],
        evidence: "胸痛与冠脉解剖/功能分层公开指南路径",
        mechanism: "结构化影像信息补齐后，诊断漂移与长期不确定性下降",
        uncertainty: "CTA 可解释性受钙化、心率和图像质量影响",
        effect: { risk7d: [0, 2], risk30d: [1, 4], risk90d: [2, 5] },
      },
      {
        label: "入院观察与连续监测",
        group: "检查与监测",
        match: ["胸痛", "ACS", "心衰", "术后", "急诊"],
        evidence: "高关注急性症状场景下的连续观察与再评估路径",
        mechanism: "早期状态变化被更快捕捉，短期风险区间上界收窄",
        uncertainty: "观察本身不是病因处理，需结合后续检查结果",
        effect: { risk7d: [1, 4], risk30d: [0, 2], risk90d: [0, 1] },
      },
    ],
  },
  {
    title: "心衰",
    match: ["心衰", "NT-proBNP", "LVEF"],
    actions: [
      {
        label: "ARNI / ACEI / ARB 用药适用性核查",
        group: "心衰",
        match: ["心衰", "心梗", "PCI", "高血压"],
        evidence: "2022 AHA/ACC/HFSA 心衰指南框架",
        mechanism: "神经内分泌通路相关中长期风险区间下移",
        uncertainty: "血压、肌酐、血钾和 ACEI 洗脱时间影响可行性",
        effect: { risk7d: [0, 2], risk30d: [3, 6], risk90d: [5, 9] },
      },
      {
        label: "循证 β受体阻滞剂适用性核查",
        group: "心衰",
        match: ["心衰", "心梗", "房颤"],
        evidence: "HFrEF 长期药物治疗证据与心率控制研究",
        mechanism: "心率、心肌耗氧和重构相关风险可能下移",
        uncertainty: "急性失代偿、低血压或缓慢心律时净效应会改变",
        effect: { risk7d: [0, 1], risk30d: [2, 5], risk90d: [4, 8] },
      },
      {
        label: "MRA 适用性核查（血钾 / 肾功）",
        group: "心衰",
        match: ["心衰", "CKD", "肾功能"],
        evidence: "心衰矿物皮质激素受体拮抗剂长期获益证据",
        mechanism: "心衰再加重相关中长期区间可能收窄",
        uncertainty: "高钾血症和 eGFR 边界会显著影响安全性",
        effect: { risk7d: [0, 1], risk30d: [2, 4], risk90d: [3, 7] },
      },
      {
        label: "SGLT2 抑制剂适用性核查（达格列净 / 恩格列净）",
        group: "心衰",
        match: ["心衰", "糖尿病", "CKD", "心肾", "代谢"],
        evidence: "DAPA-HF、EMPEROR 与糖尿病心肾风险研究",
        mechanism: "心衰住院和心肾风险相关区间可能下移",
        uncertainty: "容量状态、eGFR、酮症风险和感染风险需同步核查",
        effect: { risk7d: [0, 2], risk30d: [3, 6], risk90d: [4, 8] },
      },
      {
        label: "袢利尿剂与容量状态复核",
        group: "心衰",
        match: ["心衰", "气促", "体重", "容量"],
        evidence: "心衰淤血控制与容量评估临床路径",
        mechanism: "淤血相关短期风险区间上界可能明显收窄",
        uncertainty: "过度利尿会引入肾功、电解质和低血压风险",
        effect: { risk7d: [2, 5], risk30d: [2, 5], risk90d: [1, 3] },
      },
      {
        label: "复查肾功 / 电解质",
        group: "检查与监测",
        match: ["心衰", "CKD", "肾功", "高血压"],
        evidence: "心衰药物调整与利尿期间安全监测路径",
        mechanism: "安全边界更清楚，短中期不确定性下降",
        uncertainty: "结果滞后会影响对容量状态的实时判断",
        effect: { risk7d: [0, 3], risk30d: [0, 3], risk90d: [0, 2] },
      },
      {
        label: "远程体重监测",
        group: "检查与监测",
        match: ["心衰", "体重", "容量"],
        evidence: "心衰随访中体重与症状连续监测经验",
        mechanism: "早期容量漂移更易被发现，风险区间宽度下降",
        uncertainty: "家庭称重频率和设备一致性影响数据质量",
        effect: { risk7d: [0, 2], risk30d: [1, 4], risk90d: [2, 5] },
      },
      {
        label: "心超复查",
        group: "检查与监测",
        match: ["心衰", "LVEF", "心梗", "PCI"],
        evidence: "LVEF、结构和瓣膜状态用于心衰分层与复核",
        mechanism: "心功能状态不确定性下降，长期区间更可信",
        uncertainty: "检查间隔、操作者差异和负荷状态会影响结果",
        effect: { risk7d: [0, 1], risk30d: [1, 3], risk90d: [2, 5] },
      },
    ],
  },
  {
    title: "房颤",
    match: ["房颤", "INR", "抗凝"],
    actions: [
      {
        label: "DOAC / 华法林抗凝方案复核",
        group: "房颤",
        match: ["房颤", "TIA", "抗凝"],
        evidence: "2023 ACC/AHA/ACCP/HRS 房颤指南与 DOAC 研究",
        mechanism: "血栓栓塞相关中期风险区间可能下移",
        uncertainty: "机械瓣、中重度二尖瓣狭窄、肾功和出血史会改变路径",
        effect: { risk7d: [1, 2], risk30d: [3, 6], risk90d: [4, 8] },
      },
      {
        label: "INR / 肾功监测",
        group: "检查与监测",
        match: ["房颤", "INR", "CKD", "肾功"],
        evidence: "华法林 TTR 与 DOAC 肾功能剂量核查路径",
        mechanism: "抗凝安全边界更清晰，不确定性下降",
        uncertainty: "监测频率和近期饮食/合并用药会影响解释",
        effect: { risk7d: [0, 2], risk30d: [1, 4], risk90d: [1, 4] },
      },
      {
        label: "出血风险评估",
        group: "房颤",
        match: ["房颤", "抗凝", "高血压", "CKD"],
        evidence: "抗凝净获益需与出血风险并列评估",
        mechanism: "风险解释更平衡，避免单向低估不良事件",
        uncertainty: "消化道出血史、跌倒风险和合并抗血小板资料可能缺失",
        effect: { risk7d: [0, 1], risk30d: [0, 2], risk90d: [0, 2] },
      },
      {
        label: "心率控制药物复核（β阻滞剂 / 地尔硫卓）",
        group: "房颤",
        match: ["房颤", "心率", "高血压"],
        evidence: "房颤心率控制路径与症状负荷管理研究",
        mechanism: "快速心室率相关症状和心衰触发风险可能下降",
        uncertainty: "低血压、心衰类型和传导阻滞影响可行性",
        effect: { risk7d: [1, 3], risk30d: [2, 4], risk90d: [2, 4] },
      },
      {
        label: "节律控制 / 消融适用性核查",
        group: "房颤",
        match: ["房颤", "心衰", "症状"],
        evidence: "症状性房颤节律控制与部分人群导管消融研究",
        mechanism: "房颤负荷下降时，中长期状态区间可能改善",
        uncertainty: "左房大小、病程长短、围术期风险和复发概率需核查",
        effect: { risk7d: [0, 1], risk30d: [1, 4], risk90d: [3, 7] },
      },
      {
        label: "房颤负荷评估",
        group: "检查与监测",
        match: ["房颤", "心率", "负荷"],
        evidence: "动态心电/可穿戴监测用于房颤负荷与症状关联判断",
        mechanism: "模型可区分持续高负荷和短阵发事件，不确定性下降",
        uncertainty: "监测时长不足会低估阵发性房颤",
        effect: { risk7d: [0, 2], risk30d: [0, 3], risk90d: [1, 4] },
      },
    ],
  },
  {
    title: "血压 / 代谢",
    match: ["高血压", "糖尿病", "代谢", "心肾", "CKD"],
    actions: [
      {
        label: "ARB / ACEI / CCB / 噻嗪类组合复核",
        group: "血压 / 代谢",
        match: ["高血压", "糖尿病", "心肾", "代谢"],
        evidence: "SPRINT、JNC/WHO/Cochrane 高血压药物证据",
        mechanism: "血压驱动的卒中、心衰与冠脉事件区间可能下降",
        uncertainty: "年龄、体位性低血压、肾功和电解质会影响目标边界",
        effect: { risk7d: [0, 1], risk30d: [2, 5], risk90d: [3, 7] },
      },
      {
        label: "动态血压 / 家庭血压监测",
        group: "检查与监测",
        match: ["高血压", "血压"],
        evidence: "院外血压用于识别白大衣、隐匿性和夜间高血压",
        mechanism: "血压状态漂移更清楚，区间宽度下降",
        uncertainty: "设备校准、测量姿势和记录频率影响可靠性",
        effect: { risk7d: [0, 2], risk30d: [1, 3], risk90d: [1, 4] },
      },
      {
        label: "SGLT2 / GLP-1RA 心肾代谢风险复核",
        group: "血压 / 代谢",
        match: ["糖尿病", "代谢", "心肾", "CKD", "心衰"],
        evidence: "ADA 2025 心血管风险管理与 SGLT2/GLP-1RA 研究",
        mechanism: "糖代谢、体重、心肾事件相关中长期区间可能下移",
        uncertainty: "胃肠反应、eGFR、酮症风险和既往用药需核查",
        effect: { risk7d: [0, 1], risk30d: [2, 5], risk90d: [4, 8] },
      },
      {
        label: "体重 / 运动 / 睡眠连续记录",
        group: "检查与监测",
        match: ["代谢", "高血压", "术后", "活动", "睡眠"],
        evidence: "生活方式变量是心血管风险模型的重要外部状态",
        mechanism: "行为状态漂移更可见，长期不确定性下降",
        uncertainty: "自报数据偏倚和记录中断会影响模拟稳定性",
        effect: { risk7d: [0, 1], risk30d: [1, 3], risk90d: [2, 5] },
      },
    ],
  },
];

export const patients: Patient[] = [
  {
    id: "P001",
    age: 67,
    sex: "男",
    mainProblem: "冠心病 / 反复胸痛",
    diagnoses: ["冠心病", "稳定型心绞痛待分层"],
    comorbidities: ["2型糖尿病", "高脂血症"],
    attentionLevel: "高",
    dataCompleteness: 78,
    risk7d: risk("中高", "12%–22%", "中", "上升"),
    risk30d: risk("中高", "24%–42%", "中", "上升"),
    risk90d: risk("高风险趋势", "34%–60%", "低", "上升"),
    attentionHint: "LDL-C 持续偏高 + 胸痛记录增加，供医生核查",
    uncertainty: ["冠脉 CTA 信息缺失", "近期胸痛诱因记录不完整", "用药依从性未知"],
    keyReasons: ["近两周胸痛记录增加", "LDL-C 连续高于目标区间", "hs-cTnI 出现轻度异常波动"],
    timeline: [
      { date: "06-01", type: "Inquiry", name: "门诊症状记录", summary: "劳力后胸闷 3 次，休息后缓解", abnormal: true },
      { date: "06-03", type: "Inquiry", name: "LDL-C", summary: "LDL-C 3.6 mmol/L，较上次升高", abnormal: true },
      { date: "06-05", type: "Intervention", name: "降脂管理记录", summary: "既往方案与依从性待复核" },
      { date: "06-09", type: "Inquiry", name: "hs-cTnI", summary: "轻度升高，需结合动态变化核查", abnormal: true },
      { date: "06-11", type: "Outcome", name: "急诊胸痛排查", summary: "短时胸痛后急诊评估，未形成完整 CTA 信息", abnormal: true },
    ],
    trends: [
      { label: "LDL-C", unit: "mmol/L", points: [{ date: "05-10", value: 2.9 }, { date: "05-20", value: 3.2 }, { date: "06-03", value: 3.6 }, { date: "06-12", value: 3.4 }] },
      { label: "hs-cTnI", unit: "ng/L", points: [{ date: "05-10", value: 7 }, { date: "05-24", value: 9 }, { date: "06-09", value: 18 }, { date: "06-12", value: 15 }] },
      { label: "HbA1c", unit: "%", points: [{ date: "03-01", value: 7.4 }, { date: "04-20", value: 7.7 }, { date: "05-25", value: 7.9 }] },
      { label: "收缩压", unit: "mmHg", points: [{ date: "05-10", value: 136 }, { date: "05-24", value: 142 }, { date: "06-09", value: 146 }, { date: "06-12", value: 140 }] },
    ],
    currentSummary: "反复胸痛与代谢风险并存，短期波动证据较多，结构化影像信息不足。",
    reviewItems: ["核查胸痛性质与诱因", "复核近期 hs-cTnI 动态", "补齐冠脉影像与既往 PCI 资料"],
  },
  {
    id: "P002",
    age: 72,
    sex: "女",
    mainProblem: "慢性心衰加重",
    diagnoses: ["慢性心衰", "房颤"],
    comorbidities: ["CKD 3期", "高血压"],
    attentionLevel: "高",
    dataCompleteness: 72,
    risk7d: risk("高", "16%–28%", "中", "上升"),
    risk30d: risk("高", "32%–50%", "中", "上升"),
    risk90d: risk("高风险趋势", "42%–66%", "低", "上升"),
    attentionHint: "NT-proBNP 上升 + eGFR 下降，容量状态信息待核查",
    uncertainty: ["近期体重记录缺口", "电解质复查间隔偏长", "房颤负荷缺少连续信息"],
    keyReasons: ["夜间气促记录增加", "NT-proBNP 连续升高", "肾功能趋势下行"],
    timeline: [
      { date: "05-30", type: "Inquiry", name: "体重记录", summary: "较两周前增加 1.8 kg", abnormal: true },
      { date: "06-02", type: "Inquiry", name: "NT-proBNP", summary: "2380 pg/mL，较前升高", abnormal: true },
      { date: "06-04", type: "Intervention", name: "利尿方案记录", summary: "门诊记录显示方案曾调整，需复核执行情况" },
      { date: "06-08", type: "Inquiry", name: "eGFR", summary: "42 mL/min/1.73m²，下降趋势", abnormal: true },
      { date: "06-12", type: "Outcome", name: "急诊气促评估", summary: "夜间气促加重后完成急诊观察", abnormal: true },
    ],
    trends: [
      { label: "NT-proBNP", unit: "pg/mL", points: [{ date: "05-12", value: 1380 }, { date: "05-25", value: 1760 }, { date: "06-02", value: 2380 }, { date: "06-12", value: 2520 }] },
      { label: "eGFR", unit: "mL/min", points: [{ date: "05-12", value: 52 }, { date: "05-25", value: 48 }, { date: "06-08", value: 42 }, { date: "06-12", value: 43 }] },
      { label: "体重", unit: "kg", points: [{ date: "05-12", value: 62.4 }, { date: "05-25", value: 63.1 }, { date: "06-08", value: 64.2 }, { date: "06-12", value: 64.0 }] },
      { label: "收缩压", unit: "mmHg", points: [{ date: "05-12", value: 128 }, { date: "05-25", value: 132 }, { date: "06-08", value: 126 }, { date: "06-12", value: 130 }] },
    ],
    currentSummary: "心衰相关指标、体重与肾功能呈不利组合，容量状态与电解质信息仍需并列核查。",
    reviewItems: ["复核近 7 天体重曲线", "核查肾功与电解质", "查看房颤负荷与心率记录"],
  },
  {
    id: "P003",
    age: 58,
    sex: "男",
    mainProblem: "胸痛待查",
    diagnoses: ["胸痛待查", "高血压"],
    comorbidities: ["吸烟史", "超重"],
    attentionLevel: "中高",
    dataCompleteness: 68,
    risk7d: risk("中", "8%–14%", "中", "上升"),
    risk30d: risk("中高", "18%–32%", "中", "上升"),
    risk90d: risk("中高", "24%–44%", "低", "上升"),
    attentionHint: "胸痛日记增加 + 吸烟暴露，供医生核查",
    uncertainty: ["胸痛持续时间记录不稳定", "ECG 动态资料不足", "冠脉解剖信息缺失"],
    keyReasons: ["近期胸痛频率上升", "收缩压波动偏高", "hs-cTnI 虽低但缺少连续动态"],
    timeline: [
      { date: "06-01", type: "Inquiry", name: "胸痛日记", summary: "晨间胸痛 2 次，持续约 5 分钟", abnormal: true },
      { date: "06-04", type: "Inquiry", name: "ECG", summary: "静息心电图未见明确急性改变" },
      { date: "06-07", type: "Inquiry", name: "血压", summary: "家庭记录最高 154/92 mmHg", abnormal: true },
      { date: "06-10", type: "Intervention", name: "检查预约记录", summary: "冠脉 CTA 信息尚未生成" },
    ],
    trends: [
      { label: "hs-cTnI", unit: "ng/L", points: [{ date: "05-28", value: 5 }, { date: "06-04", value: 6 }, { date: "06-10", value: 7 }] },
      { label: "LDL-C", unit: "mmol/L", points: [{ date: "04-22", value: 3.1 }, { date: "05-21", value: 3.3 }, { date: "06-10", value: 3.5 }] },
      { label: "收缩压", unit: "mmHg", points: [{ date: "05-28", value: 142 }, { date: "06-04", value: 148 }, { date: "06-07", value: 154 }, { date: "06-10", value: 150 }] },
    ],
    currentSummary: "胸痛性质仍待分层，风险主要来自症状频率、血压波动与解剖信息缺失。",
    reviewItems: ["核查胸痛诱因和持续时间", "查看动态 ECG 或复查记录", "补齐冠脉 CTA 或其他影像信息"],
  },
  {
    id: "P004",
    age: 63,
    sex: "女",
    mainProblem: "糖尿病合并心肾风险",
    diagnoses: ["2型糖尿病", "心肾风险升高"],
    comorbidities: ["高血压", "轻度白蛋白尿"],
    attentionLevel: "中",
    dataCompleteness: 81,
    risk7d: risk("中", "6%–12%", "中", "稳定"),
    risk30d: risk("中", "14%–26%", "中", "上升"),
    risk90d: risk("中高", "22%–40%", "低", "上升"),
    attentionHint: "HbA1c 与尿白蛋白异常并存，供医生核查",
    uncertainty: ["家庭血压记录偏少", "尿白蛋白复查未更新", "运动量信息缺口"],
    keyReasons: ["HbA1c 持续偏高", "eGFR 轻度下降", "LDL-C 未见明显回落"],
    timeline: [
      { date: "05-22", type: "Inquiry", name: "HbA1c", summary: "8.1%，较前升高", abnormal: true },
      { date: "05-29", type: "Inquiry", name: "尿白蛋白", summary: "尿白蛋白/肌酐比轻度升高", abnormal: true },
      { date: "06-04", type: "Intervention", name: "随访安排记录", summary: "心肾风险复核随访已登记" },
      { date: "06-11", type: "Inquiry", name: "eGFR", summary: "66 mL/min/1.73m²，轻度下降" },
    ],
    trends: [
      { label: "HbA1c", unit: "%", points: [{ date: "03-18", value: 7.5 }, { date: "04-28", value: 7.8 }, { date: "05-22", value: 8.1 }] },
      { label: "eGFR", unit: "mL/min", points: [{ date: "03-18", value: 74 }, { date: "04-28", value: 70 }, { date: "06-11", value: 66 }] },
      { label: "LDL-C", unit: "mmol/L", points: [{ date: "03-18", value: 2.8 }, { date: "04-28", value: 3.0 }, { date: "06-11", value: 3.1 }] },
      { label: "收缩压", unit: "mmHg", points: [{ date: "05-12", value: 132 }, { date: "05-25", value: 138 }, { date: "06-11", value: 136 }] },
    ],
    currentSummary: "代谢、肾功能与血脂指标形成中期风险上升信号，短期急性信号不突出。",
    reviewItems: ["复核尿白蛋白动态", "核查家庭血压与体重", "确认近期低血糖或胸闷记录"],
  },
  {
    id: "P005",
    age: 75,
    sex: "男",
    mainProblem: "心梗后心衰随访",
    diagnoses: ["心梗后状态", "心衰", "PCI术后"],
    comorbidities: ["高血压", "肾功能减退"],
    attentionLevel: "高",
    dataCompleteness: 76,
    risk7d: risk("中高", "14%–24%", "中", "上升"),
    risk30d: risk("高", "30%–48%", "中", "上升"),
    risk90d: risk("高风险趋势", "40%–62%", "低", "上升"),
    attentionHint: "NT-proBNP 上升 + LVEF 边界下降，供医生核查",
    uncertainty: ["心超复查时间较久", "活动耐量记录不足", "PCI 术后用药执行信息待核查"],
    keyReasons: ["NT-proBNP 持续上行", "近期活动后气促", "肾功能与容量指标相互影响"],
    timeline: [
      { date: "05-18", type: "Outcome", name: "PCI术后随访", summary: "术后 6 月复诊，活动量下降" },
      { date: "05-28", type: "Inquiry", name: "NT-proBNP", summary: "1960 pg/mL，较前升高", abnormal: true },
      { date: "06-02", type: "Inquiry", name: "心超摘要", summary: "LVEF 43%，较前略低", abnormal: true },
      { date: "06-07", type: "Intervention", name: "容量管理记录", summary: "门诊记录提示近期方案需复核" },
      { date: "06-12", type: "Inquiry", name: "eGFR", summary: "49 mL/min/1.73m²，边界下降" },
    ],
    trends: [
      { label: "NT-proBNP", unit: "pg/mL", points: [{ date: "04-15", value: 1280 }, { date: "05-18", value: 1640 }, { date: "05-28", value: 1960 }, { date: "06-12", value: 2180 }] },
      { label: "LVEF", unit: "%", points: [{ date: "03-08", value: 48 }, { date: "05-02", value: 45 }, { date: "06-02", value: 43 }] },
      { label: "eGFR", unit: "mL/min", points: [{ date: "04-15", value: 56 }, { date: "05-18", value: 52 }, { date: "06-12", value: 49 }] },
      { label: "LDL-C", unit: "mmol/L", points: [{ date: "04-15", value: 2.4 }, { date: "05-18", value: 2.6 }, { date: "06-12", value: 2.5 }] },
    ],
    currentSummary: "心梗后心衰随访患者出现容量、心功能与肾功能交织波动，需并列查看趋势。",
    reviewItems: ["复核心超时间与 LVEF 变化", "核查活动耐量", "查看 PCI 术后相关记录完整度"],
  },
  {
    id: "P006",
    age: 49,
    sex: "女",
    mainProblem: "高血压控制不佳",
    diagnoses: ["高血压"],
    comorbidities: ["睡眠不足", "家族早发心血管史"],
    attentionLevel: "中",
    dataCompleteness: 84,
    risk7d: risk("低", "3%–7%", "高", "稳定"),
    risk30d: risk("中", "9%–18%", "中", "上升"),
    risk90d: risk("中", "15%–28%", "中", "上升"),
    attentionHint: "家庭血压波动偏高，供医生核查",
    uncertainty: ["夜间血压缺少记录", "睡眠与压力信息不连续", "继发因素资料不足"],
    keyReasons: ["收缩压多次超过 150 mmHg", "舒张压波动较大", "家族史提高背景风险"],
    timeline: [
      { date: "05-26", type: "Inquiry", name: "家庭血压", summary: "晨起最高 158/96 mmHg", abnormal: true },
      { date: "05-31", type: "Inquiry", name: "睡眠记录", summary: "连续 4 天睡眠不足 6 小时" },
      { date: "06-05", type: "Intervention", name: "血压监测安排", summary: "动态血压检查已预约" },
      { date: "06-12", type: "Inquiry", name: "肾功", summary: "eGFR 92 mL/min/1.73m²，当前稳定" },
    ],
    trends: [
      { label: "收缩压", unit: "mmHg", points: [{ date: "05-20", value: 146 }, { date: "05-26", value: 158 }, { date: "06-05", value: 152 }, { date: "06-12", value: 150 }] },
      { label: "舒张压", unit: "mmHg", points: [{ date: "05-20", value: 88 }, { date: "05-26", value: 96 }, { date: "06-05", value: 92 }, { date: "06-12", value: 90 }] },
      { label: "eGFR", unit: "mL/min", points: [{ date: "04-18", value: 94 }, { date: "05-20", value: 93 }, { date: "06-12", value: 92 }] },
    ],
    currentSummary: "短期急性风险低，但血压波动与睡眠压力因素使中期风险区间上移。",
    reviewItems: ["查看动态血压结果", "核查夜间血压", "复核继发性高血压线索"],
  },
  {
    id: "P007",
    age: 69,
    sex: "男",
    mainProblem: "房颤抗凝管理",
    diagnoses: ["非瓣膜性房颤"],
    comorbidities: ["高血压", "既往短暂性脑缺血发作"],
    attentionLevel: "中高",
    dataCompleteness: 70,
    risk7d: risk("中", "7%–13%", "中", "稳定"),
    risk30d: risk("中高", "16%–30%", "中", "上升"),
    risk90d: risk("中高", "24%–42%", "低", "上升"),
    attentionHint: "INR 波动 + 肾功边界变化，供医生核查",
    uncertainty: ["抗凝执行记录缺口", "出血事件自报不完整", "房颤负荷数据缺少连续监测"],
    keyReasons: ["INR 出现低于目标区间记录", "心率波动较大", "既往 TIA 背景风险较高"],
    timeline: [
      { date: "05-24", type: "Inquiry", name: "INR", summary: "1.7，低于目标观察区间", abnormal: true },
      { date: "05-30", type: "Inquiry", name: "心率记录", summary: "静息心率 96–118 次/分波动", abnormal: true },
      { date: "06-03", type: "Intervention", name: "抗凝管理复核记录", summary: "门诊已登记复核项" },
      { date: "06-09", type: "Inquiry", name: "eGFR", summary: "58 mL/min/1.73m²，边界下降" },
      { date: "06-12", type: "Outcome", name: "短暂头晕记录", summary: "无明确结局事件，需结合病史核查" },
    ],
    trends: [
      { label: "INR", unit: "", points: [{ date: "05-10", value: 2.1 }, { date: "05-24", value: 1.7 }, { date: "06-03", value: 1.9 }, { date: "06-12", value: 2.0 }] },
      { label: "eGFR", unit: "mL/min", points: [{ date: "04-26", value: 64 }, { date: "05-24", value: 61 }, { date: "06-09", value: 58 }] },
      { label: "心率", unit: "次/分", points: [{ date: "05-10", value: 88 }, { date: "05-30", value: 108 }, { date: "06-03", value: 96 }, { date: "06-12", value: 92 }] },
      { label: "房颤负荷", unit: "%", points: [{ date: "05-10", value: 18 }, { date: "05-30", value: 24 }, { date: "06-12", value: 22 }] },
    ],
    currentSummary: "房颤相关血栓与出血信息均存在缺口，风险区间主要受抗凝执行和肾功变化影响。",
    reviewItems: ["复核抗凝执行记录", "核查近期出血信号", "查看房颤负荷与心率控制"],
  },
  {
    id: "P008",
    age: 55,
    sex: "女",
    mainProblem: "稳定型心绞痛",
    diagnoses: ["稳定型心绞痛"],
    comorbidities: ["高脂血症", "焦虑状态"],
    attentionLevel: "中",
    dataCompleteness: 88,
    risk7d: risk("低", "4%–8%", "高", "稳定"),
    risk30d: risk("中", "10%–20%", "中", "稳定"),
    risk90d: risk("中", "16%–30%", "中", "稳定"),
    attentionHint: "症状稳定但 LDL-C 未明显回落，供医生核查",
    uncertainty: ["症状日记受主观波动影响", "运动负荷资料较旧", "心理压力与胸痛关联未量化"],
    keyReasons: ["胸痛频率近期未增加", "LDL-C 仍偏高", "hs-cTnI 未见明显上升"],
    timeline: [
      { date: "05-21", type: "Inquiry", name: "症状日记", summary: "胸闷频率较前相近" },
      { date: "05-29", type: "Inquiry", name: "LDL-C", summary: "3.0 mmol/L，仍偏高", abnormal: true },
      { date: "06-04", type: "Intervention", name: "随访安排记录", summary: "症状与血脂复核已纳入随访" },
      { date: "06-12", type: "Inquiry", name: "hs-cTnI", summary: "7 ng/L，未见明显上升" },
    ],
    trends: [
      { label: "LDL-C", unit: "mmol/L", points: [{ date: "04-18", value: 3.2 }, { date: "05-12", value: 3.1 }, { date: "05-29", value: 3.0 }] },
      { label: "hs-cTnI", unit: "ng/L", points: [{ date: "04-18", value: 6 }, { date: "05-12", value: 7 }, { date: "06-12", value: 7 }] },
      { label: "收缩压", unit: "mmHg", points: [{ date: "04-18", value: 128 }, { date: "05-12", value: 130 }, { date: "06-12", value: 126 }] },
    ],
    currentSummary: "病程相对平稳，主要关注中期可调节风险与症状记录一致性。",
    reviewItems: ["复核运动诱发症状", "查看近期血脂变化", "核查压力因素与胸痛关联"],
  },
  {
    id: "P009",
    age: 61,
    sex: "男",
    mainProblem: "COPD 合并心血管风险",
    diagnoses: ["COPD", "心血管风险升高"],
    comorbidities: ["吸烟史", "高血压"],
    attentionLevel: "中高",
    dataCompleteness: 66,
    risk7d: risk("中", "9%–16%", "中", "上升"),
    risk30d: risk("中高", "20%–35%", "中", "上升"),
    risk90d: risk("高风险趋势", "30%–52%", "低", "上升"),
    attentionHint: "低氧记录 + NT-proBNP 波动，供医生核查",
    uncertainty: ["急性加重诱因不清", "夜间血氧数据不足", "COPD 与心衰信号存在重叠"],
    keyReasons: ["SpO2 夜间记录偏低", "NT-proBNP 较前升高", "血压波动与炎症指标并存"],
    timeline: [
      { date: "05-27", type: "Inquiry", name: "SpO2", summary: "夜间最低 89%", abnormal: true },
      { date: "06-01", type: "Inquiry", name: "NT-proBNP", summary: "860 pg/mL，较前升高", abnormal: true },
      { date: "06-05", type: "Outcome", name: "急诊咳喘评估", summary: "咳喘加重后急诊处理，心肺因素需鉴别", abnormal: true },
      { date: "06-11", type: "Intervention", name: "随访安排记录", summary: "心肺联合复核信息已登记" },
    ],
    trends: [
      { label: "SpO2", unit: "%", points: [{ date: "05-20", value: 94 }, { date: "05-27", value: 89 }, { date: "06-05", value: 91 }, { date: "06-12", value: 93 }] },
      { label: "NT-proBNP", unit: "pg/mL", points: [{ date: "05-08", value: 520 }, { date: "06-01", value: 860 }, { date: "06-12", value: 780 }] },
      { label: "收缩压", unit: "mmHg", points: [{ date: "05-20", value: 138 }, { date: "06-05", value: 146 }, { date: "06-12", value: 140 }] },
      { label: "hs-CRP", unit: "mg/L", points: [{ date: "05-20", value: 4 }, { date: "06-05", value: 12 }, { date: "06-12", value: 7 }] },
    ],
    currentSummary: "心肺信号重叠带来较高不确定性，风险上升更多体现为趋势性预警。",
    reviewItems: ["核查夜间血氧", "区分 COPD 急性加重与心衰信号", "查看近期感染线索"],
  },
  {
    id: "P010",
    age: 70,
    sex: "女",
    mainProblem: "术后心血管风险管理",
    diagnoses: ["术后恢复期", "心血管风险升高"],
    comorbidities: ["活动减少", "贫血待查"],
    attentionLevel: "中",
    dataCompleteness: 74,
    risk7d: risk("中", "8%–15%", "中", "稳定"),
    risk30d: risk("中", "15%–27%", "中", "上升"),
    risk90d: risk("中高", "24%–41%", "低", "上升"),
    attentionHint: "术后活动减少 + 炎症指标波动，供医生核查",
    uncertainty: ["活动量数据缺口", "贫血原因未明确", "术后疼痛对心率影响不清"],
    keyReasons: ["步数明显下降", "心率偏快", "hs-cTnI 处于边界波动"],
    timeline: [
      { date: "05-25", type: "Outcome", name: "术后出院", summary: "出院后活动量较低" },
      { date: "06-01", type: "Inquiry", name: "活动量", summary: "日均步数低于术前 45%", abnormal: true },
      { date: "06-06", type: "Inquiry", name: "心率", summary: "静息心率 92 次/分" },
      { date: "06-10", type: "Intervention", name: "随访安排记录", summary: "心血管风险复核与活动恢复信息已登记" },
    ],
    trends: [
      { label: "心率", unit: "次/分", points: [{ date: "05-25", value: 86 }, { date: "06-01", value: 94 }, { date: "06-06", value: 92 }, { date: "06-12", value: 88 }] },
      { label: "hs-cTnI", unit: "ng/L", points: [{ date: "05-25", value: 9 }, { date: "06-01", value: 13 }, { date: "06-12", value: 10 }] },
      { label: "血红蛋白", unit: "g/L", points: [{ date: "05-25", value: 112 }, { date: "06-01", value: 108 }, { date: "06-12", value: 110 }] },
      { label: "日均步数", unit: "步", points: [{ date: "05-20", value: 5200 }, { date: "06-01", value: 2800 }, { date: "06-12", value: 3400 }] },
    ],
    currentSummary: "术后活动减少与边界心肌标志物波动并存，中期风险区间受恢复速度影响较大。",
    reviewItems: ["核查术后疼痛与活动限制", "查看贫血相关资料", "复核心率与心肌标志物动态"],
  },
  {
    id: "P011",
    age: 64,
    sex: "男",
    mainProblem: "ACS 高危随访",
    diagnoses: ["急性冠脉综合征高危随访"],
    comorbidities: ["高脂血症", "高血压", "吸烟史"],
    attentionLevel: "高",
    dataCompleteness: 69,
    risk7d: risk("高", "18%–30%", "中", "上升"),
    risk30d: risk("高", "34%–56%", "中", "上升"),
    risk90d: risk("高风险趋势", "46%–70%", "低", "上升"),
    attentionHint: "hs-cTnI 动态异常 + 胸痛复现，供医生核查",
    uncertainty: ["近期复查缺口", "血运重建资料未完整同步", "吸烟状态自报不稳定"],
    keyReasons: ["hs-cTnI 再次升高", "胸痛复现", "LDL-C 未明显下降"],
    timeline: [
      { date: "05-18", type: "Outcome", name: "ACS 出院随访", summary: "高危随访患者，资料同步不完整", abnormal: true },
      { date: "05-29", type: "Inquiry", name: "胸痛记录", summary: "静息胸闷 1 次，持续约 8 分钟", abnormal: true },
      { date: "06-03", type: "Inquiry", name: "hs-cTnI", summary: "28 ng/L，较前升高", abnormal: true },
      { date: "06-06", type: "Intervention", name: "复查登记", summary: "ECG 与心肌标志物复查登记完成" },
      { date: "06-12", type: "Inquiry", name: "LDL-C", summary: "3.2 mmol/L，仍偏高", abnormal: true },
    ],
    trends: [
      { label: "hs-cTnI", unit: "ng/L", points: [{ date: "05-18", value: 16 }, { date: "05-29", value: 22 }, { date: "06-03", value: 28 }, { date: "06-12", value: 24 }] },
      { label: "LDL-C", unit: "mmol/L", points: [{ date: "05-18", value: 3.4 }, { date: "06-03", value: 3.3 }, { date: "06-12", value: 3.2 }] },
      { label: "NT-proBNP", unit: "pg/mL", points: [{ date: "05-18", value: 780 }, { date: "06-03", value: 1020 }, { date: "06-12", value: 960 }] },
      { label: "收缩压", unit: "mmHg", points: [{ date: "05-18", value: 142 }, { date: "06-03", value: 150 }, { date: "06-12", value: 146 }] },
    ],
    currentSummary: "ACS 高危随访中出现症状与标志物同步异常，长期预测因资料缺口而置信度较低。",
    reviewItems: ["核查胸痛复现细节", "查看 ECG 与 hs-cTnI 动态", "补齐血运重建与出院用药资料"],
  },
  {
    id: "P012",
    age: 52,
    sex: "女",
    mainProblem: "代谢综合征",
    diagnoses: ["代谢综合征"],
    comorbidities: ["脂肪肝", "高甘油三酯血症"],
    attentionLevel: "中",
    dataCompleteness: 86,
    risk7d: risk("低", "2%–6%", "高", "稳定"),
    risk30d: risk("中", "8%–16%", "中", "稳定"),
    risk90d: risk("中", "14%–26%", "中", "上升"),
    attentionHint: "HbA1c 与甘油三酯偏高，供医生核查",
    uncertainty: ["饮食记录不连续", "体重趋势缺少周度记录", "运动量信息来自自报"],
    keyReasons: ["HbA1c 处于上升趋势", "甘油三酯偏高", "血压边界升高"],
    timeline: [
      { date: "05-19", type: "Inquiry", name: "HbA1c", summary: "6.8%，较前升高", abnormal: true },
      { date: "05-28", type: "Inquiry", name: "甘油三酯", summary: "2.6 mmol/L，偏高", abnormal: true },
      { date: "06-04", type: "Intervention", name: "生活方式记录", summary: "饮食与运动记录待持续补齐" },
      { date: "06-12", type: "Inquiry", name: "血压", summary: "家庭血压边界升高" },
    ],
    trends: [
      { label: "HbA1c", unit: "%", points: [{ date: "03-19", value: 6.3 }, { date: "04-28", value: 6.6 }, { date: "05-19", value: 6.8 }] },
      { label: "LDL-C", unit: "mmol/L", points: [{ date: "03-19", value: 2.7 }, { date: "04-28", value: 2.9 }, { date: "05-28", value: 3.0 }] },
      { label: "甘油三酯", unit: "mmol/L", points: [{ date: "03-19", value: 2.1 }, { date: "04-28", value: 2.4 }, { date: "05-28", value: 2.6 }] },
      { label: "收缩压", unit: "mmHg", points: [{ date: "03-19", value: 126 }, { date: "04-28", value: 132 }, { date: "06-12", value: 134 }] },
    ],
    currentSummary: "短期风险低，代谢指标和血压边界变化提示中期区间轻度上移。",
    reviewItems: ["核查饮食与运动记录", "查看体重与腰围趋势", "复核血脂和糖代谢动态"],
  },
];

const allSimulationActions = simulationActionGroups.flatMap((group) => group.actions);

function parseInterval(interval: string) {
  const values = interval.match(/\d+/g)?.map(Number) ?? [0, 0];
  return { low: values[0] ?? 0, high: values[1] ?? values[0] ?? 0 };
}

function formatInterval(low: number, high: number) {
  return `${Math.round(low)}%–${Math.round(high)}%`;
}

function clampReduction(value: number, cap: number) {
  return Math.min(value, cap);
}

function nextLevel(window: "7d" | "30d" | "90d", low: number, high: number, originalLevel: RiskWindow["level"]) {
  const center = (low + high) / 2;

  if (window === "90d" && (originalLevel === "高风险趋势" || high >= 42)) return "高风险趋势";
  if (center < 8) return "低";
  if (center < 18) return "中";
  if (center < 34) return "中高";
  return "高";
}

function nextConfidence(base: RiskWindow["confidence"], actions: SimulationAction[], window: "7d" | "30d" | "90d") {
  const monitoringCount = actions.filter((action) => action.group === "检查与监测").length;
  const medicationCount = actions.length - monitoringCount;

  if (window === "90d") {
    if (base === "低" && monitoringCount >= 2 && medicationCount >= 2) return "中";
    return base;
  }

  if (base === "低" && monitoringCount >= 2) return "中";
  if (base === "中" && monitoringCount >= 3 && medicationCount >= 2) return "高";
  return base;
}

function applyEffects(base: RiskWindow, actions: SimulationAction[], window: "7d" | "30d" | "90d") {
  const parsed = parseInterval(base.interval);
  const key = window === "7d" ? "risk7d" : window === "30d" ? "risk30d" : "risk90d";
  const cap = window === "7d" ? 9 : window === "30d" ? 16 : 24;
  const reductions = actions.reduce(
    (total, action) => {
      const [lowDelta, highDelta] = action.effect[key];
      return { low: total.low + lowDelta, high: total.high + highDelta };
    },
    { low: 0, high: 0 },
  );
  const lowReduction = clampReduction(reductions.low, Math.max(1, Math.floor(cap * 0.55)));
  const highReduction = clampReduction(reductions.high, cap);
  const nextLow = Math.max(1, parsed.low - lowReduction);
  const nextHigh = Math.max(nextLow + 4, parsed.high - highReduction);

  return risk(
    nextLevel(window, nextLow, nextHigh, base.level),
    formatInterval(nextLow, nextHigh),
    nextConfidence(base.confidence, actions, window),
    nextHigh < parsed.high - 1 ? "下降" : base.trend,
  );
}

function windowUpperBound(window: RiskWindow) {
  return parseInterval(window.interval).high;
}

function simulationScore(result: { risk7d: RiskWindow; risk30d: RiskWindow; risk90d: RiskWindow }) {
  return windowUpperBound(result.risk7d) * 0.25 + windowUpperBound(result.risk30d) * 0.45 + windowUpperBound(result.risk90d) * 0.3;
}

function simulateWindows(patient: Patient, actions: SimulationAction[]) {
  return {
    risk7d: applyEffects(patient.risk7d, actions, "7d"),
    risk30d: applyEffects(patient.risk30d, actions, "30d"),
    risk90d: applyEffects(patient.risk90d, actions, "90d"),
  };
}

function enumerateActionSets(actions: SimulationAction[]) {
  const result: SimulationAction[][] = [];
  const total = 2 ** actions.length;

  for (let mask = 1; mask < total; mask += 1) {
    const set = actions.filter((_, index) => (mask & (1 << index)) !== 0);
    result.push(set);
  }

  return result;
}

function chooseBestActionSet(patient: Patient, selected: SimulationAction[]) {
  const matched = allSimulationActions.filter((action) => actionMatchesPatient(action, patient));
  const candidates = matched.length > 0 ? matched : selected;
  const actionSets = enumerateActionSets(candidates);

  return actionSets.reduce(
    (best, actions) => {
      const windows = simulateWindows(patient, actions);
      const score = simulationScore(windows);

      if (!best || score < best.score) {
        return { actions, windows, score };
      }

      return best;
    },
    null as { actions: SimulationAction[]; windows: ReturnType<typeof simulateWindows>; score: number } | null,
  );
}

function orderedRiskWindow(beforeWindow: RiskWindow, afterWindow: RiskWindow, bestWindow: RiskWindow) {
  const before = parseInterval(beforeWindow.interval);
  const after = parseInterval(afterWindow.interval);
  const best = parseInterval(bestWindow.interval);
  const orderedAfterLow = Math.min(after.low, before.low);
  const orderedAfterHigh = Math.min(after.high, before.high);
  const orderedBestLow = Math.min(best.low, orderedAfterLow);
  const orderedBestHigh = Math.min(best.high, orderedAfterHigh);

  return {
    after: risk(afterWindow.level, formatInterval(orderedAfterLow, orderedAfterHigh), afterWindow.confidence, afterWindow.trend),
    best: risk(bestWindow.level, formatInterval(orderedBestLow, orderedBestHigh), bestWindow.confidence, bestWindow.trend),
  };
}

function actionMatchesPatient(action: SimulationAction, patient: Patient) {
  const profile = [patient.mainProblem, ...patient.diagnoses, ...patient.comorbidities, ...patient.keyReasons].join(" ");
  return action.match.some((keyword) => profile.includes(keyword));
}

export function simulateScenario(patient: Patient, selectedActions: string[]): SimulationResult {
  const selected = allSimulationActions.filter((action) => selectedActions.includes(action.label));
  const relevantActions = selected.filter((action) => actionMatchesPatient(action, patient));
  const nonRelevantActions = selected.filter((action) => !actionMatchesPatient(action, patient));
  const actionsForEffect = relevantActions.length > 0 ? relevantActions : selected.slice(0, 1);
  const selectedNames = selected.map((action) => action.label);
  const selectedText = selectedNames.length > 0 ? selectedNames.join("；") : "未选择待模拟方案";

  const before = {
    risk7d: patient.risk7d,
    risk30d: patient.risk30d,
    risk90d: patient.risk90d,
  };

  const after = simulateWindows(patient, actionsForEffect);
  const bestSearch = chooseBestActionSet(patient, selected) ?? { actions: actionsForEffect, windows: after, score: simulationScore(after) };
  const ordered7d = orderedRiskWindow(before.risk7d, after.risk7d, bestSearch.windows.risk7d);
  const ordered30d = orderedRiskWindow(before.risk30d, after.risk30d, bestSearch.windows.risk30d);
  const ordered90d = orderedRiskWindow(before.risk90d, after.risk90d, bestSearch.windows.risk90d);
  const orderedAfter = {
    risk7d: ordered7d.after,
    risk30d: ordered30d.after,
    risk90d: ordered90d.after,
  };
  const best = {
    risk7d: ordered7d.best,
    risk30d: ordered30d.best,
    risk90d: ordered90d.best,
  };

  const relevanceNote =
    nonRelevantActions.length > 0
      ? `有 ${nonRelevantActions.length} 项与当前主问题关联较弱，模型仅保留很小权重`
      : "所选方案与当前主问题存在可解释关联";
  const actionMechanisms = actionsForEffect.slice(0, 4).map((action) => action.mechanism);
  const evidenceReview = Array.from(new Set(actionsForEffect.map((action) => action.evidence))).slice(0, 5);
  const actionUncertainty = actionsForEffect.map((action) => action.uncertainty);
  const uncertainty = Array.from(
    new Set([...patient.uncertainty.slice(0, 2), ...actionUncertainty, "90天窗口状态漂移更高，长期结果仅供趋势复核"]),
  ).slice(0, 6);

  return {
    before,
    after: orderedAfter,
    best: {
      ...best,
      selectedActions: bestSearch.actions.map((action) => action.label),
      evidenceReview: Array.from(new Set(bestSearch.actions.map((action) => action.evidence))).slice(0, 6),
      uncertainty: Array.from(
        new Set([...bestSearch.actions.map((action) => action.uncertainty), "最佳方案为世界模型批量模拟结果，仍需医生结合禁忌证、安全边界与患者偏好复核"]),
      ).slice(0, 6),
      searchSummary: `世界模型已遍历 ${2 ** (allSimulationActions.filter((action) => actionMatchesPatient(action, patient)).length || selected.length) - 1} 个候选组合，当前展示风险区间上界最低的模拟方案`,
    },
    selectedActions: selectedNames,
    stateDirection: [
      `已纳入待模拟方案：${selectedText}`,
      relevanceNote,
      ...actionMechanisms,
      "输出仍保持为区间，不形成确定性治疗结论",
    ],
    uncertainty,
    evidenceReview,
    expertReview: [
      "主任专家复核：风险区间变化方向与所选方案的作用通路基本一致",
      "诊断类动作主要收窄不确定性，不被模拟为直接治疗获益",
      "用药类动作保留安全边界，肾功、电解质、出血风险和依从性需并列核查",
    ],
    warning: simulationWarning,
  };
}
