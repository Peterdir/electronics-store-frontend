import { Search } from "lucide-react";
import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import { useDebounce } from "@/hooks/useDebounce";
import { useId, useState, type SubmitEvent, type KeyboardEvent } from "react";
import { useProductSuggestions } from "../queries";
import { useNavigate } from "react-router";
import { EASE_OUT_EXPO } from "@/shared/motion";
import type { SuggestionResponse } from "../types";
import { SearchSuggestDropdown } from "./SearchSuggestDropdown";


interface SearchBarProps {
    initialValue: string;
    onSearch: (keyword: string) => void;
    className?: string;
}

export function SearchBar({ initialValue, onSearch, className }: SearchBarProps) {
    const navigate = useNavigate();
    const listboxId = useId();

    const [value, setValue] = useState(initialValue);
    const [isOpen, setIsOpen] = useState(false);
    const [activeIndex, setActiveIndex] = useState(-1);

    const keyword = value.trim();
    const debouncedKeyword = useDebounce(keyword, 300);

    const canSuggest = isOpen && keyword.length > 0;
    const isDebouncing = keyword !== debouncedKeyword;

    const queryKeyword =
        canSuggest && !isDebouncing ? debouncedKeyword : "";

    const suggestionsQuery = useProductSuggestions(
        queryKeyword,
        queryKeyword.length > 0,
    );

    const suggestions = queryKeyword
        ? suggestionsQuery.data ?? []
        : [];
    const activeSuggestion = suggestions[activeIndex];

    function closeSuggestions() {
        setIsOpen(false);
        setActiveIndex(-1);
    }

    function selectSuggestion(suggestion: SuggestionResponse) {
        closeSuggestions();
        navigate(`/products/${suggestion.id}`);
    }

    function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
        event.preventDefault();
        closeSuggestions();
        onSearch(value.trim());
    }

    function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
        if (event.nativeEvent.isComposing) return;

        if (event.key === "Escape" && canSuggest) {
            event.preventDefault();
            closeSuggestions();
            return;
        }

        if (!canSuggest || suggestions.length === 0) return;

        if (event.key === "ArrowDown") {
            event.preventDefault();
            setActiveIndex((index) =>
                index >= suggestions.length - 1 ? 0 : index + 1,
            );
        }

        if (event.key === "ArrowUp") {
            event.preventDefault();
            setActiveIndex((index) =>
                index <= 0 ? suggestions.length - 1 : index - 1,
            );
        }

        if (event.key === "Enter" && activeSuggestion) {
            event.preventDefault();
            selectSuggestion(activeSuggestion);
        }
    }

    return (
        <form
            onSubmit={handleSubmit}
            role="search"
            aria-label="Tìm kiếm sản phẩm"
            className={className}
        >
            <div className="relative flex h-10 min-w-0 items-center rounded-xl border border-input bg-background/80 transition-all duration-200 hover:border-border focus-within:border-primary/70 focus-within:bg-background focus-within:shadow-[0_0_0_3px_color-mix(in_oklab,var(--primary)_14%,transparent)]">
                <Search aria-hidden="true" className="ml-3 hidden size-4 shrink-0 text-muted-foreground sm:block" />
                <input
                    type="search"
                    value={value}
                    onChange={(event) => {
                        setValue(event.target.value);
                        setIsOpen(true);
                        setActiveIndex(-1);
                    }}
                    onFocus={() => setIsOpen(true)}
                    onBlur={closeSuggestions}
                    onKeyDown={handleKeyDown}
                    role="combobox"
                    aria-label="Từ khóa tìm kiếm sản phẩm"
                    aria-autocomplete="list"
                    aria-expanded={canSuggest}
                    aria-controls={canSuggest ? listboxId : undefined}
                    aria-activedescendant={
                        canSuggest && activeSuggestion
                            ? `${listboxId}-option-${activeIndex}`
                            : undefined
                    }
                    autoComplete="off"
                    placeholder="Bạn đang tìm sản phẩm gì?"
                    className="h-full w-full min-w-0 bg-transparent px-3 text-sm outline-none placeholder:text-muted-foreground"
                />

                <button
                    type="submit"
                    aria-label="Tìm kiếm"
                    className="btn-sheen mr-1 flex h-8 shrink-0 items-center justify-center gap-1.5 rounded-lg bg-primary px-3 text-xs font-semibold text-primary-foreground shadow-[inset_0_1px_0_rgb(255_255_255_/_0.3)] transition-all duration-200 hover:bg-primary/90 motion-safe:active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
                >
                    <Search aria-hidden="true" className="size-3.5" />
                    <span className="hidden xl:inline">Tìm kiếm</span>
                </button>

                <AnimatePresence>
                    {canSuggest && (
                        <m.div
                            key="search-suggestions"
                            initial={{ opacity: 0, y: -6, scale: 0.985 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: -4, scale: 0.99 }}
                            transition={{ duration: 0.18, ease: EASE_OUT_EXPO }}
                            className="surface-glass absolute inset-x-0 top-full z-20 mt-2 max-h-[50vh] overflow-y-auto overscroll-contain rounded-xl border border-border/80 text-popover-foreground shadow-2xl"
                        >
                            {(isDebouncing ||
                                suggestionsQuery.isFetching) && (
                                <p role="status" className="px-3.5 py-2.5 text-sm text-muted-foreground">
                                    Đang tìm gợi ý…
                                </p>
                            )}

                            {queryKeyword && suggestionsQuery.isError && (
                                <p role="status" className="px-3.5 py-2.5 text-sm text-destructive">
                                    Không tải được gợi ý.
                                </p>
                            )}

                            {queryKeyword &&
                                suggestionsQuery.isSuccess &&
                                suggestions.length === 0 && (
                                    <p role="status" className="px-3.5 py-2.5 text-sm text-muted-foreground">
                                        Không có gợi ý phù hợp.
                                    </p>
                                )}

                            <SearchSuggestDropdown
                                id={listboxId}
                                suggestions={suggestions}
                                activeIndex={activeIndex}
                                onActiveIndexChange={setActiveIndex}
                                onSelect={selectSuggestion}
                            />
                        </m.div>
                    )}
                </AnimatePresence>
            </div>
        </form>
    )
}
