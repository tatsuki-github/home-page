import {mkdir,writeFile,readFile} from 'node:fs/promises';
import {connect} from './emdash-api';
import {fileURLToPath} from 'node:url';
const helper=fileURLToPath(new URL('./cms-auth-header.mjs',import.meta.url));
const command="node '"+helper.replaceAll("'","'\\''")+"'";
const template=await readFile('.codex/config.toml.example','utf8');
await mkdir('.codex',{recursive:true});
const configUrl=(process.env.EMDASH_URL||'https://fukuoka-running-emdash.tatsuki-tsuchiyama.workers.dev').replace(/\/$/,'');
await writeFile('.codex/config.toml',template.replace('"__AUTH_HELPER__"',JSON.stringify(command)).replace('https://fukuoka-running-emdash.tatsuki-tsuchiyama.workers.dev/_emdash/api/mcp',configUrl+'/_emdash/api/mcp'));

const {url,request}=await connect();
await mkdir('.emdash',{recursive:true,mode:0o700});
try{const existing=JSON.parse(await readFile('.emdash/editorial-token.json','utf8'));if(existing.url===url){console.log('Editorial credential already configured.');process.exit(0)}}catch{}
const scopes=['content:read','content:write','media:read','media:write','schema:read','mcp:tools'];
const result=await request('admin/api-tokens',{method:'POST',body:JSON.stringify({name:'Codex article editing',scopes})});
await writeFile('.emdash/editorial-token.json',JSON.stringify({url,...result},null,2),{mode:0o600});
console.log('Codex editorial token stored privately (content/media/schema scopes only).');
