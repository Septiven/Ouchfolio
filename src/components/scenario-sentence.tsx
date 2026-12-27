import { AmountInput } from "@/components/amount-input";
import { CoinBadge } from "@/components/coin-badge";
import { Picker } from "@/components/picker";
import { COINS } from "@/config/coins";
import { PRICES } from "@/data/prices";
import { MONTH_NAMES, monthAt, monthIndex } from "@/lib/calendar";
import { clampStart, LAST_START, type Scenario } from "@/lib/scenario";

const COIN_OPTIONS = COINS.map((coin) => ({
  value: coin.id,
  name: coin.name,
  icon: <CoinBadge coin={coin} />,
}));
const FIRST_YEAR = monthAt(0).year;
const YEARS = Array.from(
  { length: monthAt(LAST_START).year - FIRST_YEAR + 1 },
  (_, index) => FIRST_YEAR + index,
);

interface ScenarioSentenceProps {
  scenario: Scenario;
  /** Called for a finished choice. Its start can be a month without prices. */
  onChange: (scenario: Scenario) => void;
  /** Called on every keystroke in the amount. */
  onType: (scenario: Scenario) => void;
  onTypeEnd: () => void;
}

export function ScenarioSentence({ scenario, onChange, onType, onTypeEnd }: ScenarioSentenceProps) {
  const { coin, start } = scenario;
  const { year, month } = monthAt(start);
  const firstYear = monthAt(PRICES[coin].first).year;

  const years = YEARS.map((value) => ({
    value,
    name: String(value),
    isDisabled: value < firstYear,
  }));
  const months = MONTH_NAMES.map((name, value) => {
    const index = monthIndex({ year, month: value });
    return { value, name, isDisabled: index !== clampStart(coin, index) };
  });

  return (
    <h1 className="relative font-display text-[clamp(29px,4.1vw,48px)] leading-[1.62] md:leading-normal">
      If I&apos;d put{" "}
      <AmountInput
        amount={scenario.amount}
        onType={(amount) => onType({ ...scenario, amount })}
        onTypeEnd={onTypeEnd}
      />{" "}
      a month into{" "}
      <Picker
        label="Coin"
        value={coin}
        options={COIN_OPTIONS}
        columns={2}
        onChange={(value) => onChange({ ...scenario, coin: value })}
      />{" "}
      since{" "}
      <Picker
        label="Start month"
        value={month}
        options={months}
        columns={3}
        onChange={(value) => onChange({ ...scenario, start: monthIndex({ year, month: value }) })}
      />{" "}
      <Picker
        label="Start year"
        value={year}
        options={years}
        columns={4}
        onChange={(value) => onChange({ ...scenario, start: monthIndex({ year: value, month }) })}
      />
    </h1>
  );
}
