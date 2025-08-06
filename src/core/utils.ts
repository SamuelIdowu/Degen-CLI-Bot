import fs from 'fs';
import path from 'path';
import chalk from 'chalk';
import { DATA_PATHS } from './config.js';

// Ensure data directory exists
export function ensureDataDirectory() {
  const dataDir = path.dirname(DATA_PATHS.tokens);
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }
}

// Function to store data in a JSON file
export async function storeData(filePath: string, data: any) {
  try {
    ensureDataDirectory();
    
    // Check if file exists
    const fileExists = fs.existsSync(filePath);
    
    let currentData = [];
    
    // If the file exists, load the current data
    if (fileExists) {
      const rawData = fs.readFileSync(filePath, 'utf-8');
      currentData = JSON.parse(rawData);
    }
    
    // Append the new data
    currentData.push(data);
    
    // Save the updated data back to the file
    fs.writeFileSync(filePath, JSON.stringify(currentData, null, 2));
    console.log(chalk.green(`✓ Data stored successfully at ${filePath}`));
  } catch (error: any) {
    console.error(chalk.red(`✗ Error storing data: ${error.message}`));
  }
}

// Function to read data from JSON file
export function readData(filePath: string): any[] {
  try {
    if (!fs.existsSync(filePath)) {
      return [];
    }
    const rawData = fs.readFileSync(filePath, 'utf-8');
    return JSON.parse(rawData);
  } catch (error: any) {
    console.error(chalk.red(`✗ Error reading data: ${error.message}`));
    return [];
  }
}

// Function to format risk score with color
export function formatRiskScore(score: number): string {
  if (score < 10000) {
    return chalk.green(`Low Risk (${score})`);
  } else if (score < 50000) {
    return chalk.yellow(`Medium Risk (${score})`);
  } else {
    return chalk.red(`High Risk (${score})`);
  }
}

// Function to format token address
export function formatAddress(address: string): string {
  return `${address.slice(0, 4)}...${address.slice(-4)}`;
}

// Function to validate Solana address
export function isValidSolanaAddress(address: string): boolean {
  return /^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(address);
}

// Function to format timestamp
export function formatTimestamp(timestamp: string): string {
  return new Date(timestamp).toLocaleString();
}

// Function to calculate percentage
export function calculatePercentage(part: number, total: number): number {
  return total > 0 ? (part / total) * 100 : 0;
} 