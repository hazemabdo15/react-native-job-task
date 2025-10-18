# React Native Store App - Implementation Plan

## Project Overview

A 3-screen React Native app with authentication, auto-lock security, product browsing, and offline-first architecture.

## Tech Stack Setup

- **React Native** (latest stable)
- **TypeScript** (strict mode)
- **React Navigation** (v6+) - Bottom Tabs + Stack
- **React Query** (v5) - Data fetching & caching
- **MMKV** - Fast key-value storage
- **Redux Toolkit** - Auth & lock state management
- **React Native Biometrics** - Biometric authentication
- **NetInfo** - Network connectivity detection

---

## Architecture & Folder Structure

```
src/
├── api/
│   ├── client.ts           # Axios instance with interceptors
│   ├── auth.ts             # Auth endpoints
│   └── products.ts         # Product endpoints
├── store/
│   ├── index.ts            # Redux store config
│   ├── slices/
│   │   ├── authSlice.ts    # Auth state, token, user, superadmin
│   │   └── lockSlice.ts    # Lock state, last activity
│   └── persistConfig.ts    # MMKV persistence setup
├── hooks/
│   ├── useAuth.ts          # Auth operations
│   ├── useBiometrics.ts    # Biometric operations
│   ├── useAutoLock.ts      # Inactivity & background detection
│   └── useNetworkStatus.ts # Online/offline detection
├── screens/
│   ├── LoginScreen.tsx
│   ├── AllProductsScreen.tsx
│   └── CategoryScreen.tsx
├── components/
│   ├── LockOverlay.tsx     # Biometric unlock modal
│   ├── ProductCard.tsx     # Product item display
│   ├── OfflineBanner.tsx   # Network status indicator
│   └── DeleteButton.tsx    # Superadmin delete action
├── navigation/
│   ├── AppNavigator.tsx    # Root navigator
│   ├── AuthNavigator.tsx   # Auth stack
│   └── MainNavigator.tsx   # Bottom tabs
├── utils/
│   ├── mmkv.ts             # MMKV instance
│   ├── queryClient.ts      # React Query config + MMKV persistence
│   └── constants.ts        # API URLs, timeouts, etc.
└── types/
    ├── auth.ts
    ├── product.ts
    └── navigation.ts
```

---

## Implementation Plan by Feature

### **Phase 1: Core Setup (Foundation)**

#### 1.1 Initialize Project

- Create React Native project with TypeScript
- Install all dependencies
- Configure TypeScript (strict mode)
- Setup ESLint + Prettier

#### 1.2 MMKV Setup

- Create MMKV instance in `utils/mmkv.ts`
- Create storage adapter for Redux persist
- Create storage adapter for React Query persist

#### 1.3 Redux Store

- **authSlice**:
  - State: `token`, `user`, `isAuthenticated`, `isSuperadmin`
  - Actions: `setCredentials`, `logout`, `setSuperadmin`
- **lockSlice**:
  - State: `isLocked`, `lastActivityTime`
  - Actions: `lockApp`, `unlockApp`, `updateActivity`
- Configure Redux Toolkit with MMKV persistence
- Setup store with proper TypeScript typing

#### 1.4 React Query Setup

- Create `queryClient` with MMKV persister
- Configure default options (staleTime, cacheTime, retry)
- Setup query key factory pattern
- Implement persistence plugin for offline access

---

### **Phase 2: Authentication System**

#### 2.1 API Client

- Create Axios instance with base URL
- Add request interceptor to attach token
- Add response interceptor for 401 handling
- Type all API responses

#### 2.2 Auth API Functions

- `login(username, password)` → POST /auth/login
- `getMe()` → GET /auth/me
- Store token in Redux + MMKV on successful login

#### 2.3 Login Screen

- Form with username/password inputs
- Submit handler calling login API
- Loading state during authentication
- Error handling and display
- Navigate to main app on success
- Store token in Redux and persist via MMKV

#### 2.4 Session Restoration

- Check for token in MMKV on app launch
- If token exists:
  - Validate with GET /auth/me
  - Show biometric unlock modal
  - On success, restore user state
- If no token or invalid, show Login Screen

#### 2.5 Superadmin Logic

- Add hardcoded superadmin username in constants
- Set `isSuperadmin` flag in Redux when username matches
- Conditionally render delete buttons based on this flag

#### 2.6 Sign Out

- Create sign out button in bottom tab bar
- Clear Redux auth state
- Clear MMKV persisted data (or just token)
- Navigate to Login Screen

---

### **Phase 3: Auto-Lock & Biometric Security**

#### 3.1 Biometrics Setup

- Install `react-native-biometrics` library
- Create `useBiometrics` hook:
  - Check biometric availability
  - Trigger biometric prompt
  - Handle success/failure
  - Fallback to password input

#### 3.2 Auto-Lock Implementation

- Create `useAutoLock` hook:
  - Track user interactions (touches, scrolls)
  - Update `lastActivityTime` in Redux
  - Use `setInterval` to check if 10s elapsed
  - Lock app when threshold reached
- App state listener:
  - Listen to `AppState` changes
  - Lock app when going to background
  - Show biometric unlock when returning to foreground

#### 3.3 Lock Overlay Component

- Full-screen modal covering entire app
- Triggered when `isLocked` state is true
- Show biometric prompt automatically
- If biometrics fail/unavailable:
  - Show password input field
  - Validate against stored password or token
- Block all interactions until unlocked
- Can appear over any screen

#### 3.4 Integration

- Wrap main navigator with lock overlay
- Connect lock state to Redux
- Ensure lock persists across screen changes

---

### **Phase 4: Products Data Layer**

#### 4.1 Product API Functions

- `getAllProducts()` → GET /products
- `getCategories()` → GET /products/categories
- `getProductsByCategory(category)` → GET /products/category/{category}
- `deleteProduct(id)` → DELETE /products/{id}
- Type all responses properly

#### 4.2 React Query Hooks

- `useProducts()` - Fetch all products
- `useCategories()` - Fetch categories list
- `useCategoryProducts(category)` - Fetch filtered products
- `useDeleteProduct()` - Mutation for delete
- Configure each with:
  - Appropriate staleTime (e.g., 5 minutes)
  - CacheTime for offline availability
  - onSuccess/onError handlers

#### 4.3 Query Cache Persistence

- Configure React Query persister with MMKV
- Hydrate cache on app launch
- Ensure cached data available offline
- Test cold start performance

---

### **Phase 5: UI Screens**

#### 5.1 All Products Screen

- Use `useProducts()` hook
- FlatList rendering:
  - Product title
  - Thumbnail image
  - Delete button (if superadmin)
- Pull-to-refresh functionality
- Loading states (skeleton or spinner)
- Empty state handling
- Optimistic update on delete:
  - Remove from UI immediately
  - Call delete mutation
  - Handle deletion (simulated, shows isDeleted)

#### 5.2 Category Screen

- Choose one category (e.g., "smartphones")
- Use `useCategoryProducts(category)` hook
- Same FlatList UI as All Products
- Pull-to-refresh
- Loading/empty states
- No delete functionality (or include if superadmin, per requirements)

#### 5.3 Product Card Component

- Reusable component for both screens
- Display: thumbnail, title
- Conditionally render delete button
- Handle delete action with confirmation
- Optimistic UI update

#### 5.4 Offline Banner

- Use `useNetworkStatus` hook with NetInfo
- Show banner at top when offline
- Simple design (e.g., yellow/gray banner)
- Auto-hide when back online

---

### **Phase 6: Navigation Structure**

#### 6.1 Navigation Setup

- **Auth Stack**: Login Screen only
- **Main Bottom Tabs**:
  - Tab 1: "All Products" → AllProductsScreen
  - Tab 2: "Category" → CategoryScreen (e.g., Smartphones)
  - Tab 3: "Sign Out" → Not a screen, just action button
- Configure tab bar with icons (optional) and labels

#### 6.2 Navigation Logic

- Root navigator checks auth state:
  - If `!isAuthenticated` → Show Auth Stack
  - If `isAuthenticated && !isLocked` → Show Main Tabs
  - If `isLocked` → Show Lock Overlay over Main Tabs
- Deep linking setup (optional but good practice)

#### 6.3 Sign Out Tab

- Configure tab bar button as action
- On press: dispatch logout, navigate to auth

---

### **Phase 7: Polish & Testing**

#### 7.1 Error Handling

- API error boundaries
- Toast notifications for errors (optional)
- Retry buttons for failed queries
- Handle network errors gracefully

#### 7.2 Loading States

- Skeleton loaders for lists
- Spinner for authentication
- Pull-to-refresh indicators
- Optimistic updates feedback

#### 7.3 Design System

- Define color palette (light theme minimum)
- Typography scale
- Spacing system
- Consistent button styles
- Modern UI components (cards, shadows)

#### 7.4 Testing Strategy (Bonus)

- Unit tests for Redux slices
- Unit tests for API functions
- Integration tests for hooks
- E2E tests for critical flows:
  - Login → View products → Lock → Unlock
  - Delete product as superadmin

---

## Implementation Order (Day-by-Day)

### Day 1: Foundation

1. Project setup + dependencies
2. MMKV configuration
3. Redux store with auth & lock slices
4. React Query setup with persistence
5. API client with interceptors

### Day 2: Authentication

1. Auth API functions
2. Login screen UI + logic
3. Session restoration
4. Superadmin detection
5. Sign out functionality

### Day 3: Security

1. Biometrics library integration
2. Auto-lock hook with timer
3. AppState background detection
4. Lock overlay component
5. Integration testing of lock flow

### Day 4: Products & UI

1. Products API functions
2. React Query hooks for products
3. All Products screen with FlatList
4. Category screen (pick one category)
5. Product card component
6. Delete functionality for superadmin

### Day 5: Polish

1. Offline banner with NetInfo
2. Pull-to-refresh on both screens
3. Error handling and loading states
4. Navigation polish
5. Design system refinement
6. Testing critical flows

---

## Key Implementation Notes

### Auto-Lock Logic

```typescript
// In useAutoLock hook
- Track touches globally with TouchableWithoutFeedback wrapper
- Set lastActivityTime in Redux on every touch
- useEffect with interval checking if current time - lastActivityTime > 10s
- If true, dispatch lockApp()
- AppState listener: if 'background', dispatch lockApp()
```

### Biometric Unlock Flow

```typescript
// When isLocked becomes true
1. Show LockOverlay
2. Auto-trigger biometric prompt
3. On success: dispatch unlockApp()
4. On failure: show password input
5. Validate password against stored credential
```

### Offline Persistence

```typescript
// React Query persister
- Use createSyncStoragePersister with MMKV
- Configure with buster for cache invalidation
- Hydrate on app mount
- Cached queries available even offline
```

### Superadmin Delete

```typescript
// In Redux or constants
const SUPERADMIN_USERNAME = "emilys"; // Example

// In component
const isSuperadmin = useSelector(
  (state) => state.auth.user?.username === SUPERADMIN_USERNAME
);

// Render delete button conditionally
{
  isSuperadmin && <DeleteButton onPress={handleDelete} />;
}
```

---

## Critical Requirements Checklist

✅ **Auth**

- Login via DummyJSON
- Token storage with MMKV
- Session restoration with /auth/me
- Biometric shown if token exists
- Superadmin designation
- Sign out clears session

✅ **Auto-Lock**

- Locks after 10s inactivity
- Locks on background
- Lock overlay obscures content

✅ **Biometrics**

- Biometric unlock works
- Password fallback available

✅ **Products**

- All Products screen with list
- Pull-to-refresh
- One specific category screen
- Offline banner when disconnected

✅ **Superadmin**

- Delete button shown for superadmin
- Delete updates UI (simulated)

✅ **Caching**

- React Query for all reads
- MMKV persistence
- Instant cached lists on cold start
- Available offline

✅ **Tech Stack**

- React Native ✓
- TypeScript ✓
- React Navigation ✓
- React Query ✓
- MMKV ✓
- Redux Toolkit ✓

---

This plan covers all must-have requirements systematically. Each phase builds on the previous, ensuring a solid foundation before adding complexity. The 5-day timeline is aggressive but achievable with focused execution.
