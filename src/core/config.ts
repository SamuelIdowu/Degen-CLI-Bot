import { Connection, PublicKey } from '@solana/web3.js';
import dotenv from 'dotenv';

dotenv.config();

// Solana RPC endpoints
export const RPC_ENDPOINT = process.env.RPC_ENDPOINT ?? 'https://mainnet.helius-rpc.com/?api-key=cd716db1-6133-46b4-9f2f-59f5b72c329b';
export const RPC_WEBSOCKET_ENDPOINT = process.env.RPC_WEBSOCKET_ENDPOINT ?? 'wss://mainnet.helius-rpc.com/?api-key=cd716db1-6133-46b4-9f2f-59f5b72c329b';

// Raydium fee address for monitoring
export const rayFee = new PublicKey('7YttLkHDoNj9wyDur5pM1ejNaAvT9X4eqaYcHQqtj2G5');

// Solana connection
export const solanaConnection = new Connection(RPC_ENDPOINT, {
  commitment: 'confirmed',
  wsEndpoint: RPC_WEBSOCKET_ENDPOINT,
});

// RugCheck API configuration
export const RUGCHECK_API_BASE = 'https://api.rugcheck.xyz/v1';

// Default configuration
export const DEFAULT_CONFIG = {
  maxRiskScore: 50000,
  autoSnipe: false,
  dryRun: true,
  slippage: 0.1, // 10%
  maxAmount: 0.1, // SOL
};

// Data file paths
export const DATA_PATHS = {
  tokens: './data/tokens.json',
  analysis: './data/analysis.json',
  config: './data/config.json',
}; 