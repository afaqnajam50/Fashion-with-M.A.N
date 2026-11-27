import {Link} from 'react-router-dom'
import {Heart} from 'lucide-react'
import {useStore} from '../store'
import {pkr,unit} from '../lib'
export default function Card({p}){const {add,wish,toggleWish}=useStore()
 return <div className="card glass"><button className={'heart'+(wish.includes(p.id)?' on':'')} aria-label="wishlist" onClick={()=>toggleWish(p.id)}><Heart size={16}/></button>
  <Link to={'/product/'+p.id}><img src={p.images?.[0]} alt={p.name} loading="lazy"/><h3>{p.name}</h3></Link>
  <small>{p.brand} · {p.category} · ★{p.rating}</small>
  <div className="pr"><b>{pkr(unit(p))}</b>{p.discount_price&&<s>{pkr(p.price)}</s>}</div>
  <button className="btn" disabled={p.stock<1} onClick={()=>add(p)}>{p.stock<1?'Out of stock':'Add to cart'}</button></div>}
