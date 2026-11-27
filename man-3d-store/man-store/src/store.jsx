import {createContext,useContext,useEffect,useState,useCallback} from 'react'
import {sb,ls,save} from './lib'
const C=createContext()
export const useStore=()=>useContext(C)
export function Store({children}){
 const [cart,setCart]=useState(()=>ls('man_cart',[]))
 const [wish,setWish]=useState(()=>ls('man_wish',[]))
 const [theme,setTheme]=useState(()=>ls('man_theme','dark'))
 const [user,setUser]=useState(null),[isAdmin,setAdmin]=useState(false),[ready,setReady]=useState(!sb)
 const [toast,setToastMsg]=useState('')
 const notify=useCallback(m=>{setToastMsg(m);setTimeout(()=>setToastMsg(''),2500)},[])
 useEffect(()=>save('man_cart',cart),[cart]);useEffect(()=>save('man_wish',wish),[wish])
 useEffect(()=>{save('man_theme',theme);document.documentElement.dataset.theme=theme},[theme])
 useEffect(()=>{if(!sb)return
  const load=async s=>{setUser(s?.user??null);if(s?.user){const {data}=await sb.from('profiles').select('is_admin').eq('id',s.user.id).single();setAdmin(!!data?.is_admin)}else setAdmin(false);setReady(true)}
  sb.auth.getSession().then(({data})=>load(data.session))
  const {data:l}=sb.auth.onAuthStateChange((_e,s)=>{load(s)});return()=>l.subscription.unsubscribe()},[])
 const add=(p,q=1)=>{if(p.stock<1)return notify('Out of stock');setCart(c=>{const x=c.find(i=>i.id===p.id);return x?c.map(i=>i.id===p.id?{...i,qty:Math.min(i.qty+q,p.stock)}:i):[...c,{id:p.id,name:p.name,price:p.discount_price||p.price,orig:p.price,img:p.images?.[0],stock:p.stock,qty:q}]});notify('Added to cart')}
 const setQty=(id,q)=>setCart(c=>q<1?c.filter(i=>i.id!==id):c.map(i=>i.id===id?{...i,qty:Math.min(q,i.stock||99)}:i))
 const toggleWish=id=>setWish(w=>w.includes(id)?w.filter(x=>x!==id):[...w,id])
 return <C.Provider value={{cart,setCart,add,setQty,wish,toggleWish,theme,setTheme,user,isAdmin,ready,notify,toast}}>{children}</C.Provider>}
