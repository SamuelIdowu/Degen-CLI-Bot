import { Connection, PublicKey } from '@solana/web3.js';
import chalk from 'chalk';
import { TokenInfo } from '../types/index.js';
import { storeData, formatAddress, formatTimestamp } from '../core/utils.js';
import { DATA_PATHS, rayFee } from '../core/config.js';

export class TokenMonitor {
  private connection: Connection;
  private isMonitoring: boolean = false;
  private subscriptionId?: number;

  constructor(connection: Connection) {
    this.connection = connection;
  }

  async startMonitoring(): Promise<void> {
    if (this.isMonitoring) {
      console.log(chalk.yellow('⚠️  Monitoring is already active'));
      return;
    }

    console.log(chalk.green('🚀 Starting Solana token monitoring...'));
    
    // Test connection first
    try {
      const slot = await this.connection.getSlot();
      console.log(chalk.blue(`✓ Connected to Solana network. Current slot: ${slot}`));
    } catch (error: any) {
      console.error(chalk.red(`✗ Failed to connect to Solana network: ${error.message}`));
      return;
    }

    // Add heartbeat to show the program is alive
    const heartbeat = setInterval(() => {
      console.log(chalk.gray(`[${new Date().toLocaleTimeString()}] Monitoring active - waiting for new tokens...`));
    }, 30000); // Every 30 seconds

    try {
      console.log(chalk.yellow(`🔍 Setting up log listener for Raydium fee account: ${formatAddress(rayFee.toString())}`));
      
      this.subscriptionId = this.connection.onLogs(
        rayFee,
        async ({ logs, err, signature }) => {
          try {
            if (err) {
              console.error(chalk.red(`Connection error: ${err}`));
              return;
            }

            console.log(chalk.bgGreen(`🎯 Found new token signature: ${signature}`));

            const tokenInfo = await this.parseTokenTransaction(signature, logs);
            if (tokenInfo) {
              await this.handleNewToken(tokenInfo);
            }
          } catch (error: any) {
            const errorMessage = `Error occurred in new Solana token log callback function: ${JSON.stringify(error, null, 2)}`;
            console.log(chalk.red(errorMessage));
          }
        }
      );

      this.isMonitoring = true;
      console.log(chalk.green('✅ Token monitoring started successfully'));
      
      // Cleanup on process exit
      process.on('SIGINT', () => {
        this.stopMonitoring();
        clearInterval(heartbeat);
        process.exit(0);
      });

    } catch (error: any) {
      console.error(chalk.red(`✗ Failed to start monitoring: ${error.message}`));
      clearInterval(heartbeat);
    }
  }

  async stopMonitoring(): Promise<void> {
    if (!this.isMonitoring) {
      console.log(chalk.yellow('⚠️  Monitoring is not active'));
      return;
    }

    if (this.subscriptionId) {
      await this.connection.removeOnLogsListener(this.subscriptionId);
      this.subscriptionId = undefined;
    }

    this.isMonitoring = false;
    console.log(chalk.green('✅ Token monitoring stopped'));
  }

  private async parseTokenTransaction(signature: string, logs: string[]): Promise<TokenInfo | null> {
    try {
      let signer = '';
      let baseAddress = '';
      let baseDecimals = 0;
      let baseLpAmount = 0;
      let quoteAddress = '';
      let quoteDecimals = 0;
      let quoteLpAmount = 0;

      const parsedTransaction = await this.connection.getParsedTransaction(
        signature,
        {
          maxSupportedTransactionVersion: 0,
          commitment: 'confirmed',
        }
      );

      if (parsedTransaction && parsedTransaction.meta && parsedTransaction.meta.err == null) {
        console.log(chalk.blue('✓ Successfully parsed transaction'));

        signer = parsedTransaction.transaction.message.accountKeys[0].pubkey.toString();
        console.log(chalk.cyan(`Creator: ${formatAddress(signer)}`));

        const postTokenBalances = parsedTransaction.meta.postTokenBalances;

        const baseInfo = postTokenBalances?.find(
          (balance) =>
            balance.owner === '5Q544fKrFoe6tsEbD7S8EmxGTJYAKtTVhAW5Q5pge4j1' &&
            balance.mint !== 'So11111111111111111111111111111111111111112'
        );

        if (baseInfo) {
          baseAddress = baseInfo.mint;
          baseDecimals = baseInfo.uiTokenAmount.decimals;
          baseLpAmount = baseInfo.uiTokenAmount.uiAmount || 0;
        }

        const quoteInfo = postTokenBalances?.find(
          (balance) =>
            balance.owner === '5Q544fKrFoe6tsEbD7S8EmxGTJYAKtTVhAW5Q5pge4j1' &&
            balance.mint === 'So11111111111111111111111111111111111111112'
        );

        if (quoteInfo) {
          quoteAddress = quoteInfo.mint;
          quoteDecimals = quoteInfo.uiTokenAmount.decimals;
          quoteLpAmount = quoteInfo.uiTokenAmount.uiAmount || 0;
        }

        return {
          lpSignature: signature,
          creator: signer,
          timestamp: new Date().toISOString(),
          baseInfo: {
            baseAddress,
            baseDecimals,
            baseLpAmount,
          },
          quoteInfo: {
            quoteAddress,
            quoteDecimals,
            quoteLpAmount,
          },
          logs,
        };
      }
    } catch (error: any) {
      console.error(chalk.red(`✗ Error parsing transaction: ${error.message}`));
    }

    return null;
  }

  private async handleNewToken(tokenInfo: TokenInfo): Promise<void> {
    console.log(chalk.green('📊 New token detected:'));
    console.log(chalk.cyan(`  Token: ${formatAddress(tokenInfo.baseInfo.baseAddress)}`));
    console.log(chalk.cyan(`  Creator: ${formatAddress(tokenInfo.creator)}`));
    console.log(chalk.cyan(`  LP Amount: ${tokenInfo.baseInfo.baseLpAmount}`));
    console.log(chalk.cyan(`  Timestamp: ${formatTimestamp(tokenInfo.timestamp)}`));

    // Store token data
    await storeData(DATA_PATHS.tokens, tokenInfo);
  }

  getMonitoringStatus(): boolean {
    return this.isMonitoring;
  }
} 