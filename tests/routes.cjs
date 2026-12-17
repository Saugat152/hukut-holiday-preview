const {chromium}=require('playwright')
const {pages,catalog}=require('../public/catalog.json')
;(async()=>{
const browser=await chromium.launch({channel:'msedge'})
const urls=Object.keys(pages).filter(s=>s!=='small')
let issues=new Set()
async function run(){
 const p=await browser.newPage()
 await p.route('**/*',r=>r.request().resourceType()==='image'?r.fulfill({status:204}):r.continue())
 p.on('pageerror',e=>issues.add(p.url()+' '+e.message.slice(0,90)))
 while(urls.length){
  let slug=urls.shift()
  await p.goto('http://127.0.0.1:5173/'+slug,{waitUntil:'domcontentloaded'})
  await p.locator('.season > nav.sticky .nav-snow').first().waitFor({state:'attached',timeout:20000}).catch(()=>issues.add(slug))
 }
}
await Promise.all([run(),run(),run()])
console.log('Checked',Object.keys(pages).length-1,'routes. Issues:',[...issues])
if(issues.size)process.exitCode=1
await browser.close()
})()

