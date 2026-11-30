import { ArrowRightLeft, Check } from "lucide-react";
import * as m from "motion/react-m";
import { toast } from "sonner";
import { SPRING_SNAPPY } from "@/shared/motion/presets";
import type { ID } from "@/shared/types/common";
import { useCompare } from "../compare.store";

interface Props {
  id: ID;
  name: string;
  categoryName: string | null;
  compact?: boolean;
}

export function CompareToggleButton({ id, name, categoryName, compact = false }: Props) {
  const selected = useCompare((state) => state.compareIds.includes(id));
  const add = useCompare((state) => state.add);
  const remove = useCompare((state) => state.remove);

  function toggle() {
    if (!categoryName) return;

    if (selected) {
      remove(id);
    } else if (!add(id, categoryName)) {
      toast.warning("Chỉ so sánh tối đa 4 sản phẩm.");
    }
  }

  const iconClass = compact ? "size-3.5" : "size-4";

  return (
    <button
      type="button"
      disabled={!categoryName}
      aria-pressed={selected}
      aria-label={`${selected ? "Bỏ" : "Thêm"} ${name} ${
        selected ? "khỏi" : "vào"
      } danh sách so sánh`}
      onClick={toggle}
      className={`inline-flex items-center justify-center gap-1.5 rounded-lg border font-medium whitespace-nowrap transition-all duration-200 motion-safe:active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-50 ${
        compact ? "h-8 flex-1 px-2 text-xs" : "min-h-11 px-3 py-2 text-sm"
      } ${
        selected
          ? "border-primary/50 bg-primary/12 text-primary hover:bg-primary/18"
          : "border-border bg-background/60 text-foreground hover:border-primary/35 hover:bg-muted"
      }`}
    >
      <m.span
        key={selected ? "selected" : "idle"}
        initial={{ scale: 0.7, rotate: -14 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={SPRING_SNAPPY}
        className="inline-flex shrink-0"
      >
        {selected ? (
          <Check aria-hidden="true" className={iconClass} />
        ) : (
          <ArrowRightLeft aria-hidden="true" className={iconClass} />
        )}
      </m.span>
      <span>{selected ? "Bỏ so sánh" : "So sánh"}</span>
    </button>
  );
}
