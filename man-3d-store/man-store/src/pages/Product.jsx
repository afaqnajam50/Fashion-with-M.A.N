import {lazy,Suspense,useState} from 'react'
import {useParams} from 'react-router-dom'
import Card from '../components/Card'
import {useStore} from '../store'
import {pkr,unit} from '../lib'
const Viewer=lazy(()=>import('../components/Viewer'))
export default function Product({products}){
 const {id}=useParams(),{add}=useStore(),[qty,setQty]=useState(1),[i,setI]=useState(0)
 if(!products)return <div className="load"><span className="spin"/></div>
 const p=products.find(x=>x.id===id);if(!p)return <div className="page center"><h1>Product not found</h1></div>
 document.title=p.name+' | M.A.N 3D SHOPPING STORE'
 return <section className="page"><div className="detail">
  <div>{p.model_url?<Suspense fallback={<span className="spin"/>}><Viewer url={p.model_url}/></Suspense>:<img className="pimg" src={p.images?.[i]} alt={p.name}/>}
   <div className="thumbs">{(p.images||[]).map((s,n)=><img key={n} src={s} alt="" onClick={()=>setI(n)}/>)}</div></div>
  <div><h1>{p.name}</h1><small>{p.brand} · {p.category} · ★{p.rating}</small>
   <div className="pr big"><b>{pkr(unit(p))}</b>{p.discount_price&&<s>{pkr(p.price)}</s>}</div><p>{p.description}</p>
   <p>{p.stock>0?`In stock (${p.stock})`:'Out of stock'}</p>
   <div className="qty"><button onClick={()=>setQty(Math.max(1,qty-1))}>-</button><span>{qty}</span><button onClick={()=>setQty(Math.min(p.stock||1,qty+1))}>+</button></div>
   <button className="btn" disabled={p.stock<1} onClick={()=>add(p,qty)}>Add to cart</button></div></div>
  <h2>Related products</h2><div className="grid">{products.filter(x=>x.category===p.category&&x.id!==p.id).slice(0,4).map(x=><Card key={x.id} p={x}/>)}</div></section>}
