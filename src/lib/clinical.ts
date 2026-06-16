import { ArrowDown, ArrowRight, ArrowUp } from "lucide-react";

import type { Confidence, PatientEvent, RiskLevel, Trend } from "@/types";

export function riskBadgeVariant(level: RiskLevel) {
  if (level === "低") return "low";
  if (level === "中") return "mid";
  if (level === "中高" || level === "高风险趋势") return "elevated";
  return "high";
}

export function attentionBadgeVariant(level: "低" | "中" | "中高" | "高") {
  if (level === "低") return "low";
  if (level === "中") return "mid";
  if (level === "中高") return "elevated";
  return "high";
}

export function confidenceBadgeVariant(confidence: Confidence) {
  if (confidence === "高") return "low";
  if (confidence === "中") return "mid";
  return "muted";
}

export function trendMeta(trend: Trend) {
  if (trend === "上升") return { icon: ArrowUp, className: "text-rose-600", label: "上升" };
  if (trend === "下降") return { icon: ArrowDown, className: "text-emerald-600", label: "下降" };
  return { icon: ArrowRight, className: "text-slate-500", label: "稳定" };
}

export function eventMeta(type: PatientEvent["type"]) {
  if (type === "Inquiry") {
    return { label: "Inquiry", dot: "bg-sky-500", bg: "bg-sky-50", text: "text-sky-700", border: "border-sky-200" };
  }
  if (type === "Intervention") {
    return { label: "Intervention", dot: "bg-violet-500", bg: "bg-violet-50", text: "text-violet-700", border: "border-violet-200" };
  }
  return { label: "Outcome", dot: "bg-orange-500", bg: "bg-orange-50", text: "text-orange-700", border: "border-orange-200" };
}
