![SD-Xpences: personal expense tracker](poster.png)

# SD-Xpences

A personal expense tracker in BDT, built with HTML, CSS and JavaScript, using Firebase and hosted on Vercel.

Developed by **Shuvro Deb**.

Live app: <https://sd-xpences.vercel.app>

## Features
- Expenses, income and transfers across Cash, bKash and other wallets
- bKash charge calculator
- Categories, tags and split bills
- Budgets, savings goals, lent and borrowed
- History, calendar, filters and reports
- JSON backup and CSV import/export
- Installable on a phone, with offline support and dark and light themes

## Setup
1. Create a Firebase project, enable Google sign-in and create a Firestore database.
2. Put your own Firebase web config at the top of `app.js`.
3. Put your user UID in `firestore.rules`, then paste the rules into the Firebase console and publish.
4. Deploy to Vercel and add the domain under Authentication > Settings > Authorized domains.

## Security
The Firebase web API key identifies the project and is not a password. Data is protected by sign-in and Firestore rules.

## License
All rights reserved.
