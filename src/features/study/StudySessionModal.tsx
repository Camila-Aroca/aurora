import { useState } from "react";
import { Modal } from "@/design-system/Modal";
import { Button } from "@/design-system/Button";
import { FieldLabel, Input, Select, Textarea } from "@/design-system/Field";
import { studyModuleHooks, studyPlanHooks, studySessionHooks } from "@/hooks/entities";
import { createId, nowISO } from "@/utils/id";
import { todayISO } from "@/utils/dates";
import type { StudyActivityType, StudySession } from "@/types/entities";

interface StudySessionModalProps {
  open: boolean;
  onClose: () => void;
  studyPlanId: string;
}

export function StudySessionModal({ open, onClose, studyPlanId }: StudySessionModalProps) {
  const { data: modules = [] } = studyModuleHooks.useList();
  const { data: plans = [] } = studyPlanHooks.useList();
  const saveSession = studySessionHooks.useSave();
  const savePlan = studyPlanHooks.useSave();
  const saveModule = studyModuleHooks.useSave();

  const planModules = modules.filter((m) => m.studyPlanId === studyPlanId);
  const [draft, setDraft] = useState({
    studyModuleId: planModules[0]?.id ?? "",
    date: todayISO(),
    plannedMinutes: 60,
    actualMinutes: 60,
    topic: "",
    activityType: "reading" as StudyActivityType,
    focusLevel: 3 as 1 | 2 | 3 | 4 | 5,
    outcome: "",
    quizScore: undefined as number | undefined,
    difficulties: "",
    nextStep: "",
  });

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const session: StudySession = {
      id: createId(),
      studyPlanId,
      studyModuleId: draft.studyModuleId || undefined,
      date: draft.date,
      plannedMinutes: draft.plannedMinutes,
      actualMinutes: draft.actualMinutes,
      topic: draft.topic,
      activityType: draft.activityType,
      focusLevel: draft.focusLevel,
      outcome: draft.outcome,
      quizScore: draft.quizScore,
      difficulties: draft.difficulties,
      nextStep: draft.nextStep,
      createdAt: nowISO(),
    };
    saveSession.mutate(session);

    const plan = plans.find((p) => p.id === studyPlanId);
    if (plan) {
      savePlan.mutate({ ...plan, actualHours: plan.actualHours + draft.actualMinutes / 60, updatedAt: nowISO() });
    }
    const module = planModules.find((m) => m.id === draft.studyModuleId);
    if (module) {
      saveModule.mutate({ ...module, actualHours: module.actualHours + draft.actualMinutes / 60 });
    }
    onClose();
  }

  return (
    <Modal open={open} onClose={onClose} title="Log study session">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <FieldLabel htmlFor="session-module">Module</FieldLabel>
          <Select
            id="session-module"
            value={draft.studyModuleId}
            onChange={(e) => setDraft((d) => ({ ...d, studyModuleId: e.target.value }))}
          >
            {planModules.map((m) => (
              <option key={m.id} value={m.id}>
                {m.title}
              </option>
            ))}
          </Select>
        </div>
        <div>
          <FieldLabel htmlFor="session-topic">Topic</FieldLabel>
          <Input id="session-topic" value={draft.topic} onChange={(e) => setDraft((d) => ({ ...d, topic: e.target.value }))} />
        </div>
        <div className="grid grid-cols-3 gap-4">
          <div>
            <FieldLabel htmlFor="session-date">Date</FieldLabel>
            <Input id="session-date" type="date" value={draft.date} onChange={(e) => setDraft((d) => ({ ...d, date: e.target.value }))} />
          </div>
          <div>
            <FieldLabel htmlFor="session-planned">Planned min</FieldLabel>
            <Input
              id="session-planned"
              type="number"
              value={draft.plannedMinutes}
              onChange={(e) => setDraft((d) => ({ ...d, plannedMinutes: Number(e.target.value) }))}
            />
          </div>
          <div>
            <FieldLabel htmlFor="session-actual">Actual min</FieldLabel>
            <Input
              id="session-actual"
              type="number"
              value={draft.actualMinutes}
              onChange={(e) => setDraft((d) => ({ ...d, actualMinutes: Number(e.target.value) }))}
            />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <FieldLabel htmlFor="session-type">Activity</FieldLabel>
            <Select
              id="session-type"
              value={draft.activityType}
              onChange={(e) => setDraft((d) => ({ ...d, activityType: e.target.value as StudyActivityType }))}
            >
              <option value="reading">Reading</option>
              <option value="video">Video</option>
              <option value="practice">Practice</option>
              <option value="quiz">Quiz</option>
              <option value="review">Review</option>
            </Select>
          </div>
          <div>
            <FieldLabel htmlFor="session-focus">Focus level (1-5)</FieldLabel>
            <Input
              id="session-focus"
              type="number"
              min={1}
              max={5}
              value={draft.focusLevel}
              onChange={(e) => setDraft((d) => ({ ...d, focusLevel: Number(e.target.value) as 1 | 2 | 3 | 4 | 5 }))}
            />
          </div>
        </div>
        {draft.activityType === "quiz" && (
          <div>
            <FieldLabel htmlFor="session-quiz-score">Quiz score (%)</FieldLabel>
            <Input
              id="session-quiz-score"
              type="number"
              min={0}
              max={100}
              value={draft.quizScore ?? ""}
              onChange={(e) => setDraft((d) => ({ ...d, quizScore: e.target.value ? Number(e.target.value) : undefined }))}
            />
          </div>
        )}
        <div>
          <FieldLabel htmlFor="session-outcome">Outcome</FieldLabel>
          <Textarea id="session-outcome" rows={2} value={draft.outcome} onChange={(e) => setDraft((d) => ({ ...d, outcome: e.target.value }))} />
        </div>
        <div>
          <FieldLabel htmlFor="session-difficulties">Difficulties</FieldLabel>
          <Textarea
            id="session-difficulties"
            rows={2}
            value={draft.difficulties}
            onChange={(e) => setDraft((d) => ({ ...d, difficulties: e.target.value }))}
          />
        </div>
        <div>
          <FieldLabel htmlFor="session-next">Next step</FieldLabel>
          <Input id="session-next" value={draft.nextStep} onChange={(e) => setDraft((d) => ({ ...d, nextStep: e.target.value }))} />
        </div>
        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit">Log session</Button>
        </div>
      </form>
    </Modal>
  );
}
