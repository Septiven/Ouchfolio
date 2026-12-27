interface CoinColors {
  face: string;
  /** The darker edge of the face. */
  shade: string;
  ring: string;
  /** The side of the coin. */
  rim: string;
}

interface CoinInfo {
  /** The Coin Metrics id, which also appears in shared links. */
  id: string;
  name: string;
  /** Stands in for a logo. */
  mark: string;
  colors: CoinColors;
}

/** The coins to choose from. */
export const COINS = [
  {
    id: "btc",
    name: "Bitcoin",
    mark: "B",
    colors: { face: "#f9bd3b", shade: "#e29a24", ring: "#d18a1c", rim: "#b9771c" },
  },
  {
    id: "eth",
    name: "Ethereum",
    mark: "E",
    colors: { face: "#b3b8f7", shade: "#929ae6", ring: "#8089d8", rim: "#6069b5" },
  },
  {
    id: "bnb",
    name: "BNB",
    mark: "N",
    colors: { face: "#d9ea6a", shade: "#bacd45", ring: "#a5b836", rim: "#82922a" },
  },
  {
    id: "xrp",
    name: "XRP",
    mark: "X",
    colors: { face: "#ccd5dc", shade: "#aebac4", ring: "#9ba9b4", rim: "#788792" },
  },
  {
    id: "doge",
    name: "Dogecoin",
    mark: "D",
    colors: { face: "#e0bd92", shade: "#c79f6e", ring: "#b58c5a", rim: "#916c40" },
  },
  {
    id: "ada",
    name: "Cardano",
    mark: "A",
    colors: { face: "#8fd3c4", shade: "#6cb8a7", ring: "#58a593", rim: "#3f8273" },
  },
  {
    id: "trx",
    name: "TRON",
    mark: "T",
    colors: { face: "#f7938a", shade: "#e0726a", ring: "#cc6159", rim: "#a4463f" },
  },
] as const satisfies readonly CoinInfo[];

export type Coin = (typeof COINS)[number];
export type CoinId = Coin["id"];

export function findCoin(id: string | null): Coin | undefined {
  return COINS.find((coin) => coin.id === id);
}
