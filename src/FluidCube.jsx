import {
  useFrame,
} from "@react-three/fiber";

import {
  useRef,
  useMemo,
} from "react";

import * as THREE from "three";


/*
=========================================================
AI HOLOGRAM CORE
=========================================================
*/

export default function FluidCube() {

  const group =
    useRef();

  const core =
    useRef();

  const outerGlow =
    useRef();

  const neuralGroup =
    useRef();

  const targetScale =
    useRef(1);


  /*
  =======================================================
  NEURAL NETWORK
  =======================================================
  */

  const nodes = useMemo(() => {

    const result = [];

    for (
      let i = 0;
      i < 80;
      i++
    ) {

      result.push({

        position: [
          (Math.random() - 0.5) * 3.4,
          (Math.random() - 0.5) * 3.4,
          (Math.random() - 0.5) * 3.4,
        ],

        size:
          0.025 +
          Math.random() * 0.045,

      });

    }

    return result;

  }, []);


  /*
  =======================================================
  NEURAL CONNECTIONS
  =======================================================
  */

  const connections = useMemo(() => {

    const lines = [];

    for (
      let i = 0;
      i < nodes.length;
      i++
    ) {

      for (
        let j = i + 1;
        j < nodes.length;
        j++
      ) {

        const a =
          new THREE.Vector3(
            ...nodes[i].position
          );

        const b =
          new THREE.Vector3(
            ...nodes[j].position
          );

        const distance =
          a.distanceTo(b);


        if (
          distance < 1.25 &&
          Math.random() > 0.55
        ) {

          lines.push({
            a,
            b,
          });

        }

      }

    }

    return lines;

  }, [nodes]);


  /*
  =======================================================
  FRAME LOOP
  =======================================================
  */

  useFrame((state) => {

    const time =
      state.clock.elapsedTime;


    /*
    ================================================
    HAND STATE
    ================================================
    */

    const hand =
      window.handState;


    if (hand) {

      /*
      LEFT HAND VISIBILITY

      Fist:
      disappear

      Open palm:
      appear
      */

      if (
        hand.leftFistClosed
      ) {

        targetScale.current =
          0;

      }

      else if (
        hand.leftPalmOpen
      ) {

        targetScale.current =
          1;

      }


      /*
      ==============================================
      RIGHT HAND POSITION
      ==============================================
      */

      const targetX =
        hand.moveX * 0.35;

      const targetY =
        hand.moveY * 0.35;

      const targetZ =
        hand.moveZ * 0.035;


      group.current.position.x =
        THREE.MathUtils.lerp(
          group.current.position.x,
          targetX,
          0.15
        );

      group.current.position.y =
        THREE.MathUtils.lerp(
          group.current.position.y,
          targetY,
          0.15
        );

      group.current.position.z =
        THREE.MathUtils.lerp(
          group.current.position.z,
          targetZ,
          0.15
        );


      /*
      ==============================================
      RIGHT HAND ROTATION
      ==============================================
      */

      group.current.rotation.x =
        THREE.MathUtils.lerp(
          group.current.rotation.x,
          hand.rotationX,
          0.15
        );

      group.current.rotation.y =
        THREE.MathUtils.lerp(
          group.current.rotation.y,
          hand.rotationY,
          0.15
        );

      group.current.rotation.z =
        THREE.MathUtils.lerp(
          group.current.rotation.z,
          hand.rotationZ,
          0.15
        );


      /*
      ==============================================
      RIGHT HAND ZOOM
      ==============================================
      */

      const zoom =
        THREE.MathUtils.clamp(
          hand.pinchDistance,
          0.8,
          8
        );

      const zoomScale =
        0.65 +
        zoom * 0.12;

      targetScale.current *=
        0.98;

      const finalScale =
        targetScale.current *
        zoomScale;


      /*
      ==============================================
      FAST APPEAR / DISAPPEAR
      LERP = 0.20
      ==============================================
      */

      const current =
        group.current.scale.x;

      const next =
        THREE.MathUtils.lerp(
          current,
          finalScale,
          0.20
        );

      group.current.scale.set(
        next,
        next,
        next
      );

    }


    /*
    =================================================
    AI CORE PULSING
    =================================================
    */

    const pulse =
      1 +
      Math.sin(time * 3.5) *
      0.12;


    if (core.current) {

      core.current.scale.set(
        pulse,
        pulse,
        pulse
      );

    }


    /*
    =================================================
    OUTER GLOW PULSE
    =================================================
    */

    if (outerGlow.current) {

      const glow =
        1.25 +
        Math.sin(time * 2.5) *
        0.15;

      outerGlow.current.scale.set(
        glow,
        glow,
        glow
      );

    }


    /*
    =================================================
    NEURAL NETWORK MOTION
    =================================================
    */

    if (neuralGroup.current) {

      neuralGroup.current.rotation.x =
        time * 0.08;

      neuralGroup.current.rotation.y =
        time * 0.12;

    }

  });


  /*
  =======================================================
  RENDER
  =======================================================
  */

  return (

    <group ref={group}>


      {/* ============================================
          OUTER COSMIC GLOW
      ============================================= */}

      <mesh ref={outerGlow}>

        <sphereGeometry
          args={[2.4, 32, 32]}
        />

        <meshBasicMaterial
          color="#ff00ff"
          transparent
          opacity={0.045}
          blending={
            THREE.AdditiveBlending
          }
          depthWrite={false}
        />

      </mesh>


      {/* ============================================
          CENTRAL AI CORE
      ============================================= */}

      <mesh ref={core}>

        <sphereGeometry
          args={[0.75, 48, 48]}
        />

        <meshBasicMaterial
          color="#ff55ff"
          transparent
          opacity={0.95}
          blending={
            THREE.AdditiveBlending
          }
        />

      </mesh>


      {/* ============================================
          CORE WHITE HOT CENTER
      ============================================= */}

      <mesh scale={0.45}>

        <sphereGeometry
          args={[0.8, 32, 32]}
        />

        <meshBasicMaterial
          color="#ffffff"
          transparent
          opacity={0.95}
          blending={
            THREE.AdditiveBlending
          }
        />

      </mesh>


      {/* ============================================
          NEURAL NETWORK
      ============================================= */}

      <group ref={neuralGroup}>

        {nodes.map(
          (node, index) => (

            <mesh
              key={`node-${index}`}
              position={node.position}
            >

              <sphereGeometry
                args={[
                  node.size,
                  12,
                  12,
                ]}
              />

              <meshBasicMaterial
                color={
                  index % 2 === 0
                    ? "#00ffff"
                    : "#ff00ff"
                }
                transparent
                opacity={0.95}
                blending={
                  THREE.AdditiveBlending
                }
              />

            </mesh>

          )
        )}


        {connections.map(
          (connection, index) => {

            const geometry =
              new THREE.BufferGeometry();

            geometry.setFromPoints([
              connection.a,
              connection.b,
            ]);

            return (

              <line
                key={`connection-${index}`}
                geometry={geometry}
              >

                <lineBasicMaterial
                  color={
                    index % 2 === 0
                      ? "#00ffff"
                      : "#ff00ff"
                  }
                  transparent
                  opacity={0.35}
                  blending={
                    THREE.AdditiveBlending
                  }
                />

              </line>

            );

          }
        )}

      </group>


      {/* ============================================
          ORBITING AI RINGS
      ============================================= */}

      <mesh
        rotation={[
          Math.PI / 2,
          0,
          0,
        ]}
      >

        <torusGeometry
          args={[
            1.55,
            0.035,
            16,
            128,
          ]}
        />

        <meshBasicMaterial
          color="#ff00ff"
          transparent
          opacity={0.95}
          blending={
            THREE.AdditiveBlending
          }
        />

      </mesh>


      <mesh
        rotation={[
          0,
          Math.PI / 2,
          0,
        ]}
      >

        <torusGeometry
          args={[
            1.8,
            0.025,
            16,
            128,
          ]}
        />

        <meshBasicMaterial
          color="#00ffff"
          transparent
          opacity={0.9}
          blending={
            THREE.AdditiveBlending
          }
        />

      </mesh>


      <mesh
        rotation={[
          Math.PI / 4,
          Math.PI / 4,
          0,
        ]}
      >

        <torusGeometry
          args={[
            2.05,
            0.018,
            16,
            128,
          ]}
        />

        <meshBasicMaterial
          color="#7b00ff"
          transparent
          opacity={0.85}
          blending={
            THREE.AdditiveBlending
          }
        />

      </mesh>


    </group>

  );

}