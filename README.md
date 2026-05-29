# Forex Trading Platform Demo

A modern, full-stack forex trading platform demo built with Next.js 14, TypeScript, and TradingView's Lightweight Charts. Features a professional trader dashboard with real-time charting, order management, portfolio tracking, and a polished marketing landing page.

## Features

### Landing Page
- Hero section with CTA
- Account types comparison
- Trust badges and social proof

### Trader Dashboard (`/trader`)
- **Live Charts** — Powered by TradingView's Lightweight Charts (candlestick + line)
- **Order Panel** — Buy/sell interface with order type selection
- **Watchlist** — Multi-pair currency tracker
- **Portfolio Bar** — Real-time balance and P&L overview
- **Trades Table** — Open and closed positions history
- **Dev Control Panel** — Tools for simulating market data

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 14 (App Router) |
| Language | TypeScript |
| Styling | Tailwind CSS |
| Charts | Lightweight Charts (TradingView) |
| Icons | Lucide React |
| Utilities | clsx, tailwind-merge |

## Project Structure

```
forex-demo/
├── app/
│   ├── page.tsx          # Landing page
│   ├── trader/
│   │   └── page.tsx      # Trader dashboard
│   └── api/              # API routes
├── components/
│   ├── landing/
│   │   ├── HeroSection.tsx
│   │   ├── AccountTypes.tsx
│   │   └── TrustBadges.tsx
│   └── trader/
│       ├── ChartArea.tsx
│       ├── OrderPanel.tsx
│       ├── Watchlist.tsx
│       ├── PortfolioBar.tsx
│       ├── TradesTable.tsx
│       └── DevControlPanel.tsx
├── context/
└── lib/
```

## Getting Started

```bash
git clone https://github.com/florencmuca166-gif/forex-demo
cd forex-demo
npm install
npm run dev
```

- Landing page: [http://localhost:3000](http://localhost:3000)
- Trader dashboard: [http://localhost:3000/trader](http://localhost:3000/trader)

## What This Demonstrates

- Full-stack Next.js with App Router and TypeScript
- Financial UI patterns — charts, order books, portfolio views
- Component-driven architecture with clean separation of concerns
- Responsive, professional UI with Tailwind CSS

## Author

**Florenc Muca** — Full-Stack Developer
- GitHub: [@florencmuca166-gif](https://github.com/florencmuca166-gif)
- Email: florencmuca166@gmail.com
