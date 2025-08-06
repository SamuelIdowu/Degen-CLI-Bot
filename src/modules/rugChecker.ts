import axios from 'axios';
import chalk from 'chalk';
import { RugCheckResult, Risk } from '../types/index.js';
import { RUGCHECK_API_BASE } from '../core/config.js';

export class RugChecker {
  private apiBase: string;

  constructor() {
    this.apiBase = RUGCHECK_API_BASE;
  }

  async checkRugRisk(mint: string): Promise<RugCheckResult | null> {
    try {
      console.log(chalk.blue(`🔍 Checking rug risk for token: ${mint}`));

      const response = await axios.get(`${this.apiBase}/tokens/${mint}/report/summary`);
      
      if (response.data) {
        console.log(chalk.green('✓ Rug check completed successfully'));
        return response.data;
      }
      
      return null;
    } catch (error: any) {
      // Enhanced error logging for better understanding of API failure
      if (error.response) {
        console.error(chalk.red(`✗ Error checking token on RugCheck: ${error.response.status} - ${JSON.stringify(error.response.data)}`));
      } else {
        console.error(chalk.red(`✗ Error checking token on RugCheck: ${error.message}`));
      }
      return null;
    }
  }

  displayRugCheckResult(result: RugCheckResult): void {
    console.log(chalk.bold('\n📊 Rug Check Results:'));
    console.log(chalk.cyan(`Token Program: ${result.tokenProgram}`));
    console.log(chalk.cyan(`Token Type: ${result.tokenType || 'Unknown'}`));
    console.log(chalk.cyan(`Risk Score: ${this.formatRiskScore(result.score)}`));

    if (result.risks && result.risks.length > 0) {
      console.log(chalk.bold('\n⚠️  Risk Factors:'));
      result.risks.forEach((risk: Risk, index: number) => {
        const riskLevel = risk.level === 'danger' ? chalk.red('🔴 DANGER') : chalk.yellow('🟡 WARN');
        console.log(chalk.bold(`\n${index + 1}. ${riskLevel}`));
        console.log(chalk.white(`   Name: ${risk.name}`));
        console.log(chalk.white(`   Value: ${risk.value || 'N/A'}`));
        console.log(chalk.white(`   Description: ${risk.description}`));
        console.log(chalk.white(`   Score: ${risk.score}`));
      });
    } else {
      console.log(chalk.green('\n✅ No specific risks detected'));
    }
  }

  private formatRiskScore(score: number): string {
    if (score < 10000) {
      return chalk.green(`Low Risk (${score})`);
    } else if (score < 50000) {
      return chalk.yellow(`Medium Risk (${score})`);
    } else {
      return chalk.red(`High Risk (${score})`);
    }
  }

  getRiskLevel(score: number): 'low' | 'medium' | 'high' {
    if (score < 10000) {
      return 'low';
    } else if (score < 50000) {
      return 'medium';
    } else {
      return 'high';
    }
  }

  isSafeToTrade(score: number, maxRiskScore: number = 50000): boolean {
    return score < maxRiskScore;
  }

  getRiskSummary(result: RugCheckResult): string {
    const riskLevel = this.getRiskLevel(result.score);
    const riskCount = result.risks?.length || 0;
    
    return `${riskLevel.toUpperCase()} RISK - Score: ${result.score}, Risk Factors: ${riskCount}`;
  }
} 