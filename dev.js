const { spawn } = require('child_process');

// Locate the absolute path to cmd.exe on Windows, falling back to System32
const shellCmd = process.env.COMSPEC || 'C:\\Windows\\System32\\cmd.exe';

console.log(' Starting DevGraph concurrently...');
console.log(`Using shell terminal: ${shellCmd}`);

// Spawns Express server
const server = spawn(shellCmd, ['/c', 'npm run dev:server'], {
  stdio: 'inherit',
  env: process.env
});

// Spawns Vite React client
const client = spawn(shellCmd, ['/c', 'npm run dev:client'], {
  stdio: 'inherit',
  env: process.env
});

// Graceful shutdown on Ctrl+C (SIGINT)
process.on('SIGINT', () => {
  console.log('\nStopping servers...');
  server.kill();
  client.kill();
  process.exit(0);
});

server.on('close', (code) => {
  console.log(`Backend server exited with code ${code}`);
  client.kill();
  process.exit(code);
});

client.on('close', (code) => {
  console.log(`Frontend client exited with code ${code}`);
  server.kill();
  process.exit(code);
});
