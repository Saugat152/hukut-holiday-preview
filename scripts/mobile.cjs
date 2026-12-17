const {chromium}=require('playwright'),fs=require('fs'),crypto=require('crypto')
fs.mkdirSync('raw',{recursive:true});fs.mkdirSync('public/media',{recursive:true})
;(async()=>{
const browser=await chromium.launch({channel:'msedge'})
const ctx=await browser.newContext({viewport:{width:390,height:844}})
let files={},pending=[]
ctx.on('response',r=>{
const type=r.request().resourceType(),url=r.url()
if(!['stylesheet','font','image'].includes(type)||!r.ok()||!/^https:\/\/(cdn\.)?hukut.com\//.test(url))return
let ext=type==='stylesheet'?'css':type==='font'?'woff2':r.headers()['content-type']?.split('/')[1]?.split(/[+;]/)[0]||'webp'
if(!/^\w+$/.test(ext))return
let file='/media/'+crypto.createHash('md5').update(url).digest('hex').slice(0,14)+'.'+ext
pending.push(r.body().then(b=>{if(b.length){fs.writeFileSync('public'+file,b);files[url]=file}}).catch(()=>{}))
})
let routes=process.argv.slice(2)
async function run(){
while(routes.length){
let slug=routes.shift(),p=await ctx.newPage()
try{
await p.goto('https://hukut.com/'+(slug==='small'?'':slug),{waitUntil:'domcontentloaded',timeout:40000})
await p.waitForTimeout(slug==='small'?5200:3400)
await p.evaluate(()=>{for(let i of document.images)i.loading='eager'})
await p.waitForTimeout(1500)
let data=await p.evaluate(()=>{
let css=[...document.querySelectorAll('link[rel=stylesheet]')].map(i=>i.href)
for(let i of document.images){i.src=i.currentSrc||i.src;i.removeAttribute('srcset');i.removeAttribute('sizes');i.loading='lazy'}
document.querySelectorAll('script,iframe,noscript,source,link,style,object,embed,video').forEach(e=>e.remove())
return {css,title:document.title,body:document.body.className,html:document.body.innerHTML}
})
fs.writeFileSync('raw/'+slug+'.json',JSON.stringify(data)); console.log(slug,data.title,data.html.length)
await p.waitForTimeout(slug==='small'?6500:1600)
}catch(e){console.log(slug,e.message.slice(0,80))}
await p.close()
fs.writeFileSync('raw/map-'+process.argv[2]+'.json',JSON.stringify(files))
}}
await Promise.all([run(),run(),run()]);await Promise.allSettled(pending)
fs.writeFileSync('raw/map-'+process.argv[2]+'.json',JSON.stringify(files))
await browser.close()})()

