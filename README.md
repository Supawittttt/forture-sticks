# Forture Sticks

Single-page React + TypeScript app for drawing a virtual fortune stick in a Thai-style fortune experience. The project is built with Vite and includes a small automated test suite with Vitest and Testing Library.

## Features

- Shake-to-draw interaction for revealing a random fortune
- Animated stick rise/fall sequence before the result appears
- Fortune modal with title, number, and full description
- Modal close flow with backdrop click and keyboard support
- Basic UI test coverage for the main fortune flow

## Tech Stack

- React 18
- TypeScript
- Vite 5
- Vitest
- Testing Library
- ESLint

## Getting Started

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

The default Vite dev server will print a local URL in the terminal, usually `http://localhost:5173`.

## Available Scripts

- `npm run dev` starts the local development server
- `npm run build` runs TypeScript compilation and creates a production build in `dist/`
- `npm run preview` serves the production build locally
- `npm run lint` runs ESLint
- `npm run test` runs the Vitest test suite
- `npm run test -- --run` runs tests once without watch mode

## Project Structure

```text
src/
  App.tsx                 Main UI and fortune flow
  App.css                 App-specific styling and animation rules
  hooks/useTimeoutQueue.ts Timeout scheduling helper for animation state changes
  App.test.tsx            UI tests for the fortune interaction
```

## Behavior Notes

- The app chooses a random fortune from an in-code list in [`src/App.tsx`](/Users/est/Repositorys/forture-sticks/src/App.tsx).
- Repeated clicks are ignored while a shake is already in progress.
- The result modal is shown after the shake and stick animation delays complete.

## Development Notes

- Build output is generated in `dist/`
- Installed packages are ignored through `.gitignore`
- Environment-specific files such as `.env.local` should not be committed
