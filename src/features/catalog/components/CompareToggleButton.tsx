import type { ID } from "@/shared/types/common";
import { toast } from "sonner";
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

  return (
    <button
      type="button"
      disabled={!categoryName}
      aria-pressed={selected}
      aria-label={`${selected ? "Bỏ" : "Thêm"} ${name} ${
        selected ? "khỏi" : "vào"
      } danh sách so sánh`}
      onClick={toggle}
      className={`inline-flex items-center justify-center rounded-lg border font-medium whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-50 ${
        compact ? "h-8 flex-1 px-2 text-xs" : "min-h-11 px-3 py-2 text-sm"
      } ${
        selected
          ? "border-primary/50 bg-primary/12 text-primary hover:bg-primary/18"
          : "border-border bg-background/60 text-foreground hover:border-primary/35 hover:bg-muted"
      }`}
    >
      {selected ? "Bỏ so sánh" : "So sánh"}
    </button>
  );
}
