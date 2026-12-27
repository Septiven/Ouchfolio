# Ouchfolio

A playful "what if I'd bought crypto every month?" calculator. Change the amount, the coin and the start date in one sentence, and a bandaged coin reacts to what you missed. It is frontend only: no accounts, tracking or server, and every result has its own link to share.

Built with Next.js, React, TypeScript and Tailwind CSS. The chart and the mascot are hand-made SVG.

## Develop

This project uses Node.js 24 and pnpm. With [nvm](https://github.com/nvm-sh/nvm), set them up once:

```bash
nvm install
corepack enable pnpm
```

Then start the site:

```bash
pnpm install
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000).

## Structure

- `src/app/`: the page, layout, global styles, icons and the share image
- `src/components/`: the interface pieces. `calculator.tsx` puts them together
- `src/config/`: the site's name and description, and the coins with their colours
- `src/data/prices.ts`: the bundled prices, made by a script
- `src/lib/`: the calculations, dates, formatting and chart layout, with their tests
- `scripts/update-prices.ts`: rebuilds the price file
- `assets/`: the Titan One font for the share image, with its licence

## Share links

The amount, coin and start month live in the address, for example `/?amount=50&coin=btc&since=2018-01`. A link without a coin means Bitcoin. Values that make no sense fall back to the default, and values out of range move to the nearest allowed one.

## Update the prices

```bash
pnpm prices
```

This downloads the latest daily prices, keeps the one from the 1st of each month plus the newest one, and rewrites `src/data/prices.ts`. The dates on the page come from that file. The newest price is as recent as the source: Coin Metrics decides when to publish more.

## Add a coin

Add it to `src/config/coins.ts` with its Coin Metrics id, then run `pnpm prices`. The source needs a full `PriceUSD` history for it. Some big coins, such as Solana, do not have one.

## Check before committing

```bash
pnpm check
pnpm build
```

`pnpm check` runs ESLint, Prettier, TypeScript, Knip (which finds unused files, exports and packages) and the unit tests. `pnpm format` fixes the formatting.

## Credits

Prices come from [Coin Metrics](https://github.com/coinmetrics/data) under [CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/), which means the site must keep the credit and stay non-commercial. Fees, tax and inflation are left out. This is not financial advice.
