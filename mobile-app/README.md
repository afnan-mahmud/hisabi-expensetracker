# টাকার হিসাব — React Native App

Bangladesh-specific daily money management mobile app built with Expo + React Native.

## Setup

```bash
npm install
```

`src/constants/index.js` ফাইলে `API_BASE_URL` আপনার backend server এর IP দিয়ে বদলান:

```js
export const API_BASE_URL = "http://192.168.1.X:5000/api"; // আপনার local IP
```

Production এ deploy করলে:
```js
export const API_BASE_URL = "https://your-server.com/api";
```

## Run

```bash
npx expo start        # QR code দিয়ে Expo Go app থেকে চালু করুন
npx expo start --android
npx expo start --ios
```

## Project Structure

```
src/
├── constants/          ← Colors, API URL, source list, professions
├── services/api.js     ← Axios instance with JWT interceptor
├── store/
│   ├── index.js        ← Redux store
│   └── slices/         ← authSlice, transactionSlice, categorySlice
├── screens/
│   ├── auth/           ← LoginScreen, SignupScreen
│   ├── main/           ← HomeScreen, AddTransactionScreen, TransactionsScreen, ProfileScreen
│   ├── reports/        ← ReportsScreen (pie chart, line chart, salary ratio)
│   └── loans/          ← LoansScreen (ঋণ ট্র্যাকার)
├── components/
│   └── common/         ← Button, Input, Card, SectionTitle, AmountBadge
├── navigation/         ← AppNavigator (stack + bottom tabs)
└── utils/helpers.js    ← formatBDT, formatDate, getDateRange
```

## Screen Flow

```
App start
  └── loadUser (SecureStore থেকে token)
       ├── Token নেই → AuthStack (Login / Signup)
       └── Token আছে → AppStack
             ├── Tab: হোম       → Dashboard + quick add
             ├── Tab: রিপোর্ট   → Pie chart, line chart, salary ratio
             ├── Tab: ঋণ         → পাওনা / দেনা tracker
             ├── Tab: প্রোফাইল  → Profile + budget ratio settings
             └── Modal: AddTransaction
```

## Key Features

- **JWT auto-refresh** — token expire হলে automatically নতুন token নেয়
- **Budget alert** — transaction যোগ করার সময় 80%/100% overspend হলে alert দেখায়
- **MFS source tagging** — bKash / Nagad / Rocket / Bank / Cash
- **Bangla UI** — সব label বাংলায়, BDT ৳ formatting
- **Offline cache** — AsyncStorage এ token store, SecureStore এ sensitive data
- **Pull to refresh** — সব screen এ pull-to-refresh কাজ করে
