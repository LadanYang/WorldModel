import { useState } from "react";
import { ShieldAlert } from "lucide-react";

import { Button } from "@/components/ui/button";
import { PatientDetail } from "@/components/PatientDetail";
import { PatientQueue } from "@/components/PatientQueue";
import { WorldModelHome } from "@/components/WorldModelHome";
import { patients } from "@/data/mockPatients";
import { I18nContext, type Language, translations, useI18n } from "@/i18n";
import type { Patient } from "@/types";

function SafetyNotice() {
  const { t } = useI18n();

  return (
    <footer className="border-t border-sky-100 bg-white px-8 py-4">
      <div className="mx-auto flex max-w-[1440px] items-center gap-3 text-sm font-medium text-slate-700">
        <ShieldAlert className="h-4 w-4 shrink-0 text-amber-600" />
        {t("safetyNotice")}
      </div>
    </footer>
  );
}

export default function App() {
  const [view, setView] = useState<"home" | "platform">("home");
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);
  const [language, setLanguage] = useState<Language>("zh");
  const t = (key: string) => translations[key]?.[language] ?? key;
  const toggleLanguage = () => setLanguage((current) => (current === "zh" ? "en" : "zh"));

  return (
    <I18nContext.Provider value={{ language, setLanguage, t }}>
      <div className="min-h-screen bg-background">
        <div className="fixed right-5 top-5 z-50">
          <Button type="button" variant="outline" className="bg-white/90 shadow-clinical backdrop-blur" onClick={toggleLanguage}>
            {t("languageToggle")}
          </Button>
        </div>
        {selectedPatient ? (
          <PatientDetail patient={selectedPatient} onBack={() => setSelectedPatient(null)} />
        ) : view === "home" ? (
          <WorldModelHome onEnterPlatform={() => setView("platform")} />
        ) : (
          <PatientQueue patients={patients} onSelectPatient={setSelectedPatient} />
        )}
        <SafetyNotice />
      </div>
    </I18nContext.Provider>
  );
}
