import { Activity, FileSearch, Syringe } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useI18n } from "@/i18n";
import { eventMeta } from "@/lib/clinical";
import { localizeClinicalText } from "@/lib/localizeClinicalText";
import { cn } from "@/lib/utils";
import type { PatientEvent } from "@/types";

type TimelineProps = {
  events: PatientEvent[];
};

export function Timeline({ events }: TimelineProps) {
  const { language, t } = useI18n();

  return (
    <Card className="h-full">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2">
          <Activity className="h-4 w-4 text-primary" />
          {t("diseaseTimeline")}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {events.map((event) => {
          const meta = eventMeta(event.type);
          const Icon = event.type === "Inquiry" ? FileSearch : event.type === "Intervention" ? Syringe : Activity;

          return (
            <div key={`${event.date}-${event.name}`} className="relative pl-7">
              <div className={cn("absolute left-0 top-1.5 h-3 w-3 rounded-full", meta.dot)} />
              <div className="absolute bottom-[-18px] left-[5px] top-5 w-px bg-slate-200 last:hidden" />
              <div className={cn("rounded-md border p-3", meta.bg, meta.border)}>
                <div className="mb-2 flex items-start justify-between gap-3">
                  <div>
                    <div className="text-xs font-medium text-slate-500">{event.date}</div>
                    <div className="mt-1 flex items-center gap-2 text-sm font-semibold text-slate-900">
                      <Icon className={cn("h-4 w-4", meta.text)} />
                      {localizeClinicalText(event.name, language)}
                    </div>
                  </div>
                  <Badge variant="outline" className={cn("bg-white", meta.text)}>
                    {meta.label}
                  </Badge>
                </div>
                <p className="text-sm leading-6 text-slate-700">{localizeClinicalText(event.summary, language)}</p>
                {event.abnormal ? <Badge variant="elevated" className="mt-2">{t("abnormalTag")}</Badge> : null}
              </div>
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}
