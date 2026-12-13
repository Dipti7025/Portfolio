import { useEffect, useRef } from "react";
import * as THREE from "three";
import setCharacter, { disposeObject3D } from "./utils/character";
import setLighting from "./utils/lighting";
import { useLoading } from "../../context/LoadingProvider";
import handleResize from "./utils/resizeUtils";
import {
  handleMouseMove,
  handleTouchEnd,
  handleHeadRotation,
  handleTouchMove,
} from "./utils/mouseUtils";
import setAnimations from "./utils/animationUtils";
import { setProgress } from "../Loading";

const Scene = () => {
  const canvasDiv = useRef<HTMLDivElement | null>(null);
  const hoverDivRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef(new THREE.Scene());
  const { setLoading } = useLoading();

  useEffect(() => {
    if (canvasDiv.current) {
      let rect = canvasDiv.current.getBoundingClientRect();
      let container = { width: rect.width, height: rect.height };
      const aspect = container.width / container.height;
      const scene = sceneRef.current;

      const renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: true,
      });
      renderer.setSize(container.width, container.height);
      renderer.setPixelRatio(window.devicePixelRatio);
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1;
      canvasDiv.current.appendChild(renderer.domElement);

      const camera = new THREE.PerspectiveCamera(14.5, aspect, 0.1, 1000);
      camera.position.z = 10;
      camera.position.set(0, 13.1, 24.7);
      camera.zoom = 1.1;
      camera.updateProjectionMatrix();

      let headBone: THREE.Object3D | null = null;
      let restHeadQuat: THREE.Quaternion | undefined;
      let screenLight: THREE.Object3D | null = null;
      let animController: ReturnType<typeof setAnimations> | null = null;
      let hoverCleanup: (() => void) | undefined;
      let rafId = 0;

      const clock = new THREE.Clock();

      let isCancelled = false;
      let loadedCharacter: THREE.Object3D | null = null;
      const light = setLighting(scene);
      const progress = setProgress((value) => setLoading(value));
      const { loadCharacter } = setCharacter(renderer, scene, camera);

      const onWindowResize = () => {
        if (loadedCharacter) {
          handleResize(renderer, camera, canvasDiv, loadedCharacter);
        }
      };

      let hasFinishedLoading = false;
      let introTimer: ReturnType<typeof setTimeout> | undefined;

      const finishLoading = (onReady?: () => void) => {
        if (hasFinishedLoading || isCancelled) return;
        hasFinishedLoading = true;
        progress.loaded().then(() => {
          if (isCancelled) return;
          introTimer = setTimeout(() => {
            if (isCancelled) return;
            light.turnOnLights();
            onReady?.();
          }, 2500);
        });
      };

      const fallbackLoadingTimer = setTimeout(() => {
        finishLoading();
      }, 6000);

      loadCharacter()
        .then((loaded) => {
          if (isCancelled) return;
          if (loaded) {
            const { rootGroup, femaleGltf, propsGltf } = loaded;
            const animations = setAnimations(femaleGltf, propsGltf, rootGroup);
            if (hoverDivRef.current) {
              hoverCleanup = animations.hover(femaleGltf, hoverDivRef.current);
            }
            animController = animations;
            loadedCharacter = rootGroup;
            scene.add(rootGroup);

            headBone = femaleGltf.scene.getObjectByName("Head") || null;
            if (headBone) {
              restHeadQuat = headBone.quaternion.clone();
            }
            screenLight = rootGroup.getObjectByName("screenlight") || null;

            window.addEventListener("resize", onWindowResize);
            finishLoading(() => animations.startIntro());
          } else {
            finishLoading();
          }
        })
        .catch((err) => {
          console.error("Failed to initialize 3D character:", err);
          finishLoading();
        });

      let mouse = { x: 0, y: 0 },
        interpolation = { x: 0.1, y: 0.2 };

      const onMouseMove = (event: MouseEvent) => {
        handleMouseMove(event, (x, y) => (mouse = { x, y }));
      };
      let debounce: number | undefined;
      const onTouchMoveListener = (e: TouchEvent) =>
        handleTouchMove(e, (x, y) => (mouse = { x, y }));
      const onTouchStart = (event: TouchEvent) => {
        const element = event.target as HTMLElement;
        debounce = setTimeout(() => {
          element?.addEventListener("touchmove", onTouchMoveListener);
        }, 200);
      };

      const onTouchEnd = () => {
        handleTouchEnd((x, y, interpolationX, interpolationY) => {
          mouse = { x, y };
          interpolation = { x: interpolationX, y: interpolationY };
        });
      };

      document.addEventListener("mousemove", onMouseMove);
      const landingDiv = document.getElementById("landingDiv");
      if (landingDiv) {
        landingDiv.addEventListener("touchstart", onTouchStart);
        landingDiv.addEventListener("touchend", onTouchEnd);
      }
      const animate = () => {
        rafId = requestAnimationFrame(animate);
        const delta = Math.min(0.1, clock.getDelta());
        if (animController) {
          animController.update(delta, clock.elapsedTime);
        }
        if (headBone) {
          handleHeadRotation(
            headBone,
            mouse.x,
            mouse.y,
            interpolation.x,
            interpolation.y,
            THREE.MathUtils.lerp,
            restHeadQuat
          );
          light.setPointLight(screenLight);
        }
        renderer.render(scene, camera);
      };
      animate();
      return () => {
        isCancelled = true;
        clearTimeout(fallbackLoadingTimer);
        if (introTimer) clearTimeout(introTimer);
        progress.cancel();
        cancelAnimationFrame(rafId);
        hoverCleanup?.();
        clearTimeout(debounce);
        if (loadedCharacter) {
          disposeObject3D(loadedCharacter);
        }
        scene.clear();
        renderer.dispose();
        window.removeEventListener("resize", onWindowResize);
        document.removeEventListener("mousemove", onMouseMove);
        if (canvasDiv.current && renderer.domElement.parentNode === canvasDiv.current) {
          canvasDiv.current.removeChild(renderer.domElement);
        }
        if (landingDiv) {
          landingDiv.removeEventListener("touchstart", onTouchStart);
          landingDiv.removeEventListener("touchend", onTouchEnd);
        }
      };
    }
  }, []);

  return (
    <>
      <div className="character-container">
        <div className="character-model" ref={canvasDiv}>
          <div className="character-rim"></div>
          <div className="character-hover" ref={hoverDivRef}></div>
        </div>
      </div>
    </>
  );
};

export default Scene;
