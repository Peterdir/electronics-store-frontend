import { formatVND } from "@/lib/format";
import type { SuggestionResponse } from "../types";

interface SearchSuggestDropdownProps {
    id: string;
    suggestions: SuggestionResponse[];
    activeIndex: number;
    onActiveIndexChange: (index: number) => void;
    onSelect: (suggestion: SuggestionResponse) => void;
}

export function SearchSuggestDropdown({
    id,
    suggestions,
    activeIndex,
    onActiveIndexChange,
    onSelect,
}: SearchSuggestDropdownProps) {
    return (
        <ul id={id} role="listbox" aria-label="Gợi ý sản phẩm" className="p-1.5">
            {suggestions.map((suggestion, index) => (
                <li
                    key={suggestion.id}
                    id={`${id}-option-${index}`}
                    role="option"
                    aria-selected={activeIndex === index}
                    onMouseEnter={() => onActiveIndexChange(index)}
                    onMouseLeave={() => onActiveIndexChange(-1)}
                    onMouseDown={(event) => event.preventDefault()}
                    onClick={() => onSelect(suggestion)}
                    className={
                        `flex cursor-pointer items-center justify-between gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors duration-150 ${
                            activeIndex === index
                                ? "bg-accent/70 text-foreground"
                                : "hover:bg-accent/50"
                        }`
                    }
                >
                    <span className="min-w-0 truncate font-medium">
                        {suggestion.name}
                    </span>
                    <span className="shrink-0 text-xs font-semibold tabular-nums text-primary">
                        {formatVND(suggestion.basePrice)}
                    </span>
                </li>
            ))}
        </ul>
    );
}
