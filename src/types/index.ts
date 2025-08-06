export interface TokenInfo {
  lpSignature: string;
  creator: string;
  timestamp: string;
  baseInfo: {
    baseAddress: string;
    baseDecimals: number;
    baseLpAmount: number;
  };
  quoteInfo: {
    quoteAddress: string;
    quoteDecimals: number;
    quoteLpAmount: number;
  };
  logs: string[];
}

export interface RugCheckResult {
  tokenProgram: string;
  tokenType: string;
  risks: Risk[];
  score: number;
}

export interface Risk {
  name: string;
  value: string;
  description: string;
  score: number;
  level: 'warn' | 'danger';
}

export interface TokenWithRugCheck extends TokenInfo {
  rugCheckResult?: RugCheckResult;
}

export interface SnipeResult {
  success: boolean;
  transactionSignature?: string;
  error?: string;
  amount?: number;
  price?: number;
}

export interface MonitorConfig {
  enableRugCheck: boolean;
  enableSnipe: boolean;
  maxRiskScore: number;
  autoSnipe: boolean;
  dryRun: boolean;
}

export interface CliOptions {
  mint?: string;
  amount?: number;
  slippage?: number;
  dryRun?: boolean;
  verbose?: boolean;
  config?: string;
} 