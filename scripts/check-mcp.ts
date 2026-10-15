import{cms}from'./cms-client';
const c=await cms();const list=await c.rpc('tools/list');console.log('EmDash MCP connected:',list.tools.length,'tools');for(const name of ['content_get','content_update','content_create','content_publish'])console.log(name,list.tools.some((t:any)=>t.name===name));
const item=await c.call('content_get',{collection:'posts',id:'kiji-2305-01'});console.log('MCP article read:',Object.keys(item),Boolean(item._rev));
