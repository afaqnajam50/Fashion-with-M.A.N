import {lazy,Suspense} from 'react'
import {Link} from 'react-router-dom'
import Card from '../components/Card'
const Hero3D=lazy(()=>import('../components/Hero3D'))
export default function Home({products}){
 const L=products||[],cats=[...new Set(L.map(p=>p.category).filter(Boolean))]
 const Row=({t,a})=><section className="page"><h2>{t}</h2><div className="grid">{a.slice(0,4).map(p=><Card key={p.id} p={p}/>)}</div></section>
 return <>
  <section className="hero"><div><h1>Shop the <span>future</span> in 3D</h1><p>Premium products, delivered across Pakistan. Pay on delivery.</p><Link className="btn" to="/shop">Shop Now</Link></div>
   <div className="hero3d"><Suspense fallback={<span className="spin"/>}><Hero3D/></Suspense></div></section>
  <section className="page"><h2>Categories</h2><div className="chips">{cats.map(c=><Link key={c} className="chip glass" to={'/shop?cat='+encodeURIComponent(c)}>{c}</Link>)}</div></section>
  <Row t="Featured" a={L.filter(p=>p.featured)}/><Row t="Latest" a={L}/><Row t="Best selling" a={[...L].sort((a,b)=>b.rating-a.rating)}/>
  <Row t="Special offers" a={L.filter(p=>p.discount_price)}/></>}
