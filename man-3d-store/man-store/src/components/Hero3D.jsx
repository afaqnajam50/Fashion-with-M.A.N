import {Canvas,useFrame} from '@react-three/fiber'
import {Float,OrbitControls} from '@react-three/drei'
import {useRef} from 'react'
function Knot(){const r=useRef();useFrame((_,d)=>{r.current.rotation.y+=d*.4;r.current.rotation.x+=d*.15})
 return <Float speed={2}><mesh ref={r}><torusKnotGeometry args={[1,.32,128,16]}/><meshStandardMaterial color="#3b82f6" metalness={.8} roughness={.2}/></mesh></Float>}
export default function Hero3D(){return <Canvas dpr={[1,1.5]} camera={{position:[0,0,4.5]}}><ambientLight intensity={.6}/><directionalLight position={[3,4,5]} intensity={2}/><pointLight position={[-4,-2,2]} color="#60a5fa" intensity={20}/><Knot/><OrbitControls enableZoom={false}/></Canvas>}
