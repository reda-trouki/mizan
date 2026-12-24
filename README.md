# Mizan

Habit tracker built with Expo SDK 58, Expo Router and Uniwind (Tailwind v4 for React Native).

<img src="/docs/images/mizan-app.png" alt="app screens" />

## Run

Needs Node 22.13 or newer.

```bash
npm install
npx expo start
```

Scan the QR code with Expo Go. It must be an Expo Go version that supports SDK 58.

`npm run typecheck` checks types. `npm test` runs the streak, date and reminder tests.

## Layout

```
src/app/         screens (Today, Insights, Routines, Profile) and root layout
src/components/  cards, sheets, routine runner, tab bar, icons
src/store/       app state and overlay/toast state
src/lib/         dates, streaks, sample data, storage, reminders, backup
src/global.css   Uniwind theme: light and dark colors, fonts
```

## How it behaves

- Data is stored on the device. There is no account or server.
- The first launch loads the sample habits from the design. Profile > Reset erases them.
- A streak counts completed scheduled days. Rest days and unscheduled days don't break it.
- Reminders are local notifications. Expo Go on Android has limits, so test them in a
  development build (`npx expo run:android` or `npx expo run:ios`). iOS allows 64 pending
  reminders per app; extras are dropped.

<!-- ## Before publishing

Change `com.example.mizan` in `app.json` to your own identifier and replace the icons in `assets/`. -->
