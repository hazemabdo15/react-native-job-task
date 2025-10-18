# my-app

## Setup & run

1. Install dependencies

```bash
npm install
```

2. Start the Expo dev server

```bash
npx expo start
```

Notes:

- Primary scripts are in `package.json`.
- The app bootstrap (Redux + React Query persistence) runs from `app/_layout.tsx` and `src/utils/queryClient.ts`.
- TypeScript config: `tsconfig.json`.

## Chosen category for the Specific Category screen

Chosen category: **smartphones**

Rationale: `smartphones` maps to the Demo API category used throughout the app and demonstrates filtering, images, and details.

Relevant files:

- `src/screens/CategoryScreen.tsx`
- `src/hooks/useProducts.ts`

## Superadmin user

Chosen superadmin username: **emilys**

- Defined in `src/utils/constants.ts` and used in `src/store/slices/authSlice.ts` to enable delete controls for products.

## Trade-offs & "If I had more time"

Trade-offs made:

- Simple password fallback for lock screen instead of a secure local password store.
- Minimal error UI and no centralized toast system to keep the demo focused.
- Optimistic deletion has basic rollback logic; not exhaustive for conflict resolution.

If I had more time:

- Improve offline mutation sync and conflict resolution with more advanced React Query persistence options.
- Add accessibility improvements and localization support.
- Add Dark Mode support throughout the app.
- Improve the UI/UX with animations and better styling.
