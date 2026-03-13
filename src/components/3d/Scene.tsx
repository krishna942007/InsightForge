"use client";

import { Canvas } from "@react-three/fiber";
import { OrbitControls, Environment, PerspectiveCamera } from "@react-three/drei";
import { KnowledgeGraph } from "./KnowledgeGraph";
import { Particles } from "./Particles";
import { Suspense, useEffect, useState } from "react";

export function Scene() {
    const [mounted, setMounted] = useState(false);
    
    // Prevent hydration mismatch on rotating objects
    useEffect(() => { setMounted(true); }, []);
    
    if (!mounted) return null;

    return (
        <div className="absolute inset-0 w-full h-full pointer-events-auto z-0">
            <Canvas dpr={[1, 2]}>
                <PerspectiveCamera makeDefault position={[0, 0, 25]} fov={45} />
                
                <color attach="background" args={['#000000']} />
                <fog attach="fog" args={['#000000', 20, 40]} />
                
                <ambientLight intensity={0.5} />
                <pointLight position={[10, 10, 10]} intensity={1} color="#3b82f6" />
                <pointLight position={[-10, -10, -10]} intensity={0.5} color="#8b5cf6" />
                
                <Suspense fallback={null}>
                    <KnowledgeGraph />
                    <Particles count={1500} />
                    <Environment preset="city" />
                </Suspense>

                <OrbitControls 
                    enablePan={false} 
                    enableZoom={true} 
                    minDistance={10} 
                    maxDistance={35} 
                    autoRotate={true}
                    autoRotateSpeed={0.5}
                />
            </Canvas>
        </div>
    );
}
