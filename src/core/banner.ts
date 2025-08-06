import chalk from 'chalk';

export function displayBanner(): void {
  const banner = `
${chalk.green.bold(`
███████╗ █████╗ ███╗   ███╗     ██████╗ ███████╗ ██████╗ ███████╗███╗   ██╗
██╔════╝██╔══██╗████╗ ████║    ██╔═══██╗██╔════╝██╔════╝ ██╔════╝████╗  ██║
███████╗███████║██╔████╔██║    ██║   ██║█████╗  ██║  ███╗█████╗  ██╔██╗ ██║
╚════██║██╔══██║██║╚██╔╝██║    ██║   ██║██╔══╝  ██║   ██║██╔══╝  ██║╚██╗██║
███████║██║  ██║██║ ╚═╝ ██║    ╚██████╔╝███████╗╚██████╔╝███████╗██║ ╚████║
╚══════╝╚═╝  ╚═╝╚═╝     ╚═╝     ╚═════╝ ╚══════╝ ╚═════╝ ╚══════╝╚═╝  ╚═══╝
`)}
${chalk.cyan.bold('Token Monitoring - Rug Detection - Automated Trading')}
${chalk.gray('& much more!')}
${chalk.yellow('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')}
`;
  
  console.log(banner);
}

export function displayWelcome(): void {
  displayBanner();
  console.log(chalk.blue.bold('\n🚀 Welcome to Solana CLI Tool!'));
  console.log(chalk.gray('Use --help to see available commands\n'));
}

export function displayHelp(): void {
  displayBanner();
  console.log(chalk.blue.bold('\n📋 Available Commands:'));
  console.log(chalk.cyan('  monitor    ') + chalk.white('Start monitoring for new Solana tokens'));
  console.log(chalk.cyan('  check      ') + chalk.white('Check rug pull risk for a specific token'));
  console.log(chalk.cyan('  snipe      ') + chalk.white('Attempt to snipe a token (with safety checks)'));
  console.log(chalk.cyan('  report     ') + chalk.white('Generate comprehensive token report'));
  console.log(chalk.cyan('  status     ') + chalk.white('Show system status and statistics'));
  console.log(chalk.cyan('  list       ') + chalk.white('List tracked tokens'));
  console.log(chalk.cyan('  --help     ') + chalk.white('Show this help message'));
  console.log(chalk.cyan('  --version  ') + chalk.white('Show version information'));
  console.log(chalk.yellow('\n💡 Example: npm run dev -- check <mint-address>\n'));
  console.log(chalk.red.bold('⚠️  Warning: This tool is for educational purposes only!'));
  console.log(chalk.red('   Trading cryptocurrencies involves significant risk.'));
  console.log(chalk.red('   Never invest more than you can afford to lose.\n'));
} 