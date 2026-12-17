import React from 'react'
import SantaGift from './SantaGift'
import {DealSky} from './Template'
import './holiday-shop.css'

const budgets = [5000, 10000, 25000, 50000]
const label = limit => 'Under Rs ' + limit.toLocaleString('en-US')
const guide = '/stock-clearance'

export function HolidayStrip({toolbar}){
  return <aside className="holiday-strip">
    <DealSky/>
    <a href={guide}>Holiday gift guide <span aria-hidden="true">→</span></a>
    {budgets.slice(0,3).map(limit =>
      <a key={limit} href={guide+'?under='+limit}>{label(limit)}</a>)}
    {toolbar}
  </aside>
}

export function GiftGuide({catalog,money,toolbar}){
  const query = Number(new URLSearchParams(location.search).get('under'))
  const limit = budgets.includes(query) ? query : Infinity
  const products = Object.values(catalog).filter(p => p.price>0 && p.price<limit && p.image)
  return <main className="gift-guide">
    <header>
      <SantaGift/>
      <div className="greeting-snow" aria-hidden="true"/>
      <div className="gift-intro">
        <p>Holiday gift guide</p>
        <h1>Holiday Sale <em>2027</em></h1>
      <nav aria-label="Gift budget">
        {[Infinity,...budgets].map(value =>
          <a key={value} aria-current={value===limit?'page':undefined}
             href={value===Infinity?guide:guide+'?under='+value}>
            {value===Infinity?'All gifts':label(value)}
          </a>)}
      </nav>
      {toolbar}
      </div>
    </header>
    <h2>{products.length} {limit===Infinity?'gift ideas':'gifts '+'under '+money(limit)}</h2>
    <div className="gift-grid">
      {products.map(p=><a key={p.url} href={p.url} className="font-light">
        <div className="aspect-square relative"><img src={p.image} loading="lazy" alt=""/></div>
        <h3>{p.name}</h3>
        <strong>{money(p.price)}</strong>
      </a>)}
    </div>
  </main>
}
