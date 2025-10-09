import { useRef, useEffect, useState, Suspense } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { useGLTF, useAnimations, OrbitControls } from '@react-three/drei';

function AvatarModel({ avatarUrl, animation, isSpeaking }) {
  const group = useRef();
  const { scene, animations } = useGLTF(avatarUrl);
  const { actions, mixer } = useAnimations(animations, group);
  const [currentAction, setCurrentAction] = useState('Idle');

  // Position the avatar properly
  useEffect(() => {
    if (scene) {
      // Adjust the avatar position and rotation
      scene.position.set(0, -1, 0); // Move down to show full body
      scene.rotation.set(0, 0, 0); // Reset rotation
    }
  }, [scene]);

  useEffect(() => {
    if (animations.length > 0 && actions) {
      // Stop current action
      if (actions[currentAction]) {
        actions[currentAction].fadeOut(0.5);
      }
      
      // Play new action based on state
      let newAction = 'Idle';
      if (animation === 'listening') newAction = 'Idle'; // Fallback to Idle
      if (animation === 'thinking') newAction = 'Idle'; // Fallback to Idle
      if (animation === 'speaking') newAction = 'Idle'; // Fallback to Idle
      
      // ReadyPlayerMe avatars usually have 'Idle' animation
      if (actions[newAction]) {
        actions[newAction].reset().fadeIn(0.5).play();
        setCurrentAction(newAction);
      } else if (actions['Idle']) {
        actions['Idle'].reset().fadeIn(0.5).play();
        setCurrentAction('Idle');
      }
    }
  }, [animation, actions, currentAction]);

  return (
    <group ref={group}>
      <primitive object={scene} />
    </group>
  );
}

export default function ReadyPlayerMeAvatar({ 
  avatarUrl, 
  animation = 'idle', 
  isSpeaking = false 
}) {
  return (
    <div style={{ width: '250px', height: '300px', position: 'relative' }}>
      <Canvas
        camera={{ 
          position: [0, 0.5, 2.5], // Adjusted to show face
          fov: 45 
        }}
        style={{ 
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          borderRadius: '12px'
        }}
      >
        <ambientLight intensity={0.8} />
        <spotLight
          position={[3, 5, 3]}
          angle={0.3}
          penumbra={1}
          intensity={1}
          castShadow
        />
        <pointLight position={[-3, 3, -3]} intensity={0.5} />
        
        <Suspense fallback={
          <mesh position={[0, 0, 0]}>
            <boxGeometry args={[0.5, 0.5, 0.5]} />
            <meshStandardMaterial color="gray" />
          </mesh>
        }>
          <AvatarModel 
            avatarUrl={avatarUrl} 
            animation={animation}
            isSpeaking={isSpeaking}
          />
        </Suspense>
        
        <OrbitControls 
          enableZoom={true}
          enablePan={false}
          maxPolarAngle={Math.PI / 1.8}
          minPolarAngle={Math.PI / 6}
          minDistance={1.5}
          maxDistance={4}
        />
      </Canvas>
    </div>
  );
}