import { Canvas } from "@react-three/fiber";
import FluidCube from "./FluidCube";
import HandTracker from "./HandTracker";

export default function App() {
  return (
    <div className="app">

      {/* ================================
          MIRRORED WEBCAM
      ================================= */}

      <video
        id="input_video"
        autoPlay
        playsInline
        muted
        style={{
          position: "fixed",
          inset: 0,
          width: "100vw",
          height: "100vh",
          objectFit: "cover",

          transform: "scaleX(-1)",

          zIndex: 0,

          opacity: 0.32,

          filter:
            "brightness(0.65) contrast(1.25) saturate(0.85)",
        }}
      />

      {/* ================================
          DARK OVERLAY
      ================================= */}

      <div className="webcam-overlay" />

      {/* ================================
          THREE.JS SCENE
      ================================= */}

      <Canvas
        className="three-canvas"
        camera={{
          position: [0, 0, 8],
          fov: 60,
        }}
        gl={{
          antialias: true,
          alpha: true,
          powerPreference: "high-performance",
        }}
      >

        {/* Very subtle environment lighting */}

        <ambientLight intensity={0.15} />

        <pointLight
          position={[0, 0, 0]}
          intensity={12}
          color="#ff00ff"
        />

        <pointLight
          position={[4, 4, 4]}
          intensity={10}
          color="#00ffff"
        />

        <pointLight
          position={[-4, -4, 2]}
          intensity={8}
          color="#7b00ff"
        />

        {/* MAIN HOLOGRAM */}

        <FluidCube />

      </Canvas>

      {/* ================================
          HAND TRACKING
      ================================= */}

      <HandTracker />

    </div>
  );
}