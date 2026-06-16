import { ClipboardCheck, FileHeart, SearchCheck } from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useI18n } from "@/i18n";
import { localizeClinicalText } from "@/lib/localizeClinicalText";
import type { Patient } from "@/types";

type ExplanationCardProps = {
  patient: Patient;
};

export function ExplanationCard({ patient }: ExplanationCardProps) {
  const { language, t } = useI18n();

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2">
          <FileHeart className="h-4 w-4 text-primary" />
          {t("explanationCard")}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <section>
          <div className="mb-2 flex items-center gap-2 text-sm font-semibold">
            <SearchCheck className="h-4 w-4 text-sky-600" />
            {t("risingEvidence")}
          </div>
          <ul className="space-y-2">
            {patient.keyReasons.map((reason) => (
              <li key={reason} className="rounded-md bg-sky-50 px-3 py-2 text-sm text-sky-900">
                {localizeClinicalText(reason, language)}
              </li>
            ))}
          </ul>
        </section>
        <section>
          <div className="mb-2 flex items-center gap-2 text-sm font-semibold">
            <ClipboardCheck className="h-4 w-4 text-emerald-600" />
            {t("reviewableInfo")}
          </div>
          <ul className="space-y-2">
            {patient.reviewItems.map((item) => (
              <li key={item} className="rounded-md bg-emerald-50 px-3 py-2 text-sm text-emerald-900">
                {localizeClinicalText(item, language)}
              </li>
            ))}
          </ul>
        </section>
      </CardContent>
    </Card>
  );
}
