# Solana CLI Tool

A comprehensive command-line interface for Solana token monitoring, rug pull detection, and automated trading.

## Features

- 🔍 **Token Monitoring**: Real-time monitoring of new tokens on Raydium DEX
- 🛡️ **Rug Pull Detection**: Integration with RugCheck API for risk analysis
- 🎯 **Token Sniping**: Automated trading with safety checks
- 📊 **Comprehensive Reporting**: Detailed token analysis and statistics
- 🚀 **CLI Interface**: Easy-to-use command-line interface

## Installation

```bash
# Clone the repository
git clone <repository-url>
cd solana-cli-tool

# Install dependencies
npm install

# Build the project
npm run build

# Install globally (optional)
npm install -g .
```

## Configuration

Create a `.env` file in the project root:

```env
# Solana RPC endpoints
RPC_ENDPOINT=https://mainnet.helius-rpc.com/?api-key=YOUR_API_KEY
RPC_WEBSOCKET_ENDPOINT=wss://mainnet.helius-rpc.com/?api-key=YOUR_API_KEY

# Optional: Custom configuration
MAX_RISK_SCORE=50000
AUTO_SNIPE=false
DRY_RUN=true
```

## Usage

### Basic Commands

```bash
# Start token monitoring
solana-cli monitor

# Check rug risk for a specific token
solana-cli check <mint-address>

# Attempt to snipe a token
solana-cli snipe <mint-address>

# Generate a comprehensive report
solana-cli report <mint-address>

# Show system status
solana-cli status

# List tracked tokens
solana-cli list
```

### Advanced Monitoring

```bash
# Monitor with automatic rug checking
solana-cli monitor --rug-check

# Monitor with automatic sniping for safe tokens
solana-cli monitor --snipe --max-risk 30000

# Monitor in dry-run mode (no actual trades)
solana-cli monitor --snipe --dry-run
```

### Rug Check Analysis

```bash
# Basic rug check
solana-cli check 7YttLkHDoNj9wyDur5pM1ejNaAvT9X4eqaYcHQqtj2G5

# Detailed rug check with verbose output
solana-cli check 7YttLkHDoNj9wyDur5pM1ejNaAvT9X4eqaYcHQqtj2G5 --verbose
```

### Token Sniping

```bash
# Simulate snipe (dry-run mode)
solana-cli snipe 7YttLkHDoNj9wyDur5pM1ejNaAvT9X4eqaYcHQqtj2G5

# Snipe with custom amount and slippage
solana-cli snipe 7YttLkHDoNj9wyDur5pM1ejNaAvT9X4eqaYcHQqtj2G5 --amount 0.5 --slippage 15

# Real snipe (not dry-run)
solana-cli snipe 7YttLkHDoNj9wyDur5pM1ejNaAvT9X4eqaYcHQqtj2G5 --dry-run false
```

### Reporting

```bash
# Generate text report
solana-cli report 7YttLkHDoNj9wyDur5pM1ejNaAvT9X4eqaYcHQqtj2G5

# Generate JSON report
solana-cli report 7YttLkHDoNj9wyDur5pM1ejNaAvT9X4eqaYcHQqtj2G5 --format json
```

### Token Listing

```bash
# List recent tokens
solana-cli list --recent

# List with custom limit
solana-cli list --limit 20
```

## Command Reference

### `monitor`

Start monitoring for new Solana tokens.

**Options:**

- `-r, --rug-check`: Enable automatic rug checking for new tokens
- `-s, --snipe`: Enable automatic sniping for safe tokens
- `--max-risk <score>`: Maximum risk score for auto-snipe (default: 50000)
- `--dry-run`: Run in dry-run mode (no actual trades)

### `check <mint>`

Check rug pull risk for a specific token.

**Options:**

- `-v, --verbose`: Show detailed risk information

### `snipe <mint>`

Attempt to snipe a token.

**Options:**

- `-a, --amount <amount>`: Amount in SOL to spend (default: 0.1)
- `-s, --slippage <slippage>`: Slippage tolerance as percentage (default: 10)
- `--dry-run`: Simulate the snipe without executing (default: true)

### `report <mint>`

Generate a comprehensive report for a token.

**Options:**

- `-f, --format <format>`: Output format (text/json, default: text)

### `status`

Show current status and statistics.

### `list`

List all tracked tokens.

**Options:**

- `-l, --limit <number>`: Limit number of results (default: 10)
- `-r, --recent`: Show only recent tokens (last 24 hours)

## Risk Levels

The tool categorizes tokens into three risk levels:

- **Low Risk** (< 10,000): Generally safe to trade
- **Medium Risk** (10,000 - 50,000): Exercise caution
- **High Risk** (> 50,000): Avoid trading

## Data Storage

The tool stores data in JSON files:

- `data/tokens.json`: Tracked token information
- `data/analysis.json`: Rug check analysis results
- `data/config.json`: Configuration settings

## Safety Features

- **Automatic Risk Assessment**: Every token is checked for rug pull risk before trading
- **Dry Run Mode**: Simulate trades without executing them
- **Slippage Protection**: Configurable slippage tolerance
- **Manual Confirmation**: Requires user confirmation for real trades
- **Risk Thresholds**: Configurable maximum risk scores

## Development

### Project Structure

```
solana-cli-tool/
├── src/
│   ├── core/
│   │   ├── config.ts          # Configuration and constants
│   │   └── utils.ts           # Shared utilities
│   ├── modules/
│   │   ├── tokenMonitor.ts    # Token monitoring logic
│   │   ├── rugChecker.ts      # Risk analysis
│   │   └── sniper.ts          # Trading execution
│   ├── types/
│   │   └── index.ts           # Type definitions
│   └── index.ts               # Main CLI interface
├── data/                      # Data storage
├── package.json
├── tsconfig.json
└── README.md
```

### Building

```bash
# Development mode
npm run dev

# Build for production
npm run build

# Run built version
npm start
```

### Testing

```bash
# Test monitoring
npm run monitor

# Test rug check
npm run check <mint-address>

# Test snipe simulation
npm run snipe <mint-address>
```

## Dependencies

- `@solana/web3.js`: Solana blockchain interaction
- `axios`: HTTP client for API calls
- `chalk`: Terminal colorization
- `commander`: CLI framework
- `ora`: Terminal spinners
- `inquirer`: Interactive prompts

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

MIT License - see LICENSE file for details.

## Disclaimer

This tool is for educational and research purposes. Trading cryptocurrencies involves significant risk. Always do your own research and never invest more than you can afford to lose.

## Support

For issues and questions:

- Check the documentation
- Review existing issues
- Create a new issue with detailed information
