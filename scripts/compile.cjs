const fs=require('fs'),cheerio=require('cheerio')
const files=fs.readdirSync('raw')
const read=f=>JSON.parse(fs.readFileSync('raw/'+f))
const map=Object.assign({},...files.filter(f=>f.startsWith('map-')).map(read))
const catalog={},pages={},css=new Set(),missing=new Set()
fs.mkdirSync('public/pages',{recursive:true})
const camel=s=>s.replace(/-([a-z])/g,(_,c)=>c.toUpperCase())
const names={class:'className',for:'htmlFor',tabindex:'tabIndex',readonly:'readOnly',maxlength:'maxLength',value:'defaultValue',checked:'defaultChecked',autocomplete:'autoComplete',crossorigin:'crossOrigin',colspan:'colSpan',rowspan:'rowSpan',referrerpolicy:'referrerPolicy','xlink:href':'xlinkHref',fetchpriority:'fetchpriority'}
const allowed=new Set('div nav section footer header main aside form label input button select option textarea a img picture span h1 h2 h3 h4 h5 h6 p ul li ol strong small b i em u del s strike br hr article address figure figcaption pre code blockquote time details summary table tbody tr td th thead tfoot colgroup col dl dt dd sup sub mark progress svg path rect circle g line polyline polygon ellipse defs clipPath mask linearGradient radialGradient stop use title text tspan pattern filter feGaussianBlur feBlend feFlood feComposite feColorMatrix feOffset'.split(' '))
function encode(e){
 if(e.type==='text')return e.data
 if(!allowed.has(e.name))return null
 const props={}
 for(let [k,v] of Object.entries(e.attribs)){
 if(/^on|^data-(?!state)|^(action|formaction|srcset|sizes|target|integrity|ping|autofocus|contenteditable)$/i.test(k)||/javascript:/i.test(v))continue
 if(k==='style'){
 v=Object.fromEntries(v.split(';').filter(p=>p.includes(':')).map(p=>{let [a,...b]=p.trim().split(':');return [a.startsWith('--')?a:camel(a),b.join(':').trim()]}))
 if(v.transform?.includes('translate3d')){delete v.transform;if(e.children.length>1)props['data-rail']=''}
 }
 if(k==='href')v=v.replace(/^https:\/\/hukut.com\//,'/')
 if(['disabled','hidden','readonly','checked','required','multiple'].includes(k))v=true
 props[names[k]||(/^(stroke-|fill-|clip-|stop-|font-|text-|color-)/.test(k)?camel(k):k)]=v
 }
 if(e.name==='img')props.loading=props.loading||'lazy'
 return [e.name,props,e.children.map(encode).filter(Boolean)]
}
for(let f of files.filter(f=>!f.startsWith('map-'))){
 let slug=f.slice(0,-5),d=read(f),$=cheerio.load(d.html)
 if(d.html.includes("Page Not Found")||/404|not found/i.test(d.title)){console.log('skip',slug);continue}
 d.css.forEach(url=>css.add(url))
 $('img').each((_,i)=>{let src=i.attribs.src;if(map[src])i.attribs.src=map[src];else if(src&&!src.startsWith('data:'))missing.add(src)})
 $('a[href]').each((_,a)=>{
 const link=$(a),url=a.attribs.href.replace('https://hukut.com',''),img=link.find('img').first()
 const price=link.find('span,p,div').toArray().map(el=>$(el).text().trim().match(/^Rs\.?\s*([\d,]+)$/)).find(Boolean)||link.text().match(/Rs\s+([\d,]+)/)
 if(/^\/[\w.()-]+$/.test(url)&&price&&img.attr('alt')&&!catalog[url])catalog[url]={url,name:img.attr('alt'),image:img.attr('src'),price:Number(price[1].replaceAll(',',''))}
 })
 $('body>title').remove()
 $('img').slice(0,14).attr('loading','eager')
 const content=$('body').children().toArray().map(encode).filter(Boolean)
 pages[slug]=d.title
 fs.writeFileSync('public/pages/'+slug+'.json',JSON.stringify(content))
}
fs.writeFileSync('public/theme.css',[...css].map(url=>fs.readFileSync('public'+map[url],'utf8').replace(/url\(([^)]+)\)/g,(m,s)=>'url('+(map[new URL(s,url).href]||new URL(s,url).href)+')')).join('\n'))
fs.writeFileSync('public/catalog.json',JSON.stringify({catalog,pages}))
console.log(Object.keys(pages).length,Object.keys(catalog).length,'uncached',missing.size,[...missing].slice(0,2))


