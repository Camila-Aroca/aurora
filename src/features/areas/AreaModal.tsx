import { useEffect, useState } from "react";
import { Modal } from "@/design-system/Modal";
import { Button } from "@/design-system/Button";
import { Checkbox, FieldLabel, Input, Select, Textarea } from "@/design-system/Field";
import { areaHooks } from "@/hooks/entities";
import { createId, nowISO } from "@/utils/id";
import type { Area, AreaColorToken } from "@/types/entities";
import { areaColorClasses } from "@/design-system/tokens";
import { AreaIcon } from "@/design-system/AreaIcon";
import { cn } from "@/utils/cn";

const COLOR_OPTIONS: AreaColorToken[] = [
  "dusty-rose",
  "soft-rose",
  "sage",
  "pale-sage",
  "lavender",
  "pale-lavender",
  "gold",
  "plum-grey",
];

const ICON_OPTIONS = [
  "Briefcase",
  "GraduationCap",
  "LayoutDashboard",
  "Palette",
  "Users",
  "BadgeCheck",
  "Dumbbell",
  "Footprints",
  "UtensilsCrossed",
  "Sparkles",
  "Network",
  "ClipboardList",
  "Home",
  "Megaphone",
  "Compass",
  "BookOpen",
];

interface AreaModalProps {
  open: boolean;
  onClose: () => void;
  area?: Area;
}

function emptyArea(): Area {
  const ts = nowISO();
  return {
    id: createId(),
    name: "",
    icon: "Compass",
    color: "dusty-rose",
    description: "",
    orderIndex: 999,
    isPrivate: false,
    status: "active",
    relatedGoalIds: [],
    notes: "",
    createdAt: ts,
    updatedAt: ts,
  };
}

export function AreaModal({ open, onClose, area }: AreaModalProps) {
  const [draft, setDraft] = useState<Area>(() => area ?? emptyArea());
  const saveArea = areaHooks.useSave();

  useEffect(() => {
    if (open) setDraft(area ?? emptyArea());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, area?.id]);

  function update<K extends keyof Area>(key: K, value: Area[K]) {
    setDraft((d) => ({ ...d, [key]: value }));
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!draft.name.trim()) return;
    saveArea.mutate({ ...draft, updatedAt: nowISO() }, { onSuccess: onClose });
  }

  return (
    <Modal open={open} onClose={onClose} title={area ? "Edit area" : "New area"}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <FieldLabel htmlFor="area-name">Name</FieldLabel>
          <Input id="area-name" autoFocus value={draft.name} onChange={(e) => update("name", e.target.value)} required />
        </div>
        <div>
          <FieldLabel htmlFor="area-description">Description</FieldLabel>
          <Textarea id="area-description" value={draft.description} onChange={(e) => update("description", e.target.value)} rows={2} />
        </div>

        <div>
          <FieldLabel>Color</FieldLabel>
          <div className="flex flex-wrap gap-2">
            {COLOR_OPTIONS.map((color) => (
              <button
                type="button"
                key={color}
                onClick={() => update("color", color)}
                className={cn(
                  "h-7 w-7 rounded-full ring-offset-2",
                  areaColorClasses[color].bg,
                  draft.color === color && "ring-2 ring-charcoal/40",
                )}
                aria-label={color}
              />
            ))}
          </div>
        </div>

        <div>
          <FieldLabel>Icon</FieldLabel>
          <div className="flex flex-wrap gap-2">
            {ICON_OPTIONS.map((icon) => (
              <button
                type="button"
                key={icon}
                onClick={() => update("icon", icon)}
                className={cn(
                  "flex h-8 w-8 items-center justify-center rounded-lg border",
                  draft.icon === icon ? "border-dusty-rose bg-dusty-rose/15" : "border-charcoal/10 hover:bg-cream",
                )}
              >
                <AreaIcon name={icon} size={16} />
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Checkbox id="area-private" checked={draft.isPrivate} onChange={(e) => update("isPrivate", e.target.checked)} />
          <label htmlFor="area-private" className="text-sm text-charcoal/70">
            Private area (never exported or synced)
          </label>
        </div>

        <div>
          <FieldLabel htmlFor="area-status">Status</FieldLabel>
          <Select id="area-status" value={draft.status} onChange={(e) => update("status", e.target.value as Area["status"])}>
            <option value="active">Active</option>
            <option value="archived">Archived</option>
          </Select>
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit">{area ? "Save changes" : "Create area"}</Button>
        </div>
      </form>
    </Modal>
  );
}
