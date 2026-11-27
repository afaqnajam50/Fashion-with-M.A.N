import {useState} from 'react'
import {Link,useNavigate} from 'react-router-dom'
import {sb} from '../lib'
import {useStore} from '../store'
export default function Auth({register}){
 const nav=useNavigate(),{notify}=useStore(),[f,setF]=useState({name:'',email:'',password:''}),[busy,setBusy]=useState(false)
 if(!sb)return <div className="page center"><h1>Accounts need Supabase</h1><p>Add your keys to .env (see README) to enable login.</p></div>
 const submit=async e=>{e.preventDefault();if(f.password.length<8)return notify('Password must be at least 8 characters');setBusy(true)
  const r=register?await sb.auth.signUp({email:f.email,password:f.password,options:{data:{full_name:f.name}}}):await sb.auth.signInWithPassword({email:f.email,password:f.password})
  setBusy(false);if(r.error)return notify(r.error.message)
  if(register&&!r.data.session)notify('Check your email to confirm your account');else nav('/')}
 return <section className="page narrow"><h1>{register?'Create account':'Login'}</h1><form className="form" onSubmit={submit}>
  {register&&<input required placeholder="Full name" value={f.name} onChange={e=>setF({...f,name:e.target.value})}/>}
  <input required type="email" placeholder="Email" value={f.email} onChange={e=>setF({...f,email:e.target.value})}/><input required type="password" placeholder="Password" value={f.password} onChange={e=>setF({...f,password:e.target.value})}/>
  <button className="btn" disabled={busy}>{register?'Register':'Login'}</button></form>
  <p>{register?<Link to="/login">Have an account? Login</Link>:<Link to="/register">New here? Register</Link>}</p></section>}
