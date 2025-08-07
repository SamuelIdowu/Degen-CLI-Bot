#!/usr/bin/env node

import { Command } from 'commander';
import chalk from 'chalk';
import ora from 'ora';
import inquirer from 'inquirer';
import { Connection } from '@solana/web3.js';
import { solanaConnection } from './core/config.js';
import { TokenMonitor } from './modules/tokenMonitor.js';
import { RugChecker } from './modules/rugChecker.js';
import { Sniper } from './modules/sniper.js';
import { readData, isValidSolanaAddress, formatAddress, formatTimestamp } from './core/utils.js';
import { DATA_PATHS } from './core/config.js';
import { TokenWithRugCheck, CliOptions } from './types/index.js';
import { displayBanner, displayWelcome, displayHelp } from './core/banner.js';

if (process.argv.length <= 2) {
  displayWelcome();
  process.exit(0);
}

const program = new Command();

// Initialize modules
const tokenMonitor = new TokenMonitor(solanaConnection);
const rugChecker = new RugChecker();
const sniper = new Sniper(solanaConnection);

// CLI Version and Description
program
  .name('solana-cli')
  .description('CLI tool for Solana token monitoring and rug pull detection')
  .version('1.0.0')
  .hook('preAction', () => {
    displayBanner();
  });

// Monitor command - Start token monitoring
program
  .command('monitor')
  .description('Start monitoring for new Solana tokens')
  .option('-r, --rug-check', 'Enable automatic rug checking for new tokens')
  .option('-s, --snipe', 'Enable automatic sniping for safe tokens')
  .option('--max-risk <score>', 'Maximum risk score for auto-snipe (default: 50000)', '50000')
  .option('--dry-run', 'Run in dry-run mode (no actual trades)', false)
  .action(async (options) => {
    console.log(chalk.bold.blue('🚀 Solana Token Monitor'));
    console.log(chalk.gray('Starting token monitoring...\n'));

    try {
      await tokenMonitor.startMonitoring();
      
      if (options.rugCheck) {
        console.log(chalk.yellow('⚠️  Rug checking enabled for new tokens'));
      }
      
      if (options.snipe) {
        console.log(chalk.yellow('⚠️  Auto-sniping enabled for safe tokens'));
        console.log(chalk.cyan(`Max risk score: ${options.maxRisk}`));
      }
      
      console.log(chalk.green('\n✅ Monitoring started. Press Ctrl+C to stop.'));
      
      // Keep the process running
      process.stdin.resume();
      
    } catch (error: any) {
      console.error(chalk.red(`✗ Failed to start monitoring: ${error.message}`));
      process.exit(1);
    }
  });

// Check command - Check rug risk for a specific token
program
  .command('check <mint>')
  .description('Check rug pull risk for a specific token')
  .option('-v, --verbose', 'Show detailed risk information')
  .action(async (mint, options) => {
    if (!isValidSolanaAddress(mint)) {
      console.error(chalk.red('✗ Invalid Solana address format'));
      process.exit(1);
    }

    console.log(chalk.bold.blue('🔍 Rug Check Analysis'));
    console.log(chalk.gray(`Checking token: ${formatAddress(mint)}\n`));

    const spinner = ora('Checking rug risk...').start();

    try {
      const result = await rugChecker.checkRugRisk(mint);
      
      if (result) {
        spinner.succeed('Rug check completed');
        rugChecker.displayRugCheckResult(result);
        
        if (options.verbose) {
          console.log(chalk.gray('\n📋 Detailed Analysis:'));
          console.log(chalk.white(`Risk Level: ${rugChecker.getRiskLevel(result.score)}`));
          console.log(chalk.white(`Safe to Trade: ${rugChecker.isSafeToTrade(result.score) ? 'Yes' : 'No'}`));
        }
      } else {
        spinner.fail('Failed to check rug risk');
        console.log(chalk.red('Could not retrieve rug check data for this token'));
      }
    } catch (error: any) {
      spinner.fail('Rug check failed');
      console.error(chalk.red(`Error: ${error.message}`));
    }
  });

// Snipe command - Attempt to snipe a token
program
  .command('snipe <mint>')
  .description('Attempt to snipe a token')
  .option('-a, --amount <amount>', 'Amount in SOL to spend (default: 0.1)', '0.1')
  .option('-s, --slippage <slippage>', 'Slippage tolerance as percentage (default: 10)', '10')
  .option('--dry-run', 'Simulate the snipe without executing (default: true)', true)
  .action(async (mint, options) => {
    if (!isValidSolanaAddress(mint)) {
      console.error(chalk.red('✗ Invalid Solana address format'));
      process.exit(1);
    }

    console.log(chalk.bold.blue('🎯 Token Sniper'));
    console.log(chalk.gray(`Target token: ${formatAddress(mint)}\n`));

    const amount = parseFloat(options.amount);
    const slippage = parseFloat(options.slippage) / 100;
    const dryRun = options.dryRun;

    // First check rug risk
    console.log(chalk.yellow('🔍 Checking rug risk first...'));
    const rugResult = await rugChecker.checkRugRisk(mint);
    
    if (rugResult) {
      rugChecker.displayRugCheckResult(rugResult);
      
      if (!rugChecker.isSafeToTrade(rugResult.score)) {
        console.log(chalk.red('\n❌ Token is too risky to snipe!'));
        process.exit(1);
      }
    }

    // Confirm snipe if not dry run
    if (!dryRun) {
      const { confirm } = await inquirer.prompt([
        {
          type: 'confirm',
          name: 'confirm',
          message: `Are you sure you want to snipe ${formatAddress(mint)} for ${amount} SOL?`,
          default: false
        }
      ]);

      if (!confirm) {
        console.log(chalk.yellow('Snipe cancelled'));
        process.exit(0);
      }
    }

    const spinner = ora('Executing snipe...').start();

    try {
      const result = await sniper.snipeToken(mint, amount, slippage, dryRun);
      spinner.succeed('Snipe completed');
      sniper.displaySnipeResult(result);
    } catch (error: any) {
      spinner.fail('Snipe failed');
      console.error(chalk.red(`Error: ${error.message}`));
    }
  });

// Report command - Generate a comprehensive report for a token
program
  .command('report <mint>')
  .description('Generate a comprehensive report for a token')
  .option('-f, --format <format>', 'Output format (text/json)', 'text')
  .action(async (mint, options) => {
    if (!isValidSolanaAddress(mint)) {
      console.error(chalk.red('✗ Invalid Solana address format'));
      process.exit(1);
    }

    console.log(chalk.bold.blue('📊 Token Report'));
    console.log(chalk.gray(`Generating report for: ${formatAddress(mint)}\n`));

    const spinner = ora('Generating report...').start();

    try {
      // Check if token exists in our data
      const tokens = readData(DATA_PATHS.tokens);
      const tokenData = tokens.find((t: any) => t.baseInfo?.baseAddress === mint);

      // Get rug check result
      const rugResult = await rugChecker.checkRugRisk(mint);

      spinner.succeed('Report generated');

      if (options.format === 'json') {
        const report = {
          token: tokenData || null,
          rugCheck: rugResult,
          timestamp: new Date().toISOString()
        };
        console.log(JSON.stringify(report, null, 2));
      } else {
        // Text format
        console.log(chalk.bold('\n📋 Token Report:'));
        console.log(chalk.cyan(`Token Address: ${mint}`));
        
        if (tokenData) {
          console.log(chalk.cyan(`Creator: ${formatAddress(tokenData.creator)}`));
          console.log(chalk.cyan(`LP Signature: ${tokenData.lpSignature}`));
          console.log(chalk.cyan(`Timestamp: ${formatTimestamp(tokenData.timestamp)}`));
          console.log(chalk.cyan(`LP Amount: ${tokenData.baseInfo.baseLpAmount}`));
        }

        if (rugResult) {
          console.log(chalk.cyan(`Risk Score: ${rugChecker.getRiskSummary(rugResult)}`));
        }
      }
    } catch (error: any) {
      spinner.fail('Report generation failed');
      console.error(chalk.red(`Error: ${error.message}`));
    }
  });

// Status command - Show current status and statistics
program
  .command('status')
  .description('Show current status and statistics')
  .action(async () => {
    console.log(chalk.bold.blue('📈 Status Report'));
    console.log(chalk.gray('Checking system status...\n'));

    try {
      // Check Solana connection
      const slot = await solanaConnection.getSlot();
      console.log(chalk.green(`✓ Solana Connection: Active (Slot: ${slot})`));

      // Check monitoring status
      const isMonitoring = tokenMonitor.getMonitoringStatus();
      console.log(chalk.blue(`📡 Token Monitoring: ${isMonitoring ? 'Active' : 'Inactive'}`));

      // Show statistics
      const tokens = readData(DATA_PATHS.tokens);
      const analysis = readData(DATA_PATHS.analysis);

      console.log(chalk.cyan(`📊 Total Tokens Tracked: ${tokens.length}`));
      console.log(chalk.cyan(`🔍 Total Analysis Performed: ${analysis.length}`));

      if (tokens.length > 0) {
        const latestToken = tokens[tokens.length - 1];
        console.log(chalk.gray(`\nLatest Token: ${formatAddress(latestToken.baseInfo.baseAddress)}`));
        console.log(chalk.gray(`Last Updated: ${formatTimestamp(latestToken.timestamp)}`));
      }

    } catch (error: any) {
      console.error(chalk.red(`✗ Status check failed: ${error.message}`));
    }
  });

// List command - List tracked tokens
program
  .command('list')
  .description('List all tracked tokens')
  .option('-l, --limit <number>', 'Limit number of results', '10')
  .option('-r, --recent', 'Show only recent tokens (last 24 hours)')
  .action(async (options) => {
    console.log(chalk.bold.blue('📋 Tracked Tokens'));
    console.log(chalk.gray('Loading token list...\n'));

    try {
      const tokens = readData(DATA_PATHS.tokens);
      const limit = parseInt(options.limit);
      
      let filteredTokens = tokens;
      
      if (options.recent) {
        const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
        filteredTokens = tokens.filter((token: any) => 
          new Date(token.timestamp) > oneDayAgo
        );
      }

      const displayTokens = filteredTokens.slice(-limit).reverse();

      if (displayTokens.length === 0) {
        console.log(chalk.yellow('No tokens found'));
        return;
      }

      console.log(chalk.bold(`Showing ${displayTokens.length} tokens:\n`));

      displayTokens.forEach((token: any, index: number) => {
        console.log(chalk.bold(`${index + 1}. ${formatAddress(token.baseInfo.baseAddress)}`));
        console.log(chalk.gray(`   Creator: ${formatAddress(token.creator)}`));
        console.log(chalk.gray(`   LP Amount: ${token.baseInfo.baseLpAmount}`));
        console.log(chalk.gray(`   Time: ${formatTimestamp(token.timestamp)}`));
        console.log('');
      });

    } catch (error: any) {
      console.error(chalk.red(`✗ Failed to load tokens: ${error.message}`));
    }
  });

// Custom help command
program
  .command('help')
  .description('Show detailed help information')
  .action(() => {
    displayHelp();
  });

// Parse command line arguments
program.parse(); 