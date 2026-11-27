import {lazy,Suspense,useEffect,useState} from 'react'
import {Routes,Route,Link,NavLink,useNavigate,Navigate} from 'react-router-dom'
import {ShoppingCart,Heart,Search,Sun,Moon,Menu,MessageCircle,User} from 'lucide-react'
import {useStore} from './store'
import {sb,DEMO,getProducts} from './lib'
import Home from './pages/Home'
import Shop from './pages/Shop'
import Product from './pages/Product'
import {Cart,Checkout,Orders} from './pages/Orders'
import Auth from './pages/Auth'
import Info from './pages/Info'
const Admin=lazy(()=>import('./pages/Admin'))
export default function App(){
 const {cart,wish,theme,setTheme,user,toast}=useStore(),nav=useNavigate(),[q,setQ]=useState(''),[open,setOpen]=useState(false)
 const [products,setProducts]=useState(null),[err,setErr]=useState('')
 const load=()=>getProducts().then(setProducts).catch(e=>setErr(e.message))
 useEffect(()=>{load()},[])
 const P={products,reload:load,err}
 return <>
  {DEMO&&<div className="demo">DEMO MODE: sample products, data saved only in this browser. Configure Supabase (.env) for real accounts, orders and admin.</div>}
  <header className="nav glass"><Link to="/" className="logo">M.A.N <b>3D</b> SHOPPING STORE</Link>
   <form className="search" onSubmit={e=>{e.preventDefault();nav('/shop?q='+encodeURIComponent(q))}}><Search size={16}/><input value={q} onChange={e=>setQ(e.target.value)} placeholder="Search products"/></form>
   <nav className={open?'open':''} onClick={()=>setOpen(false)}><NavLink to="/shop">Shop</NavLink><NavLink to="/about">About</NavLink><NavLink to="/contact">Contact</NavLink>{user?<><NavLink to="/orders">My Orders</NavLink><NavLink to="/admin">Admin</NavLink><a href="#/" onClick={()=>sb.auth.signOut()}>Logout</a></>:<><NavLink to="/login">Login</NavLink><NavLink to="/register" className="btn sm">Register</NavLink></>}</nav>
   <button className="ic" aria-label="theme" onClick={()=>setTheme(theme==='dark'?'light':'dark')}>{theme==='dark'?<Sun size={18}/>:<Moon size={18}/>}</button>
   <Link className="ic" to="/wishlist" aria-label="wishlist"><Heart size={18}/>{wish.length>0&&<i>{wish.length}</i>}</Link>
   <Link className="ic" to="/cart" aria-label="cart"><ShoppingCart size={18}/>{cart.length>0&&<i>{cart.reduce((a,b)=>a+b.qty,0)}</i>}</Link>
   <button className="ic burger" aria-label="menu" onClick={()=>setOpen(!open)}><Menu size={20}/></button></header>
  <main>{err&&<p className="err">Could not load products: {err}</p>}
   <Suspense fallback={<div className="load"><span className="spin"/></div>}><Routes>
    <Route path="/" element={<Home {...P}/>}/><Route path="/shop" element={<Shop {...P}/>}/><Route path="/wishlist" element={<Shop {...P} wishOnly/>}/>
    <Route path="/product/:id" element={<Product {...P}/>}/><Route path="/cart" element={<Cart/>}/><Route path="/checkout" element={<Checkout/>}/><Route path="/orders" element={<Orders/>}/>
    <Route path="/login" element={<Auth/>}/><Route path="/register" element={<Auth register/>}/><Route path="/admin" element={<Admin {...P}/>}/>
    <Route path="/about" element={<Info k="about"/>}/><Route path="/contact" element={<Info k="contact"/>}/><Route path="/privacy" element={<Info k="privacy"/>}/><Route path="/terms" element={<Info k="terms"/>}/><Route path="/returns" element={<Info k="returns"/>}/>
    <Route path="*" element={<div className="page center"><h1>404</h1><p>Page not found.</p><Link className="btn" to="/">Go home</Link></div>}/></Routes></Suspense></main>
  <footer className="glass"><div><b>M.A.N 3D SHOPPING STORE</b><p>Premium shopping across Pakistan. Cash on Delivery.</p></div>
   <div className="links"><Link to="/about">About</Link><Link to="/contact">Contact</Link><Link to="/privacy">Privacy</Link><Link to="/terms">Terms</Link><Link to="/returns">Returns &amp; Refunds</Link></div></footer>
  <a className="wa" href="https://wa.me/920000000000" target="_blank" rel="noreferrer" aria-label="WhatsApp"><MessageCircle/></a>
  {toast&&<div className="toast">{toast}</div>}</>}
