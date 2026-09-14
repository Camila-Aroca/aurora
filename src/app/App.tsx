import { useEffect, useState } from "react";
import { QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { queryClient } from "@/app/queryClient";
import { db } from "@/data/persistence/dexie/DexieDatabase";
import { runSeedIfNeeded } from "@/data/seed";
import { AppShell } from "@/app/AppShell";
import { DashboardPage } from "@/features/dashboard/DashboardPage";
import { TodayPage } from "@/features/tasks/TodayPage";
import { WeekPage } from "@/features/tasks/WeekPage";
import { CalendarPage } from "@/features/calendar/CalendarPage";
import { GoalsPage } from "@/features/goals/GoalsPage";
import { AreasPage } from "@/features/areas/AreasPage";
import { AreaDetailPage } from "@/features/areas/AreaDetailPage";
import { StudyPage } from "@/features/study/StudyPage";
import { BraindumpPage } from "@/features/braindump/BraindumpPage";
import { ProgressPage } from "@/features/progress/ProgressPage";
import { FocusPage } from "@/features/focus/FocusPage";
import { SettingsPage } from "@/features/settings/SettingsPage";
import { UnfinishedTasksModal } from "@/features/tasks/UnfinishedTasksModal";

function BootGate({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let cancelled = false;
    runSeedIfNeeded(db).finally(() => {
      if (!cancelled) setReady(true);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  if (!ready) {
    return (
      <div className="flex h-screen w-screen items-center justify-center bg-warm-white">
        <div className="flex flex-col items-center gap-3">
          <div className="h-8 w-8 animate-pulse rounded-full bg-dusty-rose/50" />
          <p className="font-display text-sm text-charcoal/60">Waking up Aurora…</p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}

export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BootGate>
        <BrowserRouter>
          <Routes>
            <Route element={<AppShell />}>
              <Route index element={<DashboardPage />} />
              <Route path="today" element={<TodayPage />} />
              <Route path="week" element={<WeekPage />} />
              <Route path="calendar" element={<CalendarPage />} />
              <Route path="goals" element={<GoalsPage />} />
              <Route path="areas" element={<AreasPage />} />
              <Route path="areas/:areaId" element={<AreaDetailPage />} />
              <Route path="study" element={<StudyPage />} />
              <Route path="braindump" element={<BraindumpPage />} />
              <Route path="progress" element={<ProgressPage />} />
              <Route path="focus" element={<FocusPage />} />
              <Route path="settings" element={<SettingsPage />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Route>
          </Routes>
          <UnfinishedTasksModal />
        </BrowserRouter>
      </BootGate>
    </QueryClientProvider>
  );
}
