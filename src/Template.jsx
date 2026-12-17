import React,{useState,useEffect,useRef} from 'react'
import HolidayGreeting from './HolidayGreeting'
import DealFireworks from './DealFireworks'
import NavSnow from './NavSnow'
import SantaLogo from './SantaLogo'
import NewYearCountdown from './NewYearCountdown'

// Positions follow the open sky between the two cloud banks.
const stars = [
  [19,15],[24,32],[29,21],[32,48],[36,13],[39,35],[43,61],[45,18],
  [49,38],[52,11],[55,68],[57,28],[61,46],[63,15],[66,60],[68,32],
  [72,12],[74,48],[78,24],[84,52],[87,16],[91,35],[96,20]
]

export function DealSky() {
  return <div className="deal-sky" aria-hidden="true">
    {stars.map(([x,y],i) => <span key={x} style={{
      left:x+'%', top:y+'%', width:[1.5,1,2.2,1.3,1.8][i%5]+'px',
      animationDuration:(3.2 + i*1.7%3)+'s', animationDelay:-(i*2.3%5)+'s'
    }}/>)}
    <svg viewBox="0 0 32 32" fill="#fff2c9">
      <path d="M15 2A14 14 0 1 0 30 19C17 24 7 13 15 2Z"/>
    </svg>
  </div>
}

// Keep the snapshot's sale URL and product data intact.
export const saleLabel='Holiday Sale'
const saleCopy=new Map([
 ['Stock Clearance',saleLabel],
 ['Check back soon for stock clearance deals.','Check back soon for holiday deals.']
])

function swapHolidayLinks(items){
 const builder=items.find(item=>item[1]?.href==='/pc-builder')
 if(!builder)return items
 // Desktop groups the sale links together. Mobile lists each link directly.
 const group=items.find(item=>item[2]?.[0]?.[1]?.href==='/stock-clearance')
 const sale=group?.[2][0] ?? items.find(item=>item[1]?.href==='/stock-clearance')
 if(!sale)return items
 return items.map(item=>{
  if(item===builder)return sale
  if(item===sale)return builder
  if(item===group)return [group[0],group[1],[builder,...group[2].slice(1)]]
  return item
 })
}

// Render the local page trees. No site scripts or form actions are loaded.
export function renderNode(node,key,mode,navHeader=false){
 const {home,festive,toggleMode}=mode
 if(typeof node==='string')return festive?(saleCopy.get(node)??node):node
 const [tag,props,source]=node
 if(festive && tag==='img' && (props.alt==='Hukut Logo' || props.alt==='Hukut' && props.src==='/media/96b43556eab4de.webp'))
   return <SantaLogo key={key} logo={props}/>
 const children=festive && tag==='div' && props.className?.includes('items-center')
   ? swapHolidayLinks(source) : source
 if(navHeader) return <div key={key} {...props}>
   <NavSnow/>
   <div className="nav-fireworks" aria-hidden="true">
     <DealFireworks/>
     <DealFireworks offset={-2.7}/>
   </div>
   {children.map((child,i)=>renderNode(child,i,mode))}
 </div>
 if(home && festive && tag==='section' && children.some(hasSlideshow))
   return <section key={key} {...props}>
     {children.map((child,i)=>renderNode(child,i,mode))}
     <NewYearCountdown><DealSky/></NewYearCountdown>
     {mode.controls}
   </section>
 if(home && festive && tag==='section' && props.style?.background && children.some(hasBrandSelect))
   return <section key={key} {...props}>
     {children.map((child,i)=>renderNode(child,i,mode))}
     <DealSky/>
     <DealFireworks/>
   </section>
 if(festive && (home || props.className?.includes('font-tertiary')) && tag==='h2' && children.length===1 && typeof children[0]==='string'){
  const title=children[0]
  const [accent]=title.match(/Deal Hub$|looking for this\?$|Use Case$|mobile phones$|\S+$/) || ['']
  return <h2 key={key} {...props}>{title.slice(0,title.length-accent.length)}<span className="title-accent">{accent}</span></h2>
 }
 if(props.className?.split(' ').includes('embla') && children[0]?.[2]?.[0]?.[2]?.length>1)
   return <Banner key={key} frame={node} mode={mode}/>
 if(tag==='img' && props.alt==='Infinix GT 50 PRO')return <img {...props} key={key} fetchpriority="high"/>
 const navbar=festive && tag==='nav' && props.className?.includes('sticky')
 const attributes={...props,key}
 if(tag==='input' && props.placeholder?.startsWith('Search')){
   Object.assign(attributes,{'aria-label':'Search products',name:'q',autoComplete:'off',enterKeyHint:'search'})
 }
 if(tag==='button' && !props['aria-label'] && children[0]?.[0]==='svg'){
   const icon=children[0][1].className?.split(' ')[1]
   const label={'lucide-menu':'All Categories','lucide-shopping-cart':'My Cart',
     'lucide-chevron-left':'Previous items','lucide-chevron-right':'Next items'}[icon]
   if(label)attributes['aria-label']=label
 }
 const element=React.createElement(tag,attributes,children.length?children.map((child,i)=>renderNode(child,i,mode,navbar && i===0)):undefined)
 if(tag==='button' && props['aria-label']==='Chat with us on WhatsApp')
   return <React.Fragment key={key}>
     <button className="theme-switch" type="button" role="switch" aria-checked={festive}
       aria-label="Festive mode" title={festive?'Switch to normal mode':'Switch to festive mode'}
       onClick={toggleMode}>
       <span className="theme-track" aria-hidden="true"><span/></span>
       {festive?'Festive':'Normal'}
     </button>
     {festive && <HolidayGreeting autoOpen={home}/>}
     {element}
   </React.Fragment>
 return element
}

function hasSlideshow(node){
 return Array.isArray(node) && (node[1].className?.split(' ').includes('embla') || node[2].some(hasSlideshow))
}

function hasBrandSelect(node){
 return Array.isArray(node) && (node[0]==='select'||node[2].some(hasBrandSelect))
}

function Banner({frame,mode}){
 const [,props,children]=frame
 const viewport=children[0],track=viewport[2][0],slides=track[2]
 const [index,set]=useState(()=>Math.max(0,slides.findIndex(s=>JSON.stringify(s).includes('Infinix GT 50'))))
 const start=useRef(0)
 const move=delta=>set(i=>(i+delta+slides.length)%slides.length)
 useEffect(()=>{
   if(matchMedia('(prefers-reduced-motion: reduce)').matches)return
   const id=setTimeout(()=>move(1),5000)
   return ()=>clearTimeout(id)
 },[index])
 const links={
   mac:['MacBook Air','/apple-macbook-air-m5-2026'],
   4:['laptops','/laptops'],
   5:['Samsung Galaxy Z Fold8 Ultra','/samsung-galaxy-z-fold-8-ultra'],
   11:['Lenovo Legion monitors','/lenovo-legion-27q-10-27-qhd-ips-240hz-flat-gaming-monitor-price-in-nepal'],
   'Find x10 Pro Max':['OPPO Find X10 Pro Max','/oppo-find-x10-pro-max-price-in-nepal'],
   'Infinix GT 50 PRO':['Infinix GT 50 Pro','/infinix-gt-50-pro-price-in-nepal']
 }
 return <div {...props} role="region" aria-label="Featured offers"
 onTouchStart={e=>start.current=e.touches[0].clientX}
 onTouchEnd={e=>{const d=e.changedTouches[0].clientX-start.current;if(Math.abs(d)>35)move(d<0?1:-1)}}>
  <div {...viewport[1]}><div className="flex h-full banner-track" style={{transform:'translate3d(-'+index*100+'%,0,0)'}}>
  {slides.map((slide,i)=>{
    const alt=slide[2][0]?.[2]?.[0]?.[1]?.alt
    return <a {...slide[1]} key={i} href={links[alt]?.[1]||'/mobile-phones'}
      tabIndex={i===index?0:-1} aria-hidden={i!==index}
      aria-label={'Shop '+(links[alt]?.[0]||'mobile phones')}>
      {slide[2].map((child,j)=>renderNode(child,j,mode))}
    </a>
  })}
  </div></div>
  <div className="ui-absolute ui-bottom-3 ui-inset-x-0 ui-flex ui-justify-center ui-items-center ui-gap-3">
  {slides.map((_,i)=><button key={i} aria-label={'Go to slide '+(i+1)} aria-current={i===index?'true':undefined} onClick={()=>set(i)} className={'ui-rounded-full ui-transition-all '+(i===index?'ui-w-12 ui-h-2 ui-bg-white':'ui-w-1 ui-h-1 ui-bg-gray-300')}/>)}
  </div>
 </div>
}

export function scrollRail(button){
 const label=button.getAttribute('aria-label')||''
 const left=button.querySelector('.lucide-chevron-left,.lucide-arrow-left')||/left|prev/i.test(label)
 if(!left&&!button.querySelector('.lucide-chevron-right,.lucide-arrow-right')&&!/right|next products/i.test(label))return false
 let parent=button.parentElement
 while(parent&&parent.id!=='root'){
   const rail=[...parent.querySelectorAll('[data-rail],.overflow-x-auto')].find(r=>r.scrollWidth>r.clientWidth+1)
   if(rail){
     rail.scrollBy({left:(left?-1:1)*rail.clientWidth*.8,behavior:'smooth'})
     parent.querySelectorAll('button:disabled').forEach(b=>{if(b.querySelector('svg'))b.disabled=false})
     return true
   }
   parent=parent.parentElement
 }
 return false
}
