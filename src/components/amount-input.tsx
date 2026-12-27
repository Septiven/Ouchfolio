import { useState } from "react";

import { formatWhole } from "@/lib/format";
import { MAX_AMOUNT } from "@/lib/scenario";

interface AmountInputProps {
  amount: number;
  onType: (amount: number) => void;
  onTypeEnd: () => void;
}

export function AmountInput({ amount, onType, onTypeEnd }: AmountInputProps) {
  /** What is being typed, which can be empty. Undefined when not typing. */
  const [draft, setDraft] = useState<string>();
  const text = draft ?? formatWhole(amount);

  function type(typed: string) {
    const digits = typed.replace(/\D/g, "");
    const next = Math.min(MAX_AMOUNT, Number(digits));
    setDraft(next ? String(next) : digits);
    if (next) onType(next);
  }

  return (
    <label className="plaster focus-within:outline-3 focus-within:outline-offset-4 focus-within:outline-ink">
      <span
        aria-hidden="true"
        className="flex items-center self-stretch rounded-l-md bg-paper pl-2"
      >
        $
      </span>
      <span className="inline-grid">
        {/* The hidden copy makes the field as wide as its text. */}
        <span
          aria-hidden="true"
          className="invisible col-start-1 row-start-1 pr-2.5 pl-px whitespace-pre"
        >
          {text || "0"}
        </span>
        <input
          className="col-start-1 row-start-1 min-h-11 w-0 min-w-full rounded-r-md bg-paper py-1.25 pl-px outline-none"
          aria-label="Dollars per month"
          inputMode="numeric"
          autoComplete="off"
          maxLength={6}
          value={text}
          onFocus={(event) => event.target.select()}
          onChange={(event) => type(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter") event.currentTarget.blur();
          }}
          onBlur={() => {
            setDraft(undefined);
            onTypeEnd();
          }}
        />
      </span>
    </label>
  );
}
