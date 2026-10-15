// Codex invokes this helper privately; its output is an authentication header, never a log.
import {readFileSync,statSync} from 'node:fs';
const file=new URL('../.emdash/editorial-token.json',import.meta.url);
if(process.platform!=='win32'&&(statSync(file).mode&0o077)!==0)throw Error('Editorial credential must have mode 0600.');
const {token}=JSON.parse(readFileSync(file,'utf8'));
if(!/^ec_pat_[A-Za-z0-9_-]+$/.test(token))throw Error('Invalid EmDash credential.');
process.stdout.write(JSON.stringify({Authorization:'Bearer '+token,'X-EmDash-Request':'1'}));
