import {createClient} from '@supabase/supabase-js'
const url=import.meta.env.VITE_SUPABASE_URL, key=import.meta.env.VITE_SUPABASE_ANON_KEY
export const sb=url&&key?createClient(url,key):null
export const DEMO=!sb
export const pkr=n=>'PKR '+Number(n).toLocaleString('en-PK')
export const unit=p=>p.discount_price||p.price
export const ls=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}}
export const save=(k,v)=>localStorage.setItem(k,JSON.stringify(v))
const img=(t,c)=>`data:image/svg+xml;utf8,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='400' height='400'><rect width='400' height='400' fill='${c}'/><text x='200' y='215' font-size='28' fill='white' text-anchor='middle' font-family='sans-serif'>${t}</text></svg>`)}`
const DEMO_PRODUCTS=[
['Smart Watch X','Electronics','Nova',18999,14999,25,4.6,'#12305a'],['Wireless Earbuds','Electronics','Sonic',9999,null,40,4.4,'#1b2a49'],
['Leather Backpack','Fashion','Urbano',7500,5999,12,4.2,'#222b3d'],['Running Shoes','Fashion','Stride',11999,null,30,4.7,'#0f2547'],
['Gaming Mouse','Electronics','Pulse',4500,3999,0,4.1,'#16213e'],['Desk Lamp','Home','Lumo',3200,null,50,4.0,'#1a2f55']
].map((a,i)=>({id:'demo'+i,name:a[0],category:a[1],brand:a[2],price:a[3],discount_price:a[4],stock:a[5],rating:a[6],images:[img(a[0],a[7])],model_url:null,featured:i<4,description:'Demo product. Connect Supabase to manage real products.',created_at:new Date(2024,0,i+1).toISOString()}))
export async function getProducts(){if(DEMO)return DEMO_PRODUCTS;const {data,error}=await sb.from('products').select('*').order('created_at',{ascending:false});if(error)throw error;return data}
export async function placeOrder(o,items,user){
 if(DEMO){const no='DEMO-'+Date.now().toString(36).toUpperCase();save('man_orders',[{...o,order_no:no,status:'pending',created_at:new Date().toISOString(),order_items:items},...ls('man_orders',[])]);return no}
 const {data,error}=await sb.from('orders').insert({...o,user_id:user.id}).select().single();if(error)throw error
 const {error:e2}=await sb.from('order_items').insert(items.map(i=>({order_id:data.id,product_id:i.id,name:i.name,price:i.price,qty:i.qty})));if(e2)throw e2
 return data.order_no}
export async function myOrders(user){if(DEMO)return ls('man_orders',[]);const {data,error}=await sb.from('orders').select('*,order_items(*)').eq('user_id',user.id).order('created_at',{ascending:false});if(error)throw error;return data}
