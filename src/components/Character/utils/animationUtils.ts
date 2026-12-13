import * as THREE from "three";
import { GLTF } from "three-stdlib";
import { femaleFingerBones } from "../../../data/boneData";

interface BoneRestState {
  bone: THREE.Object3D;
  restQuat: THREE.Quaternion;
}

const BLINK_MORPH_KEYS = [
  "eyeBlinkLeft",
  "eyeBlinkRight",
  "eyesClosed",
  "blink",
  "Blink",
];

const setAnimations = (
  femaleGltf: GLTF,
  propsGltf: GLTF | null,
  rootGroup: THREE.Group
) => {
  const femaleRoot = femaleGltf.scene;
  const mixer = new THREE.AnimationMixer(rootGroup);

  // Play only keyboard key-press clips on the desk keyboard (never male character tracks)
  if (propsGltf?.animations?.length) {
    const keyClipNames = ["key1", "key2", "key5", "key6"];
    keyClipNames.forEach((name) => {
      const clip = THREE.AnimationClip.findByName(propsGltf.animations, name);
      if (clip) {
        const keyTracks = clip.tracks.filter(
          (track) =>
            track.name.includes("KEYS") || track.name.includes("Keyboard")
        );
        if (keyTracks.length > 0) {
          const filtered = new THREE.AnimationClip(
            `${name}_keys`,
            clip.duration,
            keyTracks
          );
          const action = mixer.clipAction(filtered);
          action.timeScale = 1.2;
          action.play();
        }
      }
    });
  }

  // Capture rest orientations of the female Armature bones after seated pose setup
  const boneNames = [
    "Hips",
    "Spine",
    "Spine1",
    "Spine2",
    "Neck",
    "Head",
    "LeftShoulder",
    "RightShoulder",
    "LeftArm",
    "RightArm",
    "LeftForeArm",
    "RightForeArm",
    "LeftHand",
    "RightHand",
    ...femaleFingerBones,
  ];

  const restMap = new Map<string, BoneRestState>();
  boneNames.forEach((name) => {
    const bone = femaleRoot.getObjectByName(name);
    if (bone) {
      restMap.set(name, {
        bone,
        restQuat: bone.quaternion.clone(),
      });
    }
  });

  // Check if the female model actually has usable eye blink morph targets
  const blinkMorphTargets: Array<{
    influences: number[];
    index: number;
  }> = [];
  femaleRoot.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (mesh.isMesh && mesh.morphTargetDictionary && mesh.morphTargetInfluences) {
      for (const key of BLINK_MORPH_KEYS) {
        const idx = mesh.morphTargetDictionary[key];
        if (idx !== undefined) {
          blinkMorphTargets.push({
            influences: mesh.morphTargetInfluences,
            index: idx,
          });
        }
      }
    }
  });

  let isHovering = false;
  let hoverBlend = 0;
  let introBlend = 0;
  let introStarted = false;

  const tempEuler = new THREE.Euler();
  const tempQuat = new THREE.Quaternion();

  const applyBoneOffset = (
    name: string,
    rx: number,
    ry: number,
    rz: number
  ) => {
    const entry = restMap.get(name);
    if (!entry) return;
    tempEuler.set(rx, ry, rz, "XYZ");
    tempQuat.setFromEuler(tempEuler);
    entry.bone.quaternion.copy(entry.restQuat).multiply(tempQuat);
  };

  function startIntro() {
    introStarted = true;
  }

  function hover(_gltf: GLTF, hoverDiv: HTMLDivElement) {
    if (!hoverDiv) return;
    const onHoverFace = () => {
      isHovering = true;
    };
    const onLeaveFace = () => {
      isHovering = false;
    };
    hoverDiv.addEventListener("mouseenter", onHoverFace);
    hoverDiv.addEventListener("mouseleave", onLeaveFace);
    return () => {
      hoverDiv.removeEventListener("mouseenter", onHoverFace);
      hoverDiv.removeEventListener("mouseleave", onLeaveFace);
    };
  }

  function update(delta: number, elapsed: number) {
    mixer.update(delta);

    if (introStarted && introBlend < 1) {
      introBlend = Math.min(1, introBlend + delta * 0.9);
    }
    const motionAmp = 0.35 + 0.65 * introBlend;

    hoverBlend += ((isHovering ? 1 : 0) - hoverBlend) * Math.min(1, delta * 5);

    // 1. Natural breathing & subtle upper-body movement
    const breath = Math.sin(elapsed * 1.65);
    const sway = Math.sin(elapsed * 0.72);
    const microShift = Math.cos(elapsed * 0.48);

    applyBoneOffset(
      "Spine",
      breath * 0.014 * motionAmp,
      sway * 0.018 * motionAmp,
      microShift * 0.008 * motionAmp
    );
    applyBoneOffset(
      "Spine1",
      breath * 0.022 * motionAmp - hoverBlend * 0.03,
      sway * 0.015 * motionAmp,
      0
    );
    applyBoneOffset(
      "Spine2",
      breath * 0.026 * motionAmp - hoverBlend * 0.02,
      microShift * 0.012 * motionAmp,
      0
    );

    applyBoneOffset("LeftShoulder", 0, 0, breath * 0.015 * motionAmp);
    applyBoneOffset("RightShoulder", 0, 0, -breath * 0.015 * motionAmp);

    // Subtle attentive head/neck tilt on hover (head mouse tracking applies on top in Scene.tsx)
    applyBoneOffset(
      "Neck",
      -hoverBlend * 0.06 + breath * 0.01 * motionAmp,
      sway * 0.02 * motionAmp,
      hoverBlend * 0.04
    );

    // 2. Natural typing arm & hand movement
    const typeLeft = Math.sin(elapsed * 5.2);
    const typeRight = Math.sin(elapsed * 5.2 + Math.PI * 0.85);

    applyBoneOffset(
      "LeftArm",
      typeLeft * 0.018 * motionAmp,
      sway * 0.015 * motionAmp,
      breath * 0.01 * motionAmp
    );
    applyBoneOffset(
      "RightArm",
      typeRight * 0.018 * motionAmp,
      -sway * 0.015 * motionAmp,
      -breath * 0.01 * motionAmp
    );

    applyBoneOffset(
      "LeftForeArm",
      typeLeft * 0.035 * motionAmp,
      0,
      Math.cos(elapsed * 3.1) * 0.025 * motionAmp
    );
    applyBoneOffset(
      "RightForeArm",
      typeRight * 0.035 * motionAmp,
      0,
      Math.cos(elapsed * 3.1 + 1.4) * 0.025 * motionAmp
    );

    applyBoneOffset(
      "LeftHand",
      typeLeft * 0.06 * motionAmp,
      Math.sin(elapsed * 2.4) * 0.04 * motionAmp,
      0
    );
    applyBoneOffset(
      "RightHand",
      typeRight * 0.06 * motionAmp,
      Math.cos(elapsed * 2.4) * 0.04 * motionAmp,
      0
    );

    // 3. Staggered finger typing motion across all fingers
    femaleFingerBones.forEach((fingerName, idx) => {
      const entry = restMap.get(fingerName);
      if (!entry) return;
      const phase = idx * 0.95 + (fingerName.startsWith("Right") ? 1.7 : 0);
      const tap = Math.max(0, Math.sin(elapsed * 7.8 + phase));
      const tapAmount = tap * tap * 0.24 * motionAmp;

      if (fingerName.includes("Thumb")) {
        applyBoneOffset(
          fingerName,
          0,
          0,
          (fingerName.startsWith("Left") ? -1 : 1) * tapAmount * 0.45
        );
      } else {
        applyBoneOffset(fingerName, tapAmount, 0, 0);
      }
    });

    // 4. Blinking ONLY if usable eyelid morph targets actually exist on the model
    if (blinkMorphTargets.length > 0) {
      const blinkCycle = elapsed % 4.2;
      const blinkValue =
        blinkCycle > 4.05 ? Math.sin(((blinkCycle - 4.05) / 0.15) * Math.PI) : 0;
      blinkMorphTargets.forEach(({ influences, index }) => {
        influences[index] = Math.max(0, Math.min(1, blinkValue));
      });
    }
  }

  return {
    mixer,
    startIntro,
    hover,
    update,
    hasBlinkMorphs: blinkMorphTargets.length > 0,
  };
};

export default setAnimations;
