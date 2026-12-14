import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { randomBytes, scryptSync } from 'node:crypto';
import { DatabaseSync } from 'node:sqlite';
import { createInterface } from 'node:readline/promises';
import { stdin, stdout } from 'node:process';

const root = fileURLToPath(new URL('..', import.meta.url));
const dbPath = join(root, 'data', 'yos.sqlite');
const username = String(process.argv[2] || '').trim().toLowerCase();
if (!existsSync(dbPath)) {
  console.error('YOS database not found. Start the system once before using local recovery.');
  process.exit(1);
}
if (!/^[a-z0-9][a-z0-9._-]{2,39}$/.test(username)) {
  console.error('Usage: node scripts/reset-local-admin-password.mjs <username>');
  process.exit(1);
}

const db = new DatabaseSync(dbPath);
try {
  const target = db.prepare("SELECT id,username,display_name,role,active FROM users WHERE username=? COLLATE NOCASE").get(username);
  if (!target || !target.active || !['Technical Director', 'General Manager'].includes(target.role)) {
    console.error('Choose an active Technical Director or General Manager account. No account was changed.');
    process.exitCode = 1;
  } else {
    const input = createInterface({ input: stdin, output: stdout });
    const confirmation = await input.question(`Type RESET ${target.username} to issue a temporary password for ${target.display_name}: `);
    input.close();
    if (confirmation !== `RESET ${target.username}`) {
      console.error('Confirmation did not match. No account was changed.');
      process.exitCode = 1;
    } else {
      const temporaryPassword = randomBytes(24).toString('base64url');
      const salt = randomBytes(16).toString('hex');
      db.exec('BEGIN IMMEDIATE');
      try {
        db.prepare('UPDATE users SET salt=?,password_hash=?,must_change=1 WHERE id=?').run(salt, scryptSync(temporaryPassword, salt, 64).toString('hex'), target.id);
        db.prepare('DELETE FROM sessions WHERE user_id=?').run(target.id);
        db.prepare('INSERT INTO audit_log(user_id,username,role,action,record_id,details,created_at) VALUES(?,?,?,?,?,?,?)').run('local-recovery', 'local-recovery', 'Local Recovery', 'Reset administrator password', target.id, JSON.stringify({ username: target.username, role: target.role, mustChangePassword: true }), new Date().toISOString());
        db.exec('COMMIT');
      } catch (error) {
        db.exec('ROLLBACK');
        throw error;
      }
      console.log(`Temporary password for ${target.username} (shown once): ${temporaryPassword}`);
      console.log('Sign in with it and choose a new password. Existing sessions were signed out.');
    }
  }
} finally {
  db.close();
}
