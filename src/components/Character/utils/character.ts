import * as THREE from "three";
import { DRACOLoader, GLTF, GLTFLoader } from "three-stdlib";
import { setCharTimeline, setAllTimeline } from "../../utils/GsapScroll";
import { decryptFile } from "./decrypt";
import { femaleFingerBones } from "../../../data/boneData";

export interface LoadedCharacterScene {
  rootGroup: THREE.Group;
  femaleGltf: GLTF;
  propsGltf: GLTF | null;
}

const FEMALE_MODEL_URL = "/models/female-character.glb";
const FEMALE_SCALE = 7.2;
const TARGET_HIPS_POS = new THREE.Vector3(0, 6.9, -0.45);

const OLD_MALE_ROOT_NAMES = new Set(["metarig.002", "metarig002"]);

function disposeMaterial(mat: THREE.Material) {
  const texMat = mat as THREE.MeshStandardMaterial;
  [
    texMat.map,
    texMat.normalMap,
    texMat.roughnessMap,
    texMat.metalnessMap,
    texMat.emissiveMap,
    texMat.aoMap,
  ].forEach((tex) => tex?.dispose());
  mat.dispose();
}

export function disposeObject3D(obj: THREE.Object3D) {
  obj.traverse((child) => {
    const mesh = child as THREE.Mesh;
    if (mesh.geometry) {
      mesh.geometry.dispose();
    }
    if (mesh.material) {
      if (Array.isArray(mesh.material)) {
        mesh.material.forEach(disposeMaterial);
      } else {
        disposeMaterial(mesh.material);
      }
    }
  });
}

/**
 * Rotates a bone in world space so the vector from `bone` to `childBone` aligns
 * with the direction from `bone` to `targetWorldPos`.
 */
function aimBoneToward(
  bone: THREE.Object3D | undefined,
  childBone: THREE.Object3D | undefined,
  targetWorldPos: THREE.Vector3
) {
  if (!bone || !childBone) return;

  bone.updateWorldMatrix(true, true);

  const boneWorld = new THREE.Vector3();
  const childWorld = new THREE.Vector3();
  bone.getWorldPosition(boneWorld);
  childBone.getWorldPosition(childWorld);

  const currentDir = childWorld.sub(boneWorld).normalize();
  const desiredDir = targetWorldPos.clone().sub(boneWorld).normalize();
  if (currentDir.lengthSq() < 1e-6 || desiredDir.lengthSq() < 1e-6) return;

  const worldDelta = new THREE.Quaternion().setFromUnitVectors(
    currentDir,
    desiredDir
  );

  const parentWorldQuat = new THREE.Quaternion();
  if (bone.parent) {
    bone.parent.getWorldQuaternion(parentWorldQuat);
  }
  const currentWorldQuat = new THREE.Quaternion();
  bone.getWorldQuaternion(currentWorldQuat);

  const targetWorldQuat = worldDelta.multiply(currentWorldQuat);
  const localQuat = parentWorldQuat.invert().multiply(targetWorldQuat);
  bone.quaternion.copy(localQuat);
  bone.updateWorldMatrix(true, true);
}

/**
 * Applies a natural seated typing posture to the Avaturn humanoid Armature
 * aligned with the desk, chair, and keyboard coordinates.
 */
function poseFemaleSeated(femaleRoot: THREE.Object3D) {
  femaleRoot.scale.setScalar(FEMALE_SCALE);
  femaleRoot.position.set(0, 0, 0);
  femaleRoot.updateMatrixWorld(true);

  const getBone = (name: string) => femaleRoot.getObjectByName(name);

  // Align Hips smoothly onto the chair seat
  const hips = getBone("Hips");
  if (hips) {
    const hipsWorld = new THREE.Vector3();
    hips.getWorldPosition(hipsWorld);
    femaleRoot.position.add(TARGET_HIPS_POS.clone().sub(hipsWorld));
    femaleRoot.updateMatrixWorld(true);
  }

  // Slight natural forward lean while working at the desk
  const spine = getBone("Spine");
  const spine1 = getBone("Spine1");
  const spine2 = getBone("Spine2");
  const neck = getBone("Neck");
  const head = getBone("Head");

  if (spine) spine.rotateX(0.08);
  if (spine1) spine1.rotateX(0.08);
  if (spine2) spine2.rotateX(0.06);
  if (neck) neck.rotateX(-0.1);
  if (head) head.rotateX(-0.08);
  femaleRoot.updateMatrixWorld(true);

  // Seated legs: thighs forward over chair seat, shins down to floor
  aimBoneToward(
    getBone("LeftUpLeg"),
    getBone("LeftLeg"),
    new THREE.Vector3(0.68, 6.72, 2.78)
  );
  aimBoneToward(
    getBone("LeftLeg"),
    getBone("LeftFoot"),
    new THREE.Vector3(0.62, 3.55, 2.86)
  );
  aimBoneToward(
    getBone("LeftFoot"),
    getBone("LeftToeBase"),
    new THREE.Vector3(0.6, 2.95, 3.72)
  );

  aimBoneToward(
    getBone("RightUpLeg"),
    getBone("RightLeg"),
    new THREE.Vector3(-0.68, 6.72, 2.78)
  );
  aimBoneToward(
    getBone("RightLeg"),
    getBone("RightFoot"),
    new THREE.Vector3(-0.62, 3.55, 2.86)
  );
  aimBoneToward(
    getBone("RightFoot"),
    getBone("RightToeBase"),
    new THREE.Vector3(-0.6, 2.95, 3.72)
  );

  // Arms & forearms: elbows comfortably beside torso, hands hovering over keyboard (y~9.28, z~3.25)
  aimBoneToward(
    getBone("LeftArm"),
    getBone("LeftForeArm"),
    new THREE.Vector3(1.62, 8.98, 0.92)
  );
  aimBoneToward(
    getBone("LeftForeArm"),
    getBone("LeftHand"),
    new THREE.Vector3(0.58, 9.28, 3.15)
  );

  aimBoneToward(
    getBone("RightArm"),
    getBone("RightForeArm"),
    new THREE.Vector3(-1.62, 8.98, 0.92)
  );
  aimBoneToward(
    getBone("RightForeArm"),
    getBone("RightHand"),
    new THREE.Vector3(-0.58, 9.28, 3.15)
  );

  // Orient hands toward keyboard with slight downward finger curl
  const leftHand = getBone("LeftHand");
  const rightHand = getBone("RightHand");
  if (leftHand) {
    leftHand.rotateY(0.55);
    leftHand.rotateX(0.18);
  }
  if (rightHand) {
    rightHand.rotateY(-0.55);
    rightHand.rotateX(0.18);
  }

  femaleFingerBones.forEach((fingerName) => {
    const finger = getBone(fingerName);
    if (!finger) return;
    if (fingerName.includes("Thumb")) {
      finger.rotateZ(fingerName.startsWith("Left") ? -0.15 : 0.15);
    } else {
      finger.rotateX(0.28);
    }
  });

  femaleRoot.updateMatrixWorld(true);
}

/**
 * Loads the non-character desk/chair/monitor/keyboard/screenlight props from the
 * backup scene archive while stripping and disposing the old male character rig.
 */
async function loadDeskPropsOnly(
  loader: GLTFLoader,
  renderer: THREE.WebGLRenderer,
  scene: THREE.Scene,
  camera: THREE.PerspectiveCamera
): Promise<GLTF | null> {
  try {
    const encryptedBlob = await decryptFile(
      "/models/character.enc",
      "Character3D#@"
    );
    const blobUrl = URL.createObjectURL(new Blob([encryptedBlob]));

    return await new Promise<GLTF | null>((resolve) => {
      loader.load(
        blobUrl,
        async (gltf) => {
          URL.revokeObjectURL(blobUrl);

          // Remove the old male character rig & all its meshes before adding anything
          const maleNodes: THREE.Object3D[] = [];
          gltf.scene.traverse((obj) => {
            if (OLD_MALE_ROOT_NAMES.has(obj.name)) {
              maleNodes.push(obj);
            }
          });
          maleNodes.forEach((maleNode) => {
            maleNode.parent?.remove(maleNode);
            disposeObject3D(maleNode);
          });

          gltf.scene.traverse((child) => {
            const mesh = child as THREE.Mesh;
            if (mesh.isMesh) {
              mesh.castShadow = true;
              mesh.receiveShadow = true;
              mesh.frustumCulled = true;
            }
          });

          if (renderer.extensions.has("KHR_parallel_shader_compile")) {
            await renderer.compileAsync(gltf.scene, camera, scene);
          }
          resolve(gltf);
        },
        undefined,
        () => {
          URL.revokeObjectURL(blobUrl);
          resolve(null);
        }
      );
    });
  } catch {
    return null;
  }
}

const setCharacter = (
  renderer: THREE.WebGLRenderer,
  scene: THREE.Scene,
  camera: THREE.PerspectiveCamera
) => {
  const loader = new GLTFLoader();
  const dracoLoader = new DRACOLoader();
  dracoLoader.setDecoderPath("/draco/");
  loader.setDRACOLoader(dracoLoader);

  const loadCharacter = async (): Promise<LoadedCharacterScene | null> => {
    try {
      const [femaleGltf, propsGltf] = await Promise.all([
        new Promise<GLTF>((resolve, reject) => {
          loader.load(FEMALE_MODEL_URL, resolve, undefined, reject);
        }),
        loadDeskPropsOnly(loader, renderer, scene, camera),
      ]);

      const femaleScene = femaleGltf.scene;
      femaleScene.traverse((child) => {
        const mesh = child as THREE.Mesh;
        if (mesh.isMesh) {
          mesh.castShadow = true;
          mesh.receiveShadow = true;
          mesh.frustumCulled = true;
        }
      });

      poseFemaleSeated(femaleScene);
      if (renderer.extensions.has("KHR_parallel_shader_compile")) {
        await renderer.compileAsync(femaleScene, camera, scene);
      }

      const rootGroup = new THREE.Group();
      rootGroup.name = "FemaleDeveloperScene";
      if (propsGltf?.scene) {
        rootGroup.add(propsGltf.scene);
      }
      rootGroup.add(femaleScene);

      setCharTimeline(rootGroup, camera);
      setAllTimeline();
      dracoLoader.dispose();

      return { rootGroup, femaleGltf, propsGltf };
    } catch (err) {
      console.error("Error loading female GLTF character:", err);
      dracoLoader.dispose();
      return null;
    }
  };

  return { loadCharacter };
};

export default setCharacter;
