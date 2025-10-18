# Store App Implementation Guide

## Overview

This Expo + React Native application delivers a three-screen store experience with secure authentication, auto-locking, product browsing, offline-ready data, and superadmin controls. The codebase follows the implementation plan in `plan.md`, and all core requirements are live: login, biometric unlock with password fallback, products list, category filter, offline banner, optimistic deletes, and persistent caching.

## Tech Stack

- **Expo Router** for project scaffolding and entry management
- **React Navigation v6** (stack + bottom tabs) for screen flow
- **Redux Toolkit** with **redux-persist** and **MMKV** for auth and lock state
- **@tanstack/react-query v5** with MMKV-backed persistence for data caching
- **Axios** for HTTP requests against DummyJSON
- **React Native Biometrics** plus custom inactivity tracking for security
- **NetInfo** for connectivity awareness shown via an offline banner
- **TypeScript** (strict) with Expo's bundler module resolution

## Current Project Structure

```
app/
  _layout.tsx              # Wraps app with Redux + React Query providers
  index.tsx                # Entrypoint routing into AppNavigator
src/
  api/
    client.ts              # Axios instance with auth header + 401 handling
    auth.ts                # login + getMe calls
    products.ts            # products endpoints
  components/
    DeleteButton.tsx       # Superadmin delete CTA with spinner
    LockOverlay.tsx        # Full-screen biometric/password unlock modal
    OfflineBanner.tsx      # NetInfo-driven offline indicator
    ProductCard.tsx        # Reusable product row
    theme.ts               # Central color palette
  hooks/
    useAuth.ts             # Login/logout/session validation hooks
    useAutoLock.ts         # Inactivity + app state auto-lock logic
    useBiometrics.ts       # Biometrics availability + prompt
    useNetworkStatus.ts    # NetInfo wrapper used by OfflineBanner
    useProducts.ts         # React Query hooks + optimistic deletes
  navigation/
    AppNavigator.tsx       # Chooses auth vs main flow + lock overlay
    AuthNavigator.tsx      # Login stack
    MainNavigator.tsx      # Bottom tabs with icons + sign-out tab
  screens/
    LoginScreen.tsx        # Username/password form
    AllProductsScreen.tsx  # FlatList of all products
    CategoryScreen.tsx     # Category chips + filtered products
  store/
    index.ts               # Re-export of store hooks/types
    persistConfig.ts       # Root persist configuration
    slices/
      authSlice.ts         # Auth reducer with superadmin detection
      lockSlice.ts         # Lock reducer managing inactivity state
    store.ts               # Redux store + persistor wiring
    storeHooks.ts          # Typed hooks
  types/
    auth.ts                # Auth-related type definitions
    navigation.ts          # Navigator param lists
    product.ts             # Product + category types
  utils/
    constants.ts           # Timeouts, URLs, keys
    mmkv.ts                # Shared MMKV storage adapters
    queryClient.ts         # React Query client + persistence bootstrap
plan.md                    # Original implementation roadmap
guide.md                   # This document
```

## Runtime Flow

1. `app/_layout.tsx` mounts Redux, redux-persist, and the React Query provider (with persistence bootstrapped once).
2. `app/index.tsx` renders `AppNavigator`, the root navigation flow.
3. `AppNavigator` checks Redux auth state:
   - Not authenticated: show `AuthNavigator` (login stack).
   - Authenticated: show `MainNavigator` (tabbed experience).
   - Regardless of route, `LockOverlay` sits above the tree to guard content when the app locks.
4. `AutoLockBoundary` wraps content to record user touches, powering inactivity detection via `useAutoLock`.

## State Management & Persistence

- Redux combines `auth` and `lock` slices. `store/store.ts` applies the persisted reducer defined in `persistConfig.ts`, using the MMKV-based `reduxStorage` adapter.
- `authSlice` stores tokens, user profile, authentication flag, and resolves the superadmin flag by comparing the username to `SUPERADMIN_USERNAME` (from `utils/constants.ts`).
- `lockSlice` maintains `isLocked` and `lastActivityTime`. Actions include `lockApp`, `unlockApp`, and `updateActivity`.
- `useAuth` hook dispatches `setCredentials`, `clearCredentials`, and `updateUser` while synchronizing with React Query caches. Successful login and logout actions explicitly unlock the app.

## Auto-Lock & Biometrics

- `useAutoLock` watches touches (captured by `AutoLockBoundary`) and app state changes. If inactivity exceeds `AUTO_LOCK_TIMEOUT_MS` or the app backgrounds, it dispatches `lockApp`.
- `useBiometrics` wraps `react-native-biometrics` to report device capability and prompt for auth.
- `LockOverlay` listens to `lock` and `auth` state. When locked:
  - Automatically triggers biometrics if available.
  - Provides a password fallback (retries `login` with stored username to re-issue credentials).
  - Allows a sign-out to discard the session entirely.

## Data Layer & React Query

- `api/client.ts` sets the Axios base URL (`API_BASE_URL`) and attaches the auth token for each request. A 401 response clears credentials to force relogin.
- `queryClient.ts` configures sensible defaults (5 min stale, 1 hr cache) and registers focus/online handlers using `AppState` + `NetInfo`.
- Persistence is enabled through `createSyncStoragePersister` backed by the same MMKV storage, keeping queries available offline.
- `useProducts` exposes:
  - `useProducts` (all products list)
  - `useCategories` (normalized categories with slug/name)
  - `useCategoryProducts` (category-specific list)
  - `useDeleteProduct` (mutation with optimistic updates across all cached lists)

## Authentication Flow

1. User enters credentials on `LoginScreen` and submits.
2. `useAuth.login` calls `api/auth.login`, then stores tokens/user in Redux and invalidates the `auth.me` query.
3. On app start (or resume) `useSessionValidation` fetches `/auth/me` when a token exists to sync user data, otherwise it clears the session.
4. Superadmin detection flips `isSuperadmin` for `emilys`, unlocking delete controls.
5. `logout` clears Redux state, invalidates caches, and ensures the app unlocks immediately.

## Product Experience

- `AllProductsScreen` lists all items via `useProducts`. Deletes are optimistic for superadmins and revert if the API call fails.
- `CategoryScreen` fetches normalized category metadata, renders horizontal chips (highlighting the selected slug), and filters products via `useCategoryProducts`.
- `ProductCard` encapsulates the display (thumbnail, brand, price) with optional `DeleteButton`.
- `OfflineBanner` sits at the top of each list, showing whenever `useNetworkStatus` reports offline state.

## Navigation

- `AuthNavigator` is a single-screen stack for `LoginScreen`.
- `MainNavigator` is a bottom tab navigator with Ionicons:
  - **AllProducts** (`pricetags` icon)
  - **Category** (`grid` icon)
  - **Sign Out** (`log-out` icon) – intercepts tab press to confirm logout.
- `NavigationIndependentTree` in `AppNavigator` prevents conflicts with Expo Router’s own container while sheltering the custom tree.

## Offline & Caching Behavior

- MMKV persistence keeps both Redux state and React Query caches between sessions.
- `QUERY_CACHE_BUSTER` provides a versioned cache key so stale persisted data can be invalidated en masse.
- When offline, list data remains visible thanks to persisted caches, and `OfflineBanner` communicates connectivity loss.

## Running the App

1. Install dependencies (already done in the workspace):
   ```bash
   npm install
   ```
2. Start the Expo dev server:
   ```bash
   npx expo start
   ```
3. Launch on device/emulator or web via Expo’s CLI.
4. Test critical flows:
   - Login with DummyJSON credentials (e.g., `emilys` / `emilyspass`).
   - Allow the app to idle for >10 seconds to trigger the lock overlay.
   - Use biometrics (if available) or password fallback to unlock.
   - Explore All Products & Category tabs; delete products as a superadmin.
   - Toggle network (or enable airplane mode) to see cached data and the offline banner.

## Extensibility Notes

- Additional tabs or screens can plug into `MainNavigator`; reuse `useProducts` hooks for new filters.
- To add more secure flows, extend `lockSlice` or `useAutoLock` (e.g., custom timeout durations stored per user).
- React Query keys (`productKeys` / `authKeys`) centralize cache management, making it straightforward to prefetch or hydrate new queries.
- For more granular persisting, update `persistConfig` or set up `redux-persist` transforms targeting new slices.

This guide should provide the big picture for how the modules interact and how the app enforces authentication, security, offline caching, and product management in a cohesive architecture.
