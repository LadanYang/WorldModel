import { AlertTriangle } from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useI18n } from "@/i18n";
import { localizeClinicalText } from "@/lib/localizeClinicalText";

type UncertaintyCardProps = {
  title?: string;
  items: string[];
  className?: string;
};

export function UncertaintyCard({ title = "模型不确定性", items, className }: UncertaintyCardProps) {
  const { language, t } = useI18n();
  const resolvedTitle = title === "模型不确定性" ? t("modelUncertainty") : title;

  return (
    <Card className={className}>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2">
          <AlertTriangle className="h-4 w-4 text-amber-600" />
          {resolvedTitle}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <ul className="space-y-2">
          {items.map((item) => (
            <li key={item} className="rounded-md border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-900">
              {localizeClinicalText(item, language)}
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}
