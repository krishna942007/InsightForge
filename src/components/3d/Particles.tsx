"use client";

import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

export function Particles({ count = 2000 }) {
  const mesh = useRef<THREE.InstancedMesh>(null);
  
  const dummy = useMemo(() => new THREE.Object3D(), []);
  
  const particles = useMemo(() => {
    const temp = [];
    for (let i = 0; i < count; i++) {
        const x = (Math.random() - 0.5) * 60;
        const y = (Math.random() - 0.5) * 60;
        const z = (Math.random() - 0.5) * 60;
        
        // Random drift speeds
        const dx = (Math.random() - 0.5) * 0.01;
        const dy = (Math.random() - 0.5) * 0.01;
        const dz = (Math.random() - 0.5) * 0.01;
        
        temp.push({ pos: new THREE.Vector3(x, y, z), velocity: new THREE.Vector3(dx, dy, dz) });
    }
    return temp;
  }, [count]);

  useFrame(() => {
    if (mesh.current) {
        particles.forEach((particle, i) => {
            // Apply drift
            particle.pos.add(particle.velocity);
            
            // Boundary wrap around
            if (particle.pos.x > 30) particle.pos.x = -30;
            if (particle.pos.x < -30) particle.pos.x = 30;
            if (particle.pos.y > 30) particle.pos.y = -30;
            if (particle.pos.y < -30) particle.pos.y = 30;
            if (particle.pos.z > 30) particle.pos.z = -30;
            if (particle.pos.z < -30) particle.pos.z = 30;

            dummy.position.copy(particle.pos);
            dummy.updateMatrix();
            mesh.current!.setMatrixAt(i, dummy.matrix);
        });
        mesh.current.instanceMatrix.needsUpdate = true;
    }
  });

  return (
    <instancedMesh ref={mesh} args={[undefined, undefined, count]}>
      <sphereGeometry args={[0.05, 8, 8]} />
      <meshBasicMaterial color={0xffffff} transparent opacity={0.2} depthWrite={false} />
    </instancedMesh>
  );
}
