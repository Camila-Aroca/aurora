import { useEffect, useRef, useState } from "react";
import { Sparkles } from "lucide-react";
import { useUIStore } from "@/app/store";
import { Modal } from "@/design-system/Modal";
import { Textarea } from "@/design-system/Field";
import { Button } from "@/design-system/Button";
import { braindumpHooks } from "@/hooks/entities";
import { createId, nowISO } from "@/utils/id";
import type { BraindumpItem } from "@/types/entities";

export function QuickCaptureModal() {
  const open = useUIStore((s) => s.quickCaptureOpen);
  const close = useUIStore((s) => s.closeQuickCapture);
  const openQuickCapture = useUIStore((s) => s.openQuickCapture);
  const [text, setText] = useState("");
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const saveItem = braindumpHooks.useSave();

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      const target = e.target as HTMLElement | null;
      const isTyping =
        target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable);
      if (e.key.toLowerCase() === "c" && !isTyping && !open) {
        e.preventDefault();
        openQuickCapture();
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, openQuickCapture]);

  useEffect(() => {
    if (open) setTimeout(() => textareaRef.current?.focus(), 50);
    else setText("");
  }, [open]);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = text.trim();
    if (!trimmed) return;
    const item: BraindumpItem = {
      id: createId(),
      text: trimmed,
      capturedAt: nowISO(),
      source: "quick_capture",
      status: "inbox",
    };
    saveItem.mutate(item);
    close();
  }

  return (
    <Modal open={open} onClose={close}>
      <form onSubmit={handleSubmit}>
        <div className="mb-3 flex items-center gap-2 text-plum-grey">
          <Sparkles size={18} className="text-gold" />
          <span className="font-display text-lg">Capture</span>
        </div>
        <Textarea
          ref={textareaRef}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="What's on your mind? No need to organize it now."
          rows={4}
          onKeyDown={(e) => {
            if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
              handleSubmit(e);
            }
          }}
        />
        <div className="mt-4 flex items-center justify-between">
          <span className="text-xs text-charcoal/40">⌘/Ctrl + Enter to save</span>
          <div className="flex gap-2">
            <Button type="button" variant="ghost" size="sm" onClick={close}>
              Cancel
            </Button>
            <Button type="submit" size="sm">
              Save to inbox
            </Button>
          </div>
        </div>
      </form>
    </Modal>
  );
}
