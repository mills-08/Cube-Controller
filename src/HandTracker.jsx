import { useEffect } from "react";

const handState = {
  pinchDistance: 1,

  rotationX: 0,
  rotationY: 0,
  rotationZ: 0,

  moveX: 0,
  moveY: 0,
  moveZ: 0,

  // LEFT HAND CONTROLS THIS
  hologramVisible: true,

  landmarks: [],
};

window.handState = handState;

export default function HandTracker() {
  useEffect(() => {
    const startTracking = async () => {
      const videoElement =
        document.getElementById(
          "input_video"
        );

      // MEDIAPIPE IMPORTS
      await import(
        "https://cdn.jsdelivr.net/npm/@mediapipe/hands/hands.js"
      );

      await import(
        "https://cdn.jsdelivr.net/npm/@mediapipe/camera_utils/camera_utils.js"
      );

      const Hands = window.Hands;
      const Camera = window.Camera;

      // HANDS SETUP
      const hands = new Hands({
        locateFile: (file) => {
          return `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`;
        },
      });

      hands.setOptions({
        maxNumHands: 2,

        modelComplexity: 1,

        minDetectionConfidence: 0.75,

        minTrackingConfidence: 0.75,
      });

      // RESULTS
      hands.onResults((results) => {
        handState.landmarks = [];

        if (
          results.multiHandLandmarks &&
          results.multiHandLandmarks.length > 0
        ) {
          const landmarksArray =
            results.multiHandLandmarks;

          const handednessArray =
            results.multiHandedness;

          let leftHand = null;
          let rightHand = null;

          // DETECT LEFT / RIGHT HAND
          landmarksArray.forEach(
            (landmarks, index) => {
              const label =
                handednessArray[index]
                  .label;

              if (label === "Left") {
                leftHand = landmarks;
              }

              if (label === "Right") {
                rightHand = landmarks;
              }
            }
          );

          // =================================
          // LEFT HAND = HOLOGRAM CONTROL
          // =================================

          if (leftHand) {
            const wrist = leftHand[0];

            const fingerTips = [
              leftHand[8], // index
              leftHand[12], // middle
              leftHand[16], // ring
              leftHand[20], // pinky
            ];

            let closedCount = 0;

            fingerTips.forEach((tip) => {
              const dx =
                tip.x - wrist.x;

              const dy =
                tip.y - wrist.y;

              const dist =
                Math.sqrt(
                  dx * dx + dy * dy
                );

              // CLOSED FINGER
              if (dist < 0.18) {
                closedCount++;
              }
            });

            // OPEN PALM = SHOW
            // CLOSED FIST = HIDE
            handState.hologramVisible =
              closedCount < 3;
          }

          // =================================
          // RIGHT HAND = MANIPULATION
          // =================================

          if (rightHand) {
            handState.landmarks =
              rightHand;

            const thumb =
              rightHand[4];

            const index =
              rightHand[8];

            const middle =
              rightHand[12];

            // =========================
            // PINCH DISTANCE
            // =========================

            const dx =
              thumb.x - index.x;

            const dy =
              thumb.y - index.y;

            const distance =
              Math.sqrt(
                dx * dx + dy * dy
              );

            handState.pinchDistance =
              distance * 12;

            // =========================
            // MOVEMENT
            // =========================

            handState.moveX =
              (index.x - 0.5) * 8;

            handState.moveY =
              -(index.y - 0.5) * 8;

            handState.moveZ =
              index.z * 15;

            // =========================
            // ROTATION
            // =========================

            // X ROTATION
            handState.rotationX =
              (index.y - middle.y) * 8;

            // Y ROTATION
            handState.rotationY =
              (index.x - middle.x) * 8;

            // Z ROTATION
            handState.rotationZ =
              (thumb.x - index.x) * 10;
          }
        }
      });

      // CAMERA
      const camera = new Camera(videoElement, {
        onFrame: async () => {
          await hands.send({
            image: videoElement,
          });
        },

        width: 1280,

        height: 720,
      });

      camera.start();
    };

    startTracking();
  }, []);

  return null;
}