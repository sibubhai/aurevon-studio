import {chromium} from 'playwright';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {writeFile,readFile,lstat} from 'node:fs/promises';
const [root,file]=process.argv.slice(2);
const browser=await chromium.launch({channel:process.env.AUREVON_BROWSER||undefined});
try {
const page=await browser.newPage({viewport:{width:+process.argv[5],height:+process.argv[6]}});
page.on('pageerror',e=>console.error(e));
await page.route('**/*',r=>{
 const url=new URL(r.request().url());
 const p=path.resolve(root,'.'+url.pathname);
 if(url.origin!=='https://layout.invalid'||!p.startsWith(root+path.sep))return r.abort();
 return r.fulfill({path:p});
});
await page.goto(`https://layout.invalid/index.html?w=${process.argv[5]}&h=${process.argv[6]}`);
await page.waitForFunction(()=>window.ready||window.err,null,{timeout:15000});
const gpu=await page.evaluate(()=>window.gpu);
console.log('WebGL:',gpu);
const n=Number(process.argv[4]||1);
const recover=n>1 && process.argv[9]==='--verified-resume';
const hash=b=>createHash('sha256').update(b).digest('hex');
let reused=0;
for(let i=0;i<n;i++){
const dest=n===1?file:path.join(file,'f'+String(i).padStart(6,'0')+'.jpg');
if(recover){
 for(const name of [dest,dest+'.sha256']){
  const st=await lstat(name).catch(e=>{if(e.code!=='ENOENT')throw e});
  if(st&&(!st.isFile()||st.nlink!==1))throw Error('Unsafe frame cache entry');
 }
 try{
  const old=await readFile(dest);
  if(old.length>4&&old.readUInt16BE(0)===0xffd8&&old.readUInt16BE(old.length-2)===0xffd9&&hash(old)===await readFile(dest+'.sha256','ascii')){
   reused++;continue
  }
 }catch(e){if(e.code!=='ENOENT')throw e}
}
const data=await page.evaluate(t=>{if(window.err) throw Error(window.err);window.renderTime(t); return document.getElementById('c').toDataURL('image/jpeg',.94)},n===1?+process.argv[7]:i/Number(process.argv[8]||30));
const bytes=Buffer.from(data.split(',')[1],'base64');
await writeFile(dest,bytes);
if(recover)await writeFile(dest+'.sha256',hash(bytes));
}
if(recover)console.log('Verified cached frames',reused,'of',n);
}finally{await browser.close()}

