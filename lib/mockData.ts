export interface Instrument {
  symbol: string;
  name: string;
  category: "Forex" | "Commodities" | "Indices" | "Crypto";
  basePrice: number;
  spread: number;
  digits: number;
  contractSize: number;
  volatility: number;
}

export const INSTRUMENTS: Instrument[] = [
  { symbol: "EUR/USD", name: "Euro / US Dollar",      category: "Forex",       basePrice: 1.08234, spread: 0.00012, digits: 5, contractSize: 100000, volatility: 0.00015 },
  { symbol: "GBP/USD", name: "British Pound / Dollar",category: "Forex",       basePrice: 1.27015, spread: 0.00014, digits: 5, contractSize: 100000, volatility: 0.00018 },
  { symbol: "USD/JPY", name: "Dollar / Japanese Yen", category: "Forex",       basePrice: 149.852, spread: 0.013,   digits: 3, contractSize: 100000, volatility: 0.022   },
  { symbol: "AUD/USD", name: "Australian Dollar / USD",category: "Forex",      basePrice: 0.65340, spread: 0.00015, digits: 5, contractSize: 100000, volatility: 0.00014 },
  { symbol: "USD/CAD", name: "Dollar / Canadian Dollar",category: "Forex",     basePrice: 1.36220, spread: 0.00016, digits: 5, contractSize: 100000, volatility: 0.00013 },
  { symbol: "USD/CHF", name: "Dollar / Swiss Franc",  category: "Forex",       basePrice: 0.89420, spread: 0.00013, digits: 5, contractSize: 100000, volatility: 0.00012 },
  { symbol: "XAU/USD", name: "Gold / US Dollar",      category: "Commodities", basePrice: 2345.50, spread: 0.35,    digits: 2, contractSize: 100,     volatility: 0.45    },
  { symbol: "XAG/USD", name: "Silver / US Dollar",    category: "Commodities", basePrice: 29.842,  spread: 0.04,    digits: 3, contractSize: 5000,    volatility: 0.065   },
  { symbol: "US30",    name: "Dow Jones 30",           category: "Indices",     basePrice: 38450.0, spread: 1.8,     digits: 1, contractSize: 1,       volatility: 18.0    },
  { symbol: "NAS100",  name: "Nasdaq 100",             category: "Indices",     basePrice: 17820.0, spread: 1.5,     digits: 1, contractSize: 1,       volatility: 22.0    },
  { symbol: "BTC/USD",  name: "Bitcoin / US Dollar",   category: "Crypto",      basePrice: 62450.0,   spread: 25.0,       digits: 1, contractSize: 1,       volatility: 120.0    },
  { symbol: "ETH/USD",  name: "Ethereum / US Dollar",  category: "Crypto",      basePrice: 3125.50,   spread: 2.5,        digits: 2, contractSize: 1,       volatility: 8.5      },
  { symbol: "SOL/USD",  name: "Solana / US Dollar",    category: "Crypto",      basePrice: 170.00,    spread: 0.50,       digits: 2, contractSize: 1,       volatility: 0.8      },
  { symbol: "DOGE/USD", name: "Dogecoin / US Dollar",  category: "Crypto",      basePrice: 0.12000,   spread: 0.00030,    digits: 5, contractSize: 1,       volatility: 0.002    },
  { symbol: "PEPE/USD", name: "Pepe / US Dollar",      category: "Crypto",      basePrice: 0.0000108, spread: 0.0000002,  digits: 9, contractSize: 1000000, volatility: 0.0000015 },
  { symbol: "SHIB/USD", name: "Shiba Inu / US Dollar", category: "Crypto",      basePrice: 0.0000215, spread: 0.0000003,  digits: 9, contractSize: 1000000, volatility: 0.000002 },
];

export const FOREX_INSTRUMENTS = INSTRUMENTS.filter((i) => i.category !== "Crypto");
export const CRYPTO_INSTRUMENTS = INSTRUMENTS.filter((i) => i.category === "Crypto");

export const LEVERAGE_OPTIONS = [1, 10, 20, 50, 100, 200, 500];
export const LOT_OPTIONS = [0.01, 0.05, 0.1, 0.25, 0.5, 1.0, 2.0, 5.0];
export const CRYPTO_LOT_OPTIONS = [0.001, 0.01, 0.1, 1, 10, 100, 1000];

export const STARTING_BALANCE = 10000;

export function formatPrice(price: number, digits: number): string {
  return price.toFixed(digits);
}

export function formatCurrency(value: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}
