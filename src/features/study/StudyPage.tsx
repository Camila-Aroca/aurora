import { useState } from "react";
import { BarChart, Bar, XAxis, YAxis, Tooltip as ChartTooltip, ResponsiveContainer, CartesianGrid } from "recharts";
import { BookOpen, Plus } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { Card, CardHeader, CardTitle } from "@/design-system/Card";
import { Button } from "@/design-system/Button";
import { Badge } from "@/design-system/Badge";
import { ProgressBar } from "@/design-system/ProgressBar";
import { EmptyState } from "@/design-system/EmptyState";
import { areaHooks, studyModuleHooks, studyPlanHooks, studySessionHooks } from "@/hooks/entities";
import { computeStudyPacing } from "@/features/study/pacing";
import { StudySessionModal } from "@/features/study/StudySessionModal";
import { differenceInCalendarDays, parseISO } from "date-fns";
import { todayISO } from "@/utils/dates";
import { AREA_COLOR_HEX, NEUTRAL_CHART_HEX, areaColorClasses } from "@/design-system/tokens";
import { AreaIcon } from "@/design-system/AreaIcon";
import { cn } from "@/utils/cn";

export function StudyPage() {
  const { data: plans = [] } = studyPlanHooks.useList();
  const { data: modules = [] } = studyModuleHooks.useList();
  const { data: sessions = [] } = studySessionHooks.useList();
  const { data: areas = [] } = areaHooks.useList();
  const [loggingPlanId, setLoggingPlanId] = useState<string | null>(null);

  return (
    <div className="mx-auto max-w-5xl px-8 py-8">
      <PageHeader icon={<BookOpen size={22} />} title="Study & Certifications" subtitle="Pace, progress, and confidence per plan." />

      {plans.length === 0 ? (
        <EmptyState title="No study plans yet" description="Add your certifications and study goals to start tracking pace." />
      ) : (
        <div className="space-y-4">
          {plans.map((plan) => {
            const planModules = modules.filter((m) => m.studyPlanId === plan.id).sort((a, b) => a.orderIndex - b.orderIndex);
            const planSessions = sessions.filter((s) => s.studyPlanId === plan.id);
            const pacing = computeStudyPacing(plan, planSessions);
            const daysUntilExam = plan.examDate ? differenceInCalendarDays(parseISO(plan.examDate), parseISO(todayISO())) : undefined;
            const overallProgress = plan.estimatedHours > 0 ? Math.min(plan.actualHours / plan.estimatedHours, 1) : 0;

            const chartData = planModules.map((m) => ({
              name: m.title.length > 14 ? m.title.slice(0, 14) + "…" : m.title,
              estimated: m.estimatedHours,
              actual: Math.round(m.actualHours * 10) / 10,
            }));
            const primaryArea = areas.find((a) => plan.areaIds.includes(a.id));
            const accentHex = primaryArea ? AREA_COLOR_HEX[primaryArea.color] : AREA_COLOR_HEX["dusty-rose"];

            return (
              <Card
                key={plan.id}
                className={cn("border-l-4", primaryArea ? areaColorClasses[primaryArea.color].borderLeft : "border-l-charcoal/20")}
              >
                <CardHeader>
                  <div>
                    <div className="flex items-center gap-2">
                      <CardTitle>{plan.name}</CardTitle>
                      {primaryArea && (
                        <span
                          className={cn(
                            "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium",
                            areaColorClasses[primaryArea.color].bg,
                            areaColorClasses[primaryArea.color].solidText,
                          )}
                        >
                          <AreaIcon name={primaryArea.icon} size={10} />
                          {primaryArea.name}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-charcoal/45 dark:text-ivory/50">
                      {plan.provider}
                      {plan.examDate && ` · exam ${plan.examDate}`}
                      {daysUntilExam !== undefined && ` · ${daysUntilExam} days left`}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge tone="lavender">confidence {plan.confidenceLevel}/5</Badge>
                    <Button size="sm" onClick={() => setLoggingPlanId(plan.id)}>
                      <Plus size={13} /> Log session
                    </Button>
                  </div>
                </CardHeader>

                <div className="mb-4">
                  <div className="mb-1 flex justify-between text-xs text-charcoal/50 dark:text-ivory/55">
                    <span>
                      {plan.actualHours.toFixed(1)}h / {plan.estimatedHours}h
                    </span>
                    <span>{Math.round(overallProgress * 100)}%</span>
                  </div>
                  <ProgressBar
                    value={overallProgress}
                    barClassName={primaryArea ? areaColorClasses[primaryArea.color].bg : undefined}
                  />
                </div>

                {pacing && (
                  <div className="mb-4 rounded-lg border-2 border-charcoal/10 bg-cream/60 px-3 py-2.5 text-sm text-charcoal/70 dark:border-dusty-rose/20 dark:bg-dusty-rose/10 dark:text-ivory/75">
                    {pacing.message}
                  </div>
                )}

                <div className="grid gap-4 lg:grid-cols-2">
                  <div>
                    <p className="mb-2 text-xs font-medium uppercase tracking-wide text-charcoal/40 dark:text-ivory/45">Modules</p>
                    <div className="space-y-2">
                      {planModules.map((m) => (
                        <div key={m.id}>
                          <div className="mb-0.5 flex justify-between text-xs">
                            <span className="text-charcoal/70 dark:text-ivory/70">{m.title}</span>
                            <span className="text-charcoal/40 dark:text-ivory/45">
                              {m.actualHours.toFixed(1)}/{m.estimatedHours}h
                            </span>
                          </div>
                          <ProgressBar
                            value={m.estimatedHours > 0 ? m.actualHours / m.estimatedHours : 0}
                            barClassName={primaryArea ? areaColorClasses[primaryArea.color].bg : undefined}
                          />
                        </div>
                      ))}
                    </div>
                    {plan.weakTopics.length > 0 && (
                      <div className="mt-3">
                        <p className="mb-1 text-xs font-medium uppercase tracking-wide text-charcoal/40 dark:text-ivory/45">Weak topics</p>
                        <div className="flex flex-wrap gap-1.5">
                          {plan.weakTopics.map((topic) => (
                            <Badge key={topic} tone="rose">
                              {topic}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="h-48">
                    <p className="mb-2 text-xs font-medium uppercase tracking-wide text-charcoal/40 dark:text-ivory/45">Planned vs. actual</p>
                    <ResponsiveContainer width="100%" height="90%">
                      <BarChart data={chartData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="var(--aurora-border)" />
                        <XAxis dataKey="name" tick={{ fontSize: 10, fill: "var(--aurora-text-secondary)" }} />
                        <YAxis tick={{ fontSize: 10, fill: "var(--aurora-text-secondary)" }} />
                        <ChartTooltip
                          contentStyle={{
                            background: "var(--aurora-surface-elevated)",
                            border: "1px solid var(--aurora-border)",
                            borderRadius: 12,
                            color: "var(--aurora-text-primary)",
                          }}
                          labelStyle={{ color: "var(--aurora-text-primary)" }}
                        />
                        <Bar dataKey="estimated" fill={NEUTRAL_CHART_HEX} radius={[4, 4, 0, 0]} />
                        <Bar dataKey="actual" fill={accentHex} radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {loggingPlanId && (
        <StudySessionModal open={!!loggingPlanId} onClose={() => setLoggingPlanId(null)} studyPlanId={loggingPlanId} />
      )}
    </div>
  );
}
