# FinFlow

FinFlow is an SDG 12 prototype for African small businesses. It focuses on responsible consumption and production: tracking waste and energy use, planning cleaner upgrades, and connecting measurable operational improvements to indicative capital pathways.

## What it includes

- Global context and aggregate benchmark indicators.
- A three-step business application for recording financial, energy, waste, and evidence baselines.
- A generator-savings simulator based on user-entered figures.
- An owner dashboard scoped to the active business record.
- A demo Operations Desk for application, evidence, and milestone review.

## Run locally

```sh
npm install
npm run dev
```

Run the production build and TypeScript checks with:

```sh
npm run build
```

## Prototype limitations

- Application and reviewer data are saved in browser storage; there is no production backend.
- The Operations Desk uses a client-side demo gate, not secure authentication.
- Simulator outputs are estimates, not guaranteed savings, credit decisions, or financing offers.
- FinFlow does not process applications with a lender or disburse funds.
- The current application workflow is localized to Nigeria and NGN. It is intended for a broader African small-business context, but country and currency localization is not yet implemented.
- `finflo.json` contains aggregate benchmark data, not individual business applications or evidence files.
