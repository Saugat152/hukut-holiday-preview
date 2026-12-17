const {chromium}=require('playwright')
;(async()=>{
const browser=await chromium.launch({channel:'msedge'})
const p=await browser.newPage()
let errors=new Set()
p.on('pageerror',e=>errors.add(e.message.slice(0,145)))
p.on('console',m=>{if(['warning','error'].includes(m.type()))errors.add(m.text().slice(0,115))})
p.on('response',r=>{if(r.status()>=400)errors.add(r.url().slice(0,110))})
for(let [path,width,height,name] of [['',1440,920,'desk'],['',390,844,'phone'],['mobile-phones',1440,920,'category'],['xiaomi-pad-8',1440,920,'product']]){
await p.setViewportSize({width,height})
await p.goto('http://127.0.0.1:5173/'+path)
await p.waitForTimeout(3200)
console.log(path,width,await p.locator('img').count(),await p.evaluate(()=>document.body.scrollWidth))
console.log(await p.evaluate(()=>Array.from(document.images).slice(5,14).map(i=>i.naturalWidth)));await p.screenshot({path:name+'.png'})
}
console.log([...errors].slice(0,15))
await p.getByText('Buy Now',{exact:true}).locator('visible=true').count().catch(()=>{})
await p.locator('button:visible').filter({hasText:'Buy Now'}).first().click({timeout:2500})
await p.waitForTimeout(700);console.log(p.url(),(await p.innerText('body')).includes('Total Rs 59,999'))
await browser.close()})().catch(e=>{console.log(e.message);process.exit(1)})

