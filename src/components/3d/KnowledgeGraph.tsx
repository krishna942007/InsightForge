"use client";

import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { Html } from '@react-three/drei';
import { useAppStore } from '@/lib/store';

const RADIUS = 15;

export function KnowledgeGraph() {
  const groupRef = useRef<THREE.Group>(null);
  const setActiveNode = useAppStore(state => state.setActiveNode);
  const activeNode = useAppStore(state => state.activeNode);
  const activeProject = useAppStore(state => state.projects.find(p => p._id === state.activeProjectId || p.id === state.activeProjectId));

  // Determine node count dynamically from DB stats, cap at 100 for performance
  const nodeCount = activeProject?.stats?.nodes ? Math.min(activeProject.stats.nodes, 100) : 30;

  // Generate random node positions within a sphere
  const nodes = useMemo(() => {
    const temp = [];
    for (let i = 0; i < nodeCount; i++) {
        // distribute points uniformly on a sphere, then scale to radius
        const u = Math.random();
        const v = Math.random();
        const theta = 2 * Math.PI * u;
        const phi = Math.acos(2 * v - 1);
        const r = RADIUS * Math.cbrt(Math.random()); // inside sphere

        const x = r * Math.sin(phi) * Math.cos(theta);
        const y = r * Math.sin(phi) * Math.sin(theta);
        const z = r * Math.cos(phi);
        
        temp.push({ id: `node-${i}`, position: new THREE.Vector3(x, y, z), label: `Concept ${i}` });
    }
    return temp;
  }, []);

  // Generate connection lines (edges) between nearby nodes
  const edges = useMemo(() => {
    const lines = [];
    const material = new THREE.LineBasicMaterial({ color: 0x00f0ff, transparent: true, opacity: 0.15 });

    for (let i = 0; i < nodeCount; i++) {
      for (let j = i + 1; j < nodeCount; j++) {
        const dist = nodes[i].position.distanceTo(nodes[j].position);
        if (dist < 8) { // Only connect close nodes
          const geometry = new THREE.BufferGeometry().setFromPoints([nodes[i].position, nodes[j].position]);
          const lineObj = new THREE.Line(geometry, material);
          lines.push(<primitive key={`edge-${i}-${j}`} object={lineObj} />);
        }
      }
    }
    return lines;
  }, [nodes]);

  // Rotate entire graph slowly
  useFrame((state) => {
    if (groupRef.current) {
      groupRef.current.rotation.y += 0.001;
      groupRef.current.rotation.x += 0.0005;
    }
  });

  return (
    <group ref={groupRef}>
      {edges}
      {nodes.map((node, i) => {
        const isActive = activeNode === node.id;
        
        return (
          <mesh 
            key={node.id} 
            position={node.position}
            onClick={(e) => {
                e.stopPropagation();
                setActiveNode(isActive ? null : node.id);
            }}
            onPointerOver={(e) => { document.body.style.cursor = 'pointer'; }}
            onPointerOut={(e) => { document.body.style.cursor = 'auto'; }}
          >
            <sphereGeometry args={[isActive ? 0.6 : 0.3, 16, 16]} />
            <meshBasicMaterial color={isActive ? 0xffffff : 0xff0055} />
            
            {/* Soft Glow */}
            <mesh scale={isActive ? 1.5 : 1.2}>
                 <sphereGeometry args={[0.4, 16, 16]} />
                 <meshBasicMaterial color={isActive ? 0xffffff : 0x00f0ff} transparent opacity={0.4} depthWrite={false} />
            </mesh>

            {isActive && (
              <Html distanceFactor={15} center>
                <div className="bg-black/90 backdrop-blur-md border border-cyan-500/40 text-white px-3 py-1.5 rounded-lg text-xs font-mono whitespace-nowrap shadow-[0_0_20px_rgba(0,240,255,0.4)] animate-in fade-in zoom-in duration-200">
                  {node.label}
                  <div className="text-zinc-400 text-[10px] mt-0.5">Click to view details</div>
                </div>
              </Html>
            )}
          </mesh>
        );
      })}
    </group>
  );
}
