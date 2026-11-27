import {useEffect,useState} from 'react'
import {Link} from 'react-router-dom'
import {sb,pkr,unit} from '../lib'
import {useStore} from '../store'
const STATUS=['pending','confirmed','processing','shipped','delivered','cancelled']
const blank={name:'',description:'',price:'',discount_price:'',category:'',brand:'',stock:0,featured:false,images:[],model_url:''}
export default function Admin({products,reload}){
 const {user,isAdmin,ready,notify}=useStore(),[tab,setTab]=useState('stats'),[orders,setOrders]=useState([]),[f,setF]=useState(blank),[files,setFiles]=useState([]),[model,setModel]=useState(null),[busy,setBusy]=useState(false)
 const loadOrders=()=>sb.from('orders').select('*,order_items(*)').order('created_at',{ascending:false}).then(({data})=>setOrders(data||[]))
 useEffect(()=>{if(isAdmin)loadOrders()},[isAdmin])
 if(!sb)return <div className="page center"><h1>Admin needs Supabase</h1><p>Demo mode has no secure admin. Configure Supabase and set an admin user (see README).</p></div>
 if(!ready)return <div className="load"><span className="spin"/></div>
 if(!user)return <div className="page center"><h1>Admin login required</h1><Link className="btn" to="/login">Login</Link></div>
 if(!isAdmin)return <div className="page center"><h1>Access denied</h1><p>This account is not an administrator.</p></div>
 const up=async file=>{const path=Date.now()+'-'+file.name.replace(/[^\w.-]/g,'_');const {error}=await sb.storage.from('product-media').upload(path,file);if(error)throw error;return sb.storage.from('product-media').getPublicUrl(path).data.publicUrl}
 const saveP=async e=>{e.preventDefault();setBusy(true);try{
  const imgs=[...f.images];for(const x of files)imgs.push(await up(x));const mu=model?await up(model):f.model_url||null
  const row={name:f.name,description:f.description,price:+f.price,discount_price:f.discount_price?+f.discount_price:null,category:f.category,brand:f.brand,stock:+f.stock,featured:f.featured,images:imgs,model_url:mu}
  if(row.discount_price&&row.discount_price>=row.price)throw new Error('Discount price must be lower than price')
  const {error}=f.id?await sb.from('products').update(row).eq('id',f.id):await sb.from('products').insert(row);if(error)throw error
  notify('Saved');setF(blank);setFiles([]);setModel(null);reload()}catch(x){notify(x.message)}setBusy(false)}
 const del=async p=>{if(!confirm('Delete '+p.name+'?'))return;const {error}=await sb.from('products').delete().eq('id',p.id);error?notify(error.message):reload()}
 const status=async(id,s)=>{const {error}=await sb.from('orders').update({status:s}).eq('id',id);error?notify(error.message):loadOrders()}
 const sales=orders.filter(o=>o.status!=='cancelled').reduce((a,o)=>a+o.total,0),by={}
 orders.filter(o=>o.status!=='cancelled').forEach(o=>{const d=o.created_at.slice(0,10);by[d]=(by[d]||0)+o.total});const days=Object.entries(by).sort().slice(-14),mx=Math.max(1,...days.map(d=>d[1]))
 const low=(products||[]).filter(p=>p.stock<=5)
 return <section className="page"><h1>Admin Dashboard</h1><div className="chips">{['stats','products','orders'].map(t=><button key={t} className={'chip glass'+(tab===t?' act':'')} onClick={()=>setTab(t)}>{t}</button>)}</div>
 {tab==='stats'&&<><div className="grid">{[['Total sales',pkr(sales)],['Orders',orders.length],['Products',products?.length||0],['Pending',orders.filter(o=>o.status==='pending').length],['Delivered',orders.filter(o=>o.status==='delivered').length]].map(([a,b])=><div className="glass stat" key={a}><small>{a}</small><h2>{b}</h2></div>)}</div>
  <h3>Sales (last 14 days)</h3><div className="bars">{days.map(([d,v])=><div key={d} title={d+': '+pkr(v)} style={{height:v/mx*100+'%'}}/>)}</div>
  <h3>Low stock</h3>{low.length?low.map(p=><p key={p.id}>{p.name}: {p.stock} left</p>):<p>None</p>}</>}
 {tab==='products'&&<><form className="form glass" onSubmit={saveP}><h3>{f.id?'Edit':'Add'} product</h3>
  <input required placeholder="Name" value={f.name} onChange={e=>setF({...f,name:e.target.value})}/><textarea placeholder="Description" value={f.description||''} onChange={e=>setF({...f,description:e.target.value})}/>
  <input required type="number" min="0" placeholder="Price (PKR)" value={f.price} onChange={e=>setF({...f,price:e.target.value})}/><input type="number" min="0" placeholder="Discount price" value={f.discount_price||''} onChange={e=>setF({...f,discount_price:e.target.value})}/>
  <input placeholder="Category" value={f.category||''} onChange={e=>setF({...f,category:e.target.value})}/><input placeholder="Brand" value={f.brand||''} onChange={e=>setF({...f,brand:e.target.value})}/>
  <input required type="number" min="0" placeholder="Stock" value={f.stock} onChange={e=>setF({...f,stock:e.target.value})}/>
  <label><input type="checkbox" checked={f.featured} onChange={e=>setF({...f,featured:e.target.checked})}/> Featured</label>
  <label>Images (multiple) <input type="file" accept="image/*" multiple onChange={e=>setFiles([...e.target.files])}/></label><label>3D model (.glb/.gltf) <input type="file" accept=".glb,.gltf" onChange={e=>setModel(e.target.files[0])}/></label>
  <button className="btn" disabled={busy}>{busy?'Saving…':'Save product'}</button>{f.id&&<button type="button" className="btn ghost" onClick={()=>setF(blank)}>Cancel</button>}</form>
  {(products||[]).map(p=><div className="row glass" key={p.id}><b>{p.name}</b><span>{pkr(unit(p))} · stock {p.stock}</span><button className="lnk" onClick={()=>{setF({...blank,...p});scrollTo(0,0)}}>Edit</button><button className="lnk" onClick={()=>del(p)}>Delete</button></div>)}</>}
 {tab==='orders'&&orders.map(o=><div className="glass row col" key={o.id}><b>{o.order_no}</b> {o.name} · {o.phone} · {o.city}, {o.district}<small>{o.address}{o.notes?' — '+o.notes:''}</small>
  {o.order_items.map(i=><span key={i.id}>{i.name} × {i.qty}</span>)}<b>{pkr(o.total)}</b>
  <select value={o.status} onChange={e=>status(o.id,e.target.value)}>{STATUS.map(s=><option key={s}>{s}</option>)}</select></div>)}</section>}
