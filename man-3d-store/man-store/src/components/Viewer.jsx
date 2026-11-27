import {Suspense} from 'react'
import {Canvas} from '@react-three/fiber'
import {OrbitControls,useGLTF,Stage} from '@react-three/drei'
function Model({url}){const {scene}=useGLTF(url);return <primitive object={scene}/>}
export default function Viewer({url}){
 return <div className="viewer"><Canvas dpr={[1,1.5]} camera={{position:[0,0,4],fov:45}}><Suspense fallback={null}><Stage environment={null} intensity={0.9} shadows={false}><Model url={url}/></Stage></Suspense><OrbitControls autoRotate enablePan={false} minDistance={1.5} maxDistance={10}/></Canvas><small>Drag to rotate · scroll/pinch to zoom</small></div>}
