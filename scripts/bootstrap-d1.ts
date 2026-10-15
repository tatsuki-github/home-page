/** Provision only the existing email allowlist and a short-lived migration token. Never print credentials. */
import 'dotenv/config';
import { readFile, writeFile } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { generatePrefixedToken } from '@emdash-cms/auth';
import { ulid } from 'emdash';
import { adminEmails } from '../src/lib/access';
const url=process.env.EMDASH_URL;
if(!url || !url.startsWith('https://'))throw Error('Set EMDASH_URL to the deployed Worker URL.');
const emails=[...adminEmails(process.env.ADMIN_EMAILS)];if(!emails.length)throw Error('ADMIN_EMAILS must not be empty.');
const {raw,hash,prefix}=generatePrefixedToken('ec_pat_');
const tokenId=ulid();const expires=new Date(Date.now()+24*60*60*1000).toISOString();
const q=(v:string)=>"'"+v.replaceAll("'","''")+"'";
const now=new Date().toISOString();
const sql=emails.map(email=>`INSERT INTO users (id,email,name,role,email_verified,created_at,updated_at) VALUES (${q(ulid())},${q(email)},NULL,50,1,${q(now)},${q(now)}) ON CONFLICT(email) DO NOTHING;`).join('\n')+
`\nINSERT INTO options (name,value,revision) VALUES ('emdash:setup_complete','true',${q(randomUUID())}) ON CONFLICT(name) DO UPDATE SET value='true',revision=excluded.revision;\n`+
`INSERT INTO _emdash_api_tokens (id,name,token_hash,prefix,user_id,scopes,expires_at) SELECT ${q(tokenId)},'Initial content migration',${q(hash)},${q(prefix)},id,'["admin"]',${q(expires)} FROM users WHERE email=${q(emails[0])};\n`;
const file='data/migration/bootstrap.sql';await writeFile(file,sql,{mode:0o600});
execFileSync(process.execPath,['node_modules/wrangler/bin/wrangler.js','d1','execute','fukuoka-running-emdash','--remote','--file',file],{stdio:['ignore','pipe','pipe']});
await writeFile(`data/migration/auth-${new URL(url).hostname}.json`,JSON.stringify({token:raw,tokenId,expiresAt:expires,url}),{mode:0o600});
console.log(`Allowlisted administrators provisioned; private migration token expires ${expires}. Revoke it after verification.`);
