import {useState} from 'react'
import {useSearchParams} from 'react-router-dom'
import Card from '../components/Card'
import {useStore} from '../store'
import {unit} from '../lib'
export default function Shop({products,wishOnly}){
 const [sp]=useSearchParams(),{wish}=useStore(),[cat,setCat]=useState(sp.get('cat')||''),[max,setMax]=useState(''),[sort,setSort]=useState('')
 if(!products)return <div className="load"><span className="spin"/></div>
 const q=(sp.get('q')||'').toLowerCase(),cats=[...new Set(products.map(p=>p.category).filter(Boolean))]
 let L=products.filter(p=>(!wishOnly||wish.includes(p.id))&&(!cat||p.category===cat)&&(!max||unit(p)<=+max)&&(!q||(p.name+p.brand+p.description).toLowerCase().includes(q)))
 if(sort==='lo')L=[...L].sort((a,b)=>unit(a)-unit(b));if(sort==='hi')L=[...L].sort((a,b)=>unit(b)-unit(a));if(sort==='pop')L=[...L].sort((a,b)=>b.rating-a.rating)
 return <section className="page"><h1>{wishOnly?'Wishlist':'Shop'}</h1>
  <div className="filters"><select value={cat} onChange={e=>setCat(e.target.value)}><option value="">All categories</option>{cats.map(c=><option key={c}>{c}</option>)}</select>
   <input type="number" min="0" placeholder="Max price (PKR)" value={max} onChange={e=>setMax(e.target.value)}/>
   <select value={sort} onChange={e=>setSort(e.target.value)}><option value="">Sort</option><option value="lo">Price: low to high</option><option value="hi">Price: high to low</option><option value="pop">Popularity</option></select></div>
  {L.length?<div className="grid">{L.map(p=><Card key={p.id} p={p}/>)}</div>:<p>No products found.</p>}</section>}
