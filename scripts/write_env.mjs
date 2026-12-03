import { execSync } from 'child_process';
import fs from 'fs';

const token = execSync('powershell.exe -ExecutionPolicy Bypass -File scripts/get_gh_token.ps1').toString().trim();
const envContent = `# GitHub Cloud Backend Server Configuration
VITE_GITHUB_OWNER=koulik19092000-glitch
VITE_GITHUB_REPO=omniflow-backend-database
VITE_GITHUB_BRANCH=main
VITE_GITHUB_PATH=data/db.json
VITE_GITHUB_TOKEN=${token}
VITE_GITHUB_ENABLED=true
VITE_GITHUB_AUTO_SYNC=true
`;

fs.writeFileSync('frontend/.env', envContent, 'utf8');
fs.writeFileSync('frontend/.env.production', envContent, 'utf8');
console.log('frontend/.env and frontend/.env.production successfully written!');
