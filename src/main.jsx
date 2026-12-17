import React,{useState,useMemo} from 'react'
import {createRoot} from 'react-dom/client'
import {renderNode,scrollRail,saleLabel as holidaySale} from './Template'
import {GiftGuide,HolidayStrip} from './HolidayShop'
import './style.css'
import './season.css'

const read=async url=>(await fetch(url)).json()
const money=value=>'Rs '+value.toLocaleString('en-US')
const path=decodeURI(location.pathname).replace(/\/$/,'')
const mobile=matchMedia('(max-width: 639px)')
const search=new URLSearchParams(location.search).get('q')||''
const productsFor=(catalog,q)=>Object.values(catalog).filter(p=>q.toLowerCase().split(/[-\s]+/).every(w=>(p.url+' '+p.name).toLowerCase().includes(w)))

function Results({items}){
 return items.length?items.map(p=><a key={p.url} href={p.url} className="ui-flex ui-items-center ui-gap-4 ui-p-3 hover:ui-bg-gray-50">
 <img src={p.image} alt="" className="ui-w-16 ui-h-16 ui-object-contain" loading="lazy"/>
 <div>{p.name}<div className="ui-font-semibold">{money(p.price)}</div></div></a>):<p className="ui-p-4">No matching products. <a href="/all-categories" className="ui-text-blue-700">Browse all categories</a></p>
}

function Product({item,add}){
 return <main className="ui-mx-auto ui-max-w-6xl ui-p-6 ui-min-h-screen">
 <a href="/">Home</a> › {item.name}
 <div className="ui-grid md:ui-grid-cols-2 ui-gap-8 ui-my-10">
 <img src={item.image} alt={item.name} className="ui-bg-gray-50 ui-rounded-2xl ui-w-full ui-object-contain ui-h-96 ui-p-8"/>
 <section><h1 className="ui-text-3xl ui-font-bold">{item.name}</h1>
 <p className="ui-my-6 ui-text-2xl">{money(item.price)}</p>
 <button className="action" onClick={add}>Add to Cart</button></section></div></main>
}

function Cart({cart,catalog,update,notice}){
 const entries=Object.entries(cart)
 return <main className="ui-mx-auto ui-max-w-5xl ui-p-6 ui-min-h-screen">
 <h1 className="ui-text-3xl ui-my-6 ui-font-semibold">My Cart</h1>
 {entries.map(([url,n])=><div key={url} className="cart-item">
 <img src={catalog[url].image} alt="" className="ui-w-20 ui-h-20 ui-object-contain"/><a href={url} className="ui-flex-1">{catalog[url].name}</a>
 <div className="cart-quantity">
   <button aria-label={(n===1?'Remove ':'Decrease quantity of ')+catalog[url].name} onClick={()=>update(url,n-1)}>−</button>
   {n}
   <button aria-label={'Increase quantity of '+catalog[url].name} onClick={()=>update(url,n+1)}>+</button>
 </div>
 <strong>{money(n*catalog[url].price)}</strong></div>)}
 <div aria-live="polite" className="ui-text-right ui-my-6 ui-text-xl">Total {money(entries.reduce((s,[url,n])=>s+n*catalog[url].price,0))}</div>
 <div className="ui-flex ui-justify-between ui-items-center"><a href="/">Continue shopping</a><button className="action" onClick={notice}>Checkout</button></div></main>
}

function Store({tree,catalog,slug,custom,title}){
 const [panel,show]=useState(null),[message,notify]=useState('')
 const [cart,setCart]=useState(()=>JSON.parse(localStorage.getItem('preview-cart')||'{}'))
 function update(url,n){
  const next={...cart,[url]:n}
  if(!n)delete next[url]
  localStorage.setItem('preview-cart',JSON.stringify(next)); setCart(next)
 }
 function add(){update(path,(cart[path]||0)+1);location.href='/cart'}
 const demo=()=>notify('This is a storefront preview. Accounts, payments and live store services are unavailable.')
 const [festive,setFestive]=useState(()=>localStorage.getItem('hukut-theme')!=='normal')
 React.useEffect(()=>{
   const name=festive && slug==='stock-clearance'?'Holiday gift guide':title
   document.title=name+' | Hukut'
 },[festive,slug,title])
 const home=(slug==='home'||slug==='small')
 const toolbarIndex = festive ? tree.findIndex(node =>
   node[2]?.some(child => child[1]?.['aria-label']==='Chat with us on WhatsApp')
 ) : -1
 const saleLabel=festive?holidaySale:'Stock Clearance'
 const body=useMemo(()=>{
   const toggleMode=()=>{
     localStorage.setItem('hukut-theme',festive?'normal':'festive')
     setFestive(!festive)
   }
   const mode={home,festive,toggleMode}
   const controls=toolbarIndex<0 ? null : renderNode(tree[toolbarIndex],toolbarIndex,mode)
   return tree.map((node,i)=>{
     if(i===toolbarIndex)return controls
     if(i===2 && (custom || (festive && slug==="stock-clearance")))return null
     return renderNode(node,i,home && i===2 ? {...mode,controls} : mode)
   })
 },[tree,home,festive,slug,custom,toolbarIndex])
 function click(e){
  const target=e.target,b=target.closest('button'),a=target.closest('a')
  if(!target.closest('.search-panel,input'))show(null)
  if(a){
   if(b?.querySelector('img[alt="Add to cart"]') && catalog[a.pathname]){
    e.preventDefault()
    update(a.pathname,(cart[a.pathname]||0)+1)
    location.href='/cart'
   }
   return
  }
  if(!b){
   const side=target.closest('.col-span-1.relative.cursor-pointer')
   if(side&&side.parentElement.querySelector('.embla')){
    const index=Array.from(side.parentElement.children).indexOf(side)
    location.href=['/','/pc-builder','/samsung-galaxy-z-fold-8-ultra','/mobile-phones'][index]||'/'
    return
   }
   if(target.closest('nav')&&target.closest('div')?.textContent.includes('Pickup Location'))location.href='/store-pickup'
   return
  }
  const label=b.textContent.trim()||b.getAttribute('aria-label')||''
  if(/Go to slide/.test(label))return
  if(/My Cart/.test(label))location.href='/cart'
  else if(/All Categories/.test(label)||b.matches('nav button.p-1.shrink-0')){
   const rect=b.getBoundingClientRect()
   show(panel?.menu?null:{menu:true,style:{top:rect.bottom,left:Math.max(8,rect.left),width:260}})
  }
  else if(/Sign In|Profile|WhatsApp|Subscribe|wishlist|Connect to Store/i.test(label))demo()
  else if(catalog[path]&&(/Buy Now|Add to Cart/i.test(label)||b.parentElement.textContent.trim()==='Buy Now'))add()
  else if(scrollRail(b))return
  else if(/Read Full Specs|Specification|Rating & Review|Product Overview/.test(label)){
   const headings=[...document.querySelectorAll('h2,h3')];headings.find(h=>h.textContent.includes(label.startsWith('Read')?'Spec':label))?.scrollIntoView({behavior:'smooth'})
  } else if(/GB|TB/.test(label)){
   b.parentElement.querySelectorAll('button').forEach(x=>x.classList.toggle('selected-choice',x===b))
  }
 }
 function input(e){
  if(!e.target.placeholder?.startsWith('Search'))return
  const {bottom,left,width}=e.target.getBoundingClientRect(),q=e.target.value.trim()
  show(q?{q,style:{top:bottom+5,...(innerWidth<768?{left:8,right:8}:{left,width})}}:null)
 }
 const toolbar = body[toolbarIndex]
 const filled=slug==='cart'&&Object.keys(cart).length
 const term=search||path.split('/').pop().replaceAll('-',' ')
 return <div className={festive ? 'festive season '+(home?'season-home':'season-inner') : 'normal'} onClick={click} onInput={input} onSubmit={e=>{e.preventDefault();demo()}} onKeyDown={e=>{
 if(e.key==='Escape'){show(null);notify('')}
 if(e.key==='Enter'&&panel?.q&&e.target.matches('input')){e.preventDefault();location.href='/search?q='+encodeURIComponent(panel.q)}
 }}>
 {home && <a className="skip-store" href="#storefront">Skip to products</a>}
 {body.slice(0,2)}
 {home && <h1 className="store-title" id="storefront" tabIndex={-1}>Hukut electronics store</h1>}
 {festive && !home && slug!=='stock-clearance' && <HolidayStrip toolbar={toolbar}/>}
 {festive && slug==='stock-clearance' ? <GiftGuide toolbar={toolbar} catalog={catalog} money={money}/> :
 filled ? <Cart {...{cart,catalog,update}} notice={demo}/> :
 !custom ? body[2] :
 catalog[path]?<Product item={catalog[path]} add={add}/>:<main className="ui-max-w-6xl ui-mx-auto ui-p-5 ui-min-h-screen"><h1 className="ui-text-2xl ui-my-6 ui-font-bold">{term}</h1><div className="ui-grid md:ui-grid-cols-3"><Results items={productsFor(catalog,term)}/></div></main>}
 {body.slice(3).map((node,i)=>i+3===toolbarIndex?null:node)}
 {panel&&<div className="search-panel" style={panel.style}>{panel.menu?
 ['All Categories','Mobile Phones','Laptops','Earbuds','Tablets','Speakers','Smartwatches','PC Components','Monitor','PC Accessories','Drones','PlayStation',saleLabel].map(name=>
 <a key={name} className="ui-block ui-p-2 hover:ui-bg-blue-50 hover:ui-text-blue-700" href={name===saleLabel?'/stock-clearance':'/'+name.toLowerCase().replaceAll(' ','-')}>{name}</a>):
 <Results items={productsFor(catalog,panel.q).slice(0,8)}/>}</div>}
 {message&&<div className="dialog" role="dialog" onClick={()=>notify('')}><div className="ui-rounded-2xl ui-bg-white ui-p-6 ui-max-w-sm"><p className="ui-mb-5">{message}</p><button className="action">Close</button></div></div>}
 </div>
}

async function start(){
 const {catalog,pages}=await read('/catalog.json')
 const slug=path.slice(1)||(mobile.matches?'small':'home')
 const custom=!Object.hasOwn(pages,slug)
 const tree=await read('/pages/'+(custom?(mobile.matches?'small':'home'):slug)+'.json')
 const title=pages[slug]||catalog[path]?.name||"Search"
 createRoot(document.getElementById('root')).render(<Store {...{tree,catalog,slug,custom,title}}/>)
}
start()
