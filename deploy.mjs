import dotenv from 'dotenv';
import SftpClient from 'ssh2-sftp-client';
import { execSync } from 'child_process';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load SFTP credentials from .env.deploy
dotenv.config({ path: '.env.deploy' });

const PRESERVE_FILES = ['.htaccess', '.htpasswd', 'robots.txt', '.well-known'];

async function deploy() {
  const sftp = new SftpClient();

  // Step 1: Build the project
  try {
    console.log('Building project...');
    execSync('npm run build', { stdio: 'inherit' });
    console.log('Build completed.\n');

    // Copy .htaccess into the dist folder
    const htaccessSource = path.join(__dirname, '.htaccess');
    const htaccessDest   = path.join(__dirname, 'dist', '.htaccess');

    if (fs.existsSync(htaccessSource)) {
      fs.copyFileSync(htaccessSource, htaccessDest);
      console.log('.htaccess copied to dist/\n');
    } else {
      console.warn('Warning: .htaccess not found in project root.\n');
    }

  } catch (buildError) {
    console.error('Build failed:', buildError.message);
    process.exit(1);
  }

  // Step 2: Connect and deploy via SFTP
  console.log('Connecting to SFTP server...');

  try {
    await sftp.connect({
      host:     process.env.SFTP_HOST,
      port:     parseInt(process.env.SFTP_PORT ?? '22', 10),
      username: process.env.SFTP_USER,
      password: process.env.SFTP_PASSWORD,
    });
    console.log('Connected to server.');

    const remotePath = process.env.SFTP_REMOTE_PATH;
    const localPath  = path.join(__dirname, 'dist');

    if (!fs.existsSync(localPath)) {
      throw new Error('dist folder not found. Did the build succeed?');
    }

    const remoteExists = await sftp.exists(remotePath);

    if (!remoteExists) {
      await sftp.mkdir(remotePath, true);
      console.log('Remote directory created.');
    } else {
      // Step 3: Clean old files, preserving critical ones
      console.log('Cleaning old files...');
      const list = await sftp.list(remotePath);

      for (const item of list) {
        if (PRESERVE_FILES.includes(item.name)) {
          console.log(`Preserved: ${item.name}`);
          continue;
        }

        const itemPath = `${remotePath}/${item.name}`;
        try {
          if (item.type === 'd') {
            await sftp.rmdir(itemPath, true);
          } else {
            await sftp.delete(itemPath);
          }
        } catch (e) {
          console.warn(`Could not delete: ${item.name}`);
        }
      }
      console.log('Remote directory cleaned.');
    }

    // Step 4: Upload dist folder
    console.log('Uploading files...');
    await sftp.uploadDir(localPath, remotePath);

    console.log('Files uploaded successfully.');
    console.log('\nDeploy completed successfully!');
    console.log(`Live at: ${process.env.APP_URL ?? remotePath}`);

  } catch (sftpError) {
    console.error('\nSFTP error:', sftpError.message);

    if (sftpError.message.includes('ENOTFOUND')) {
      console.error('  -> Server not found. Check SFTP_HOST.');
    } else if (sftpError.message.includes('Authentication') || sftpError.message.includes('authenticate')) {
      console.error('  -> Authentication failed. Check SFTP_USER and SFTP_PASSWORD.');
    } else if (sftpError.message.includes('ECONNREFUSED')) {
      console.error('  -> Connection refused. Check SFTP_PORT.');
    } else if (sftpError.message.includes('ETIMEDOUT')) {
      console.error('  -> Connection timed out. Is the server reachable?');
    }

    process.exit(1);
  } finally {
    await sftp.end();
  }
}

deploy();
