import * as THREE from "three";

export const handleMouseMove = (
  event: MouseEvent,
  setMousePosition: (x: number, y: number) => void
) => {
  const mouseX = (event.clientX / window.innerWidth) * 2 - 1;
  const mouseY = -(event.clientY / window.innerHeight) * 2 + 1;
  setMousePosition(mouseX, mouseY);
};

export const handleTouchMove = (
  event: TouchEvent,
  setMousePosition: (x: number, y: number) => void
) => {
  const mouseX = (event.touches[0].clientX / window.innerWidth) * 2 - 1;
  const mouseY = -(event.touches[0].clientY / window.innerHeight) * 2 + 1;
  setMousePosition(mouseX, mouseY);
};

export const handleTouchEnd = (
  setMousePosition: (
    x: number,
    y: number,
    interpolationX: number,
    interpolationY: number
  ) => void
) => {
  setTimeout(() => {
    setMousePosition(0, 0, 0.03, 0.03);
    setTimeout(() => {
      setMousePosition(0, 0, 0.1, 0.2);
    }, 1000);
  }, 2000);
};

const headOffsetEuler = new THREE.Euler();
const headOffsetQuat = new THREE.Quaternion();
let currentHeadYaw = 0;
let currentHeadPitch = 0;

export const handleHeadRotation = (
  headBone: THREE.Object3D,
  mouseX: number,
  mouseY: number,
  interpolationX: number,
  interpolationY: number,
  lerp: (x: number, y: number, t: number) => number,
  restQuat?: THREE.Quaternion
) => {
  if (!headBone) return;
  let targetYaw = 0;
  let targetPitch = 0;

  if (window.scrollY < 200) {
    const maxRotation = Math.PI / 7;
    targetYaw = mouseX * maxRotation;
    const clampedY = Math.max(-0.35, Math.min(0.45, mouseY));
    targetPitch = -clampedY * 0.45;
  } else if (window.innerWidth > 1024) {
    targetPitch = 0.16;
    targetYaw = -0.18;
  }

  currentHeadYaw = lerp(currentHeadYaw, targetYaw, interpolationY);
  currentHeadPitch = lerp(currentHeadPitch, targetPitch, interpolationX);

  if (restQuat) {
    headOffsetEuler.set(currentHeadPitch, currentHeadYaw, 0, "YXZ");
    headOffsetQuat.setFromEuler(headOffsetEuler);
    headBone.quaternion.copy(restQuat).multiply(headOffsetQuat);
  } else {
    headBone.rotation.y = currentHeadYaw;
    headBone.rotation.x = currentHeadPitch;
  }
};
