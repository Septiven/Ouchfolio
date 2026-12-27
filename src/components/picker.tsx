import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";

/** Letters typed within this many milliseconds of each other search for one word. */
const SEARCH_PAUSE = 700;

const COLUMNS = {
  2: "grid-cols-2 md:w-80",
  3: "grid-cols-3 md:w-88",
  4: "grid-cols-4 md:w-80",
};

export interface PickerOption<Value> {
  value: Value;
  name: string;
  icon?: ReactNode;
  isDisabled?: boolean;
}

interface PickerProps<Value extends string | number> {
  label: string;
  value: Value;
  options: readonly PickerOption<Value>[];
  columns: keyof typeof COLUMNS;
  onChange: (value: Value) => void;
}

/** Brings a list that opens past the edge of the screen into view. */
function keepInView(list: HTMLElement | null) {
  list?.scrollIntoView({ block: "nearest" });
}

function optionLook(option: PickerOption<unknown>, isSelected: boolean, isActive: boolean) {
  if (option.isDisabled) return "text-soft line-through opacity-45";
  if (isSelected) return "cursor-pointer bg-pink";
  return isActive ? "cursor-pointer bg-plaster" : "cursor-pointer";
}

/** A select with its own look. Focus stays on the button, which points at the active option. */
export function Picker<Value extends string | number>({
  label,
  value,
  options,
  columns,
  onChange,
}: PickerProps<Value>) {
  const id = useId();
  const rootRef = useRef<HTMLSpanElement>(null);
  const search = useRef({ text: "", at: 0 });
  /** The highlighted option while the list is open. */
  const [active, setActive] = useState<number>();
  const isOpen = active !== undefined;
  const selected = options.findIndex((option) => option.value === value);

  useEffect(() => {
    if (!isOpen) return;
    function closeOutside(event: PointerEvent) {
      if (!rootRef.current?.contains(event.target as Node)) setActive(undefined);
    }
    document.addEventListener("pointerdown", closeOutside);
    return () => document.removeEventListener("pointerdown", closeOutside);
  }, [isOpen]);

  function choose(index: number) {
    setActive(undefined);
    if (index !== selected) onChange(options[index].value);
  }

  function findTyped(key: string, now: number): number {
    const { text, at } = search.current;
    const typed = (now - at < SEARCH_PAUSE ? text : "") + key.toLowerCase();
    search.current = { text: typed, at: now };
    return options.findIndex(
      ({ name, isDisabled }) => !isDisabled && name.toLowerCase().startsWith(typed),
    );
  }

  function handleKey(event: KeyboardEvent) {
    const { key } = event;
    if (event.metaKey || event.ctrlKey || event.altKey) return;

    if (isOpen && (key === "Enter" || key === " ")) {
      event.preventDefault();
      choose(active);
      return;
    }
    if (isOpen && key === "Escape") {
      event.preventDefault();
      setActive(undefined);
      return;
    }

    const current = active ?? selected;
    const moves: Partial<Record<string, number>> = {
      ArrowLeft: current - 1,
      ArrowRight: current + 1,
      ArrowUp: current - columns,
      ArrowDown: current + columns,
      Home: options.findIndex((option) => !option.isDisabled),
      End: options.findLastIndex((option) => !option.isDisabled),
    };
    let target = moves[key];
    if (target !== undefined) {
      event.preventDefault();
      // The first arrow key only opens the list, as in a normal select.
      if (!isOpen && key.startsWith("Arrow")) target = selected;
    } else if (key.length === 1 && key !== " ") {
      target = findTyped(key, event.timeStamp);
    }
    const option = target === undefined ? undefined : options[target];
    if (option && !option.isDisabled) setActive(target);
  }

  return (
    <span ref={rootRef} className="inline-block align-middle md:relative">
      <button
        type="button"
        role="combobox"
        aria-label={label}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-controls={isOpen ? id : undefined}
        aria-activedescendant={isOpen ? `${id}-${active}` : undefined}
        className="plaster cursor-pointer touch-manipulation focus-visible:outline-ink"
        onClick={() => setActive(isOpen ? undefined : selected)}
        onKeyDown={handleKey}
        onBlur={() => setActive(undefined)}
      >
        <span className="flex min-h-11 items-center gap-2 rounded-md bg-paper px-2.5 py-1.25">
          {options[selected]?.name}
          <svg
            viewBox="0 0 14 10"
            aria-hidden="true"
            className={`w-3 shrink-0 fill-none stroke-line stroke-3 transition-transform md:w-3.5 ${isOpen ? "rotate-180" : ""}`}
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M2 2.5l5 5 5-5" />
          </svg>
        </span>
      </button>
      {isOpen && (
        <span
          ref={keepInView}
          id={id}
          role="listbox"
          aria-label={label}
          className={`absolute inset-x-0 z-20 mt-2.5 grid origin-top animate-open scroll-m-4 gap-1.5 rounded-[18px] border-3 border-edge bg-paper p-2.5 font-sans text-base font-semibold shadow-hard md:right-auto ${COLUMNS[columns]}`}
          // Keeps the focus on the button, which would otherwise close the list too early.
          onMouseDown={(event) => event.preventDefault()}
        >
          {options.map((option, index) => (
            <span
              key={option.value}
              id={`${id}-${index}`}
              role="option"
              aria-selected={index === selected}
              aria-disabled={option.isDisabled}
              className={`flex min-h-11 items-center gap-2 rounded-[10px] border-3 px-1.5 leading-tight ${option.icon ? "" : "justify-center"} ${index === active ? "border-line" : "border-transparent"} ${optionLook(option, index === selected, index === active)}`}
              onPointerMove={option.isDisabled ? undefined : () => setActive(index)}
              onClick={option.isDisabled ? undefined : () => choose(index)}
            >
              {option.icon}
              {option.name}
            </span>
          ))}
        </span>
      )}
    </span>
  );
}
