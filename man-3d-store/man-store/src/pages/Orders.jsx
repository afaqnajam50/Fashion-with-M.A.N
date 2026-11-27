import {useEffect,useState} from 'react'
import {Link,useNavigate} from 'react-router-dom'
import {useStore} from '../store'
import {pkr,placeOrder,myOrders,DEMO} from '../lib'
const FREE=10000,FEE=250
export function Cart(){const {cart,setQty}=useStore(),sub=cart.reduce((a,i)=>a+i.price*i.qty,0),orig=cart.reduce((a,i)=>a+i.orig*i.qty,0)
 if(!cart.length)return <div className="page center"><h1>Your cart is empty</h1><Link className="btn" to="/shop">Continue shopping</Link></div>
 return <section className="page"><h1>Cart</h1>{cart.map(i=><div className="row glass" key={i.id}><img src={i.img} alt=""/><div><b>{i.name}</b><div>{pkr(i.price)} × {i.qty} = <b>{pkr(i.price*i.qty)}</b></div></div>
  <div className="qty"><button onClick={()=>setQty(i.id,i.qty-1)}>-</button><span>{i.qty}</span><button onClick={()=>setQty(i.id,i.qty+1)}>+</button></div><button className="lnk" onClick={()=>setQty(i.id,0)}>Remove</button></div>)}
  <div className="sum glass"><p>Discount savings: {pkr(orig-sub)}</p><p>Subtotal: <b>{pkr(sub)}</b></p><p>Delivery calculated at checkout.</p><Link className="btn" to="/checkout">Checkout</Link> <Link className="btn ghost" to="/shop">Continue shopping</Link></div></section>}
export function Checkout(){
 const {cart,setCart,user,notify}=useStore(),nav=useNavigate(),[f,setF]=useState({name:'',phone:'',email:'',city:'',district:'',address:'',notes:''}),[busy,setBusy]=useState(false),[done,setDone]=useState('')
 const sub=cart.reduce((a,i)=>a+i.price*i.qty,0),delivery=sub>=FREE?0:FEE,total=sub+delivery,s=k=>e=>setF({...f,[k]:e.target.value})
 if(done)return <div className="page center"><h1>Order placed ✓</h1><p>Your order number:</p><h2>{done}</h2><p>Pay cash on delivery.</p><Link className="btn" to="/orders">Track order</Link></div>
 if(!cart.length)return <div className="page center"><h1>Your cart is empty</h1><Link className="btn" to="/shop">Shop</Link></div>
 if(!DEMO&&!user)return <div className="page center"><h1>Please log in to place your order</h1><Link className="btn" to="/login">Login</Link></div>
 const submit=async e=>{e.preventDefault()
  if(!/^(\+92|0)3\d{9}$/.test(f.phone.replace(/[\s-]/g,'')))return notify('Enter a valid Pakistani mobile, e.g. 03001234567')
  if(f.email&&!/^\S+@\S+\.\S+$/.test(f.email))return notify('Invalid email')
  if(f.address.trim().length<10)return notify('Please enter your complete address')
  setBusy(true);try{const no=await placeOrder({...f,email:f.email||null,notes:f.notes||null,subtotal:sub,delivery,total},cart,user);setCart([]);setDone(no)}catch(x){notify('Order failed: '+x.message)}setBusy(false)}
 return <section className="page"><h1>Checkout</h1><div className="detail"><form onSubmit={submit} className="form">
  <input required placeholder="Full name" value={f.name} onChange={s('name')}/><input required placeholder="Mobile (03XXXXXXXXX)" value={f.phone} onChange={s('phone')}/><input placeholder="Email (optional)" type="email" value={f.email} onChange={s('email')}/>
  <input required placeholder="City" value={f.city} onChange={s('city')}/><input required placeholder="District" value={f.district} onChange={s('district')}/>
  <textarea required placeholder="Complete delivery address" value={f.address} onChange={s('address')}/><textarea placeholder="Order notes" value={f.notes} onChange={s('notes')}/>
  <label className="glass pay"><input type="radio" checked readOnly/> Cash on Delivery (COD)</label><button className="btn" disabled={busy}>{busy?'Placing…':'Place Order'}</button></form>
  <div className="sum glass"><h3>Order summary</h3>{cart.map(i=><p key={i.id}>{i.name} × {i.qty}<span>{pkr(i.price*i.qty)}</span></p>)}<p>Subtotal<span>{pkr(sub)}</span></p><p>Delivery{delivery?'':' (free over '+pkr(FREE)+')'}<span>{pkr(delivery)}</span></p><p><b>Total payable</b><b>{pkr(total)}</b></p></div></div></section>}
export function Orders(){const {user}=useStore(),[o,setO]=useState(null),[err,setErr]=useState('')
 useEffect(()=>{if(user||DEMO)myOrders(user).then(setO).catch(e=>setErr(e.message))},[user])
 if(!DEMO&&!user)return <div className="page center"><h1>Login to see your orders</h1><Link className="btn" to="/login">Login</Link></div>
 const steps=['pending','confirmed','processing','shipped','delivered']
 return <section className="page"><h1>My Orders</h1>{err&&<p className="err">{err}</p>}{o&&!o.length&&<p>No orders yet.</p>}
  {(o||[]).map(x=><div className="glass row col" key={x.order_no}><b>{x.order_no}</b> <small>{new Date(x.created_at).toLocaleString()}</small>
   <div className="track">{x.status==='cancelled'?<span className="err">Cancelled</span>:steps.map((s,n)=><span key={s} className={n<=steps.indexOf(x.status)?'on':''}>{s}</span>)}</div>
   {x.order_items.map((i,n)=><p key={n}>{i.name} × {i.qty}</p>)}<b>Total: {pkr(x.total)} (COD)</b></div>)}</section>}
