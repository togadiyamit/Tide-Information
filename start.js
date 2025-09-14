#!/usr/bin/env node
/**
 * Simple JavaScript server for the Tides Information App
 * Run with: node start.js
 */

const { spawn } = require('child_process');
const path = require('path');
const fs = require('fs');

console.log('🌊 Tides Information App - JavaScript Server');
console.log('📦 Installing http-server...');

// Check if http-server is available
const httpServerPath = path.join(__dirname, 'node_modules', '.bin', 'http-server');

if (!fs.existsSync(httpServerPath)) {
    console.log('📥 Installing http-server globally...');
    const install = spawn('npm', ['install', '-g', 'http-server'], { stdio: 'inherit' });
    
    install.on('close', (code) => {
        if (code === 0) {
            startServer();
        } else {
            console.log('❌ Failed to install http-server. Please run: npm install -g http-server');
            process.exit(1);
        }
    });
} else {
    startServer();
}

function startServer() {
    console.log('🚀 Starting server...');
    console.log('📍 Server will run at http://localhost:8000');
    console.log('📁 Serving files from:', __dirname);
    console.log('⏹️  Press Ctrl+C to stop the server');
    
    const server = spawn('http-server', ['.', '-p', '8000', '-o'], { 
        stdio: 'inherit',
        cwd: __dirname 
    });
    
    server.on('close', (code) => {
        console.log(`🛑 Server stopped with code ${code}`);
    });
    
    // Handle Ctrl+C
    process.on('SIGINT', () => {
        console.log('\n🛑 Stopping server...');
        server.kill('SIGINT');
        process.exit(0);
    });
}
