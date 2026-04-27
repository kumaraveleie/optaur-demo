/**
 * Mock fundamentals for top NIFTY 50 stocks.
 * Realistic-looking values per April 2026. For spec demo only — production
 * deployment requires NSE/BSE corporate disclosures or Refinitiv/Bloomberg subscription.
 */

export type Fundamentals = {
  symbol: string;
  name: string;
  sector: string;
  pe: number;
  sector_pe_avg: number;
  eps_growth_yoy: number;       // decimal, e.g. 0.12 = 12%
  revenue_growth_yoy: number;
  debt_to_equity: number;
};

export const FUNDAMENTALS: Record<string, Fundamentals> = {
  RELIANCE:   { symbol: 'RELIANCE',   name: 'Reliance Industries',   sector: 'Energy / Telecom',     pe: 18.2, sector_pe_avg: 22.8, eps_growth_yoy: 0.12,  revenue_growth_yoy: 0.08,  debt_to_equity: 0.42 },
  TCS:        { symbol: 'TCS',        name: 'Tata Consultancy',      sector: 'IT Services',          pe: 28.5, sector_pe_avg: 26.0, eps_growth_yoy: 0.09,  revenue_growth_yoy: 0.07,  debt_to_equity: 0.10 },
  HDFCBANK:   { symbol: 'HDFCBANK',   name: 'HDFC Bank',             sector: 'Private Bank',         pe: 19.4, sector_pe_avg: 16.5, eps_growth_yoy: 0.18,  revenue_growth_yoy: 0.14,  debt_to_equity: 0.95 },
  INFY:       { symbol: 'INFY',       name: 'Infosys',               sector: 'IT Services',          pe: 24.1, sector_pe_avg: 26.0, eps_growth_yoy: 0.06,  revenue_growth_yoy: 0.05,  debt_to_equity: 0.08 },
  ICICIBANK:  { symbol: 'ICICIBANK',  name: 'ICICI Bank',            sector: 'Private Bank',         pe: 17.8, sector_pe_avg: 16.5, eps_growth_yoy: 0.22,  revenue_growth_yoy: 0.15,  debt_to_equity: 1.10 },
  HINDUNILVR: { symbol: 'HINDUNILVR', name: 'Hindustan Unilever',    sector: 'FMCG',                 pe: 56.2, sector_pe_avg: 48.0, eps_growth_yoy: 0.05,  revenue_growth_yoy: 0.04,  debt_to_equity: 0.05 },
  ITC:        { symbol: 'ITC',        name: 'ITC',                   sector: 'FMCG',                 pe: 25.8, sector_pe_avg: 48.0, eps_growth_yoy: 0.11,  revenue_growth_yoy: 0.09,  debt_to_equity: 0.02 },
  LT:         { symbol: 'LT',         name: 'Larsen & Toubro',       sector: 'Construction',         pe: 31.4, sector_pe_avg: 28.0, eps_growth_yoy: 0.15,  revenue_growth_yoy: 0.12,  debt_to_equity: 0.95 },
  KOTAKBANK:  { symbol: 'KOTAKBANK',  name: 'Kotak Mahindra Bank',   sector: 'Private Bank',         pe: 22.1, sector_pe_avg: 16.5, eps_growth_yoy: 0.10,  revenue_growth_yoy: 0.08,  debt_to_equity: 1.20 },
  AXISBANK:   { symbol: 'AXISBANK',   name: 'Axis Bank',             sector: 'Private Bank',         pe: 14.2, sector_pe_avg: 16.5, eps_growth_yoy: 0.25,  revenue_growth_yoy: 0.18,  debt_to_equity: 1.05 },
  SBIN:       { symbol: 'SBIN',       name: 'State Bank of India',   sector: 'PSU Bank',             pe: 11.2, sector_pe_avg: 9.5,  eps_growth_yoy: 0.20,  revenue_growth_yoy: 0.13,  debt_to_equity: 1.55 },
  BHARTIARTL: { symbol: 'BHARTIARTL', name: 'Bharti Airtel',         sector: 'Telecom',              pe: 41.5, sector_pe_avg: 35.0, eps_growth_yoy: 0.28,  revenue_growth_yoy: 0.16,  debt_to_equity: 1.85 },
  ASIANPAINT: { symbol: 'ASIANPAINT', name: 'Asian Paints',          sector: 'Paints',               pe: 52.8, sector_pe_avg: 45.0, eps_growth_yoy: 0.04,  revenue_growth_yoy: 0.06,  debt_to_equity: 0.08 },
  MARUTI:     { symbol: 'MARUTI',     name: 'Maruti Suzuki',         sector: 'Automotive',           pe: 27.9, sector_pe_avg: 24.0, eps_growth_yoy: 0.13,  revenue_growth_yoy: 0.10,  debt_to_equity: 0.02 },
  BAJFINANCE: { symbol: 'BAJFINANCE', name: 'Bajaj Finance',         sector: 'NBFC',                 pe: 32.1, sector_pe_avg: 22.0, eps_growth_yoy: 0.16,  revenue_growth_yoy: 0.20,  debt_to_equity: 3.80 },
  HCLTECH:    { symbol: 'HCLTECH',    name: 'HCL Technologies',      sector: 'IT Services',          pe: 23.4, sector_pe_avg: 26.0, eps_growth_yoy: 0.08,  revenue_growth_yoy: 0.06,  debt_to_equity: 0.07 },
  WIPRO:      { symbol: 'WIPRO',      name: 'Wipro',                 sector: 'IT Services',          pe: 21.8, sector_pe_avg: 26.0, eps_growth_yoy: 0.04,  revenue_growth_yoy: 0.03,  debt_to_equity: 0.20 },
  ULTRACEMCO: { symbol: 'ULTRACEMCO', name: 'UltraTech Cement',      sector: 'Cement',               pe: 35.2, sector_pe_avg: 30.0, eps_growth_yoy: 0.14,  revenue_growth_yoy: 0.11,  debt_to_equity: 0.35 },
  TITAN:      { symbol: 'TITAN',      name: 'Titan Company',         sector: 'Consumer Discretionary', pe: 75.4, sector_pe_avg: 50.0, eps_growth_yoy: 0.22, revenue_growth_yoy: 0.20, debt_to_equity: 0.45 },
  SUNPHARMA:  { symbol: 'SUNPHARMA',  name: 'Sun Pharmaceutical',    sector: 'Pharma',               pe: 30.5, sector_pe_avg: 28.0, eps_growth_yoy: 0.13,  revenue_growth_yoy: 0.10,  debt_to_equity: 0.12 },
  POWERGRID:  { symbol: 'POWERGRID',  name: 'Power Grid Corp',       sector: 'Power',                pe: 14.8, sector_pe_avg: 16.0, eps_growth_yoy: 0.07,  revenue_growth_yoy: 0.05,  debt_to_equity: 1.65 },
  NTPC:       { symbol: 'NTPC',       name: 'NTPC',                  sector: 'Power',                pe: 12.4, sector_pe_avg: 16.0, eps_growth_yoy: 0.09,  revenue_growth_yoy: 0.06,  debt_to_equity: 1.35 },
  TATAMOTORS: { symbol: 'TATAMOTORS', name: 'Tata Motors',           sector: 'Automotive',           pe: 16.8, sector_pe_avg: 24.0, eps_growth_yoy: 0.42,  revenue_growth_yoy: 0.18,  debt_to_equity: 1.45 },
  ONGC:       { symbol: 'ONGC',       name: 'ONGC',                  sector: 'Oil & Gas',            pe: 8.2,  sector_pe_avg: 12.5, eps_growth_yoy: -0.05, revenue_growth_yoy: 0.02,  debt_to_equity: 0.55 },
  COALINDIA:  { symbol: 'COALINDIA',  name: 'Coal India',            sector: 'Mining',               pe: 7.4,  sector_pe_avg: 10.0, eps_growth_yoy: 0.18,  revenue_growth_yoy: 0.08,  debt_to_equity: 0.05 },
  INDUSINDBK: { symbol: 'INDUSINDBK', name: 'IndusInd Bank',         sector: 'Private Bank',         pe: 12.5, sector_pe_avg: 16.5, eps_growth_yoy: 0.18,  revenue_growth_yoy: 0.16,  debt_to_equity: 1.40 },
  ADANIPORTS: { symbol: 'ADANIPORTS', name: 'Adani Ports',           sector: 'Infrastructure',       pe: 28.4, sector_pe_avg: 25.0, eps_growth_yoy: 0.14,  revenue_growth_yoy: 0.13,  debt_to_equity: 0.90 },
  M_M:        { symbol: 'M_M',        name: 'Mahindra & Mahindra',   sector: 'Automotive',           pe: 26.1, sector_pe_avg: 24.0, eps_growth_yoy: 0.18,  revenue_growth_yoy: 0.15,  debt_to_equity: 0.55 },
  JSWSTEEL:   { symbol: 'JSWSTEEL',   name: 'JSW Steel',             sector: 'Steel',                pe: 19.8, sector_pe_avg: 18.0, eps_growth_yoy: 0.08,  revenue_growth_yoy: 0.07,  debt_to_equity: 1.25 },
  TECHM:      { symbol: 'TECHM',      name: 'Tech Mahindra',         sector: 'IT Services',          pe: 26.7, sector_pe_avg: 26.0, eps_growth_yoy: 0.05,  revenue_growth_yoy: 0.04,  debt_to_equity: 0.10 },
};

export function getFundamentals(symbol: string): Fundamentals | undefined {
  return FUNDAMENTALS[symbol.toUpperCase()];
}

export function listSymbols(): string[] {
  return Object.keys(FUNDAMENTALS);
}
