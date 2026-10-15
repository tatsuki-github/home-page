import{readFile}from'node:fs/promises';
import{cms}from'./cms-client';
const client=await cms();const [command,input]=process.argv.slice(2);
if(command==='tools'){console.log((await client.rpc('tools/list')).tools.map((t:any)=>({name:t.name,description:t.description,inputSchema:t.inputSchema})));}
else if(command){const args=input?JSON.parse(await readFile(input,'utf8')):{};console.log(JSON.stringify(await client.call(command,args),null,2));}
else console.log('Usage: npm run cms -- tools | <MCP tool name> <input.json>');
