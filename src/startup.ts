#!/usr/bin/env node

import { displayWelcome } from './core/banner.js';

// Display welcome message when no arguments are provided
if (process.argv.length <= 2) {
  displayWelcome();
  console.log('Use --help to see available commands');
  process.exit(0);
} 