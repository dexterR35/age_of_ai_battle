// API keys, one per provider, encrypted at rest with AES-256-GCM. The browser can save or remove a key and ask which
// providers have one, but a key is never sent back, never written to reports, replays or logs.
// The encryption secret comes from KEY_ENCRYPTION_SECRET (>= 32 chars) or, for a zero-setup local install, a random
// secret generated once into data/.secret.
import { createCipheriv, createDecipheriv, createHash, randomBytes } from 'node:crypto';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { join } from 'node:path';

export const ENV_KEYS = { openai: 'OPENAI_API_KEY', anthropic: 'ANTHROPIC_API_KEY', xai: 'XAI_API_KEY', google: 'GEMINI_API_KEY', deepseek: 'DEEPSEEK_API_KEY', mistral: 'MISTRAL_API_KEY', openrouter: 'OPENROUTER_API_KEY', groq: 'GROQ_API_KEY' };

export function encrypt(value, secret) {
  const key = createHash('sha256').update(secret).digest(), iv = randomBytes(12), c = createCipheriv('aes-256-gcm', key, iv);
  const data = Buffer.concat([c.update(String(value), 'utf8'), c.final()]);
  return { iv: iv.toString('base64'), tag: c.getAuthTag().toString('base64'), data: data.toString('base64') };
}
export function decrypt(box, secret) {
  const key = createHash('sha256').update(secret).digest(), d = createDecipheriv('aes-256-gcm', key, Buffer.from(box.iv, 'base64'));
  d.setAuthTag(Buffer.from(box.tag, 'base64'));
  return Buffer.concat([d.update(Buffer.from(box.data, 'base64')), d.final()]).toString('utf8');
}

export async function loadSecret(dataDir, env = process.env) {
  if (env.KEY_ENCRYPTION_SECRET) {
    if (env.KEY_ENCRYPTION_SECRET.length < 32) throw new Error('KEY_ENCRYPTION_SECRET must be at least 32 characters');
    return env.KEY_ENCRYPTION_SECRET;
  }
  const file = join(dataDir, '.secret');
  try { return (await readFile(file, 'utf8')).trim(); } catch {}
  const secret = randomBytes(32).toString('hex');
  await mkdir(dataDir, { recursive: true }); await writeFile(file, secret, { mode: 0o600 });
  return secret;
}

export class Vault {
  constructor(db, secret, env = process.env) { this.db = db; this.secret = secret; this.env = env; this.boxes = null; }
  async load() { if (!this.boxes) this.boxes = await this.db.read('vault.json', {}); return this.boxes; }
  async set(provider, key) {
    if (!Object.hasOwn(ENV_KEYS, provider)) throw new Error('Unknown provider');
    key = String(key || '').trim(); if (key.length < 8 || key.length > 400) throw new Error('That does not look like an API key');
    (await this.load())[provider] = encrypt(key, this.secret); await this.db.write('vault.json', this.boxes);
  }
  async remove(provider) { delete (await this.load())[provider]; await this.db.write('vault.json', this.boxes); }
  // which providers can be used: {openai: 'saved'|'env'|false}
  async status() {
    const b = await this.load();
    return Object.fromEntries(Object.entries(ENV_KEYS).map(([p, env]) => [p, b[p] ? 'saved' : this.env[env] ? 'env' : false]));
  }
  async key(provider) {
    const b = (await this.load())[provider];
    if (b) { try { return decrypt(b, this.secret); } catch { throw new Error(`Saved ${provider} key cannot be decrypted; save it again`); } }
    return this.env[ENV_KEYS[provider]] || '';
  }
}
