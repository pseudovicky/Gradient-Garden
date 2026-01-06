import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls';

interface LossSurfaceProps {
  weights: number[][];
  losses: number[];
  width?: number;
  height?: number;
}

const LossSurface3D: React.FC<LossSurfaceProps> = ({
  weights,
  losses,
  width = 600,
  height = 400,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const animationFrameRef = useRef<number>();

  useEffect(() => {
    if (!containerRef.current) return;

    // Scene setup
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x1f2937);
    sceneRef.current = scene;

    // Camera
    const camera = new THREE.PerspectiveCamera(
      75,
      width / height,
      0.1,
      1000
    );
    camera.position.set(5, 5, 5);
    camera.lookAt(0, 0, 0);

    // Renderer
    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(width, height);
    containerRef.current.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    // Controls
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;

    // Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
    scene.add(ambientLight);

    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
    directionalLight.position.set(5, 10, 5);
    scene.add(directionalLight);

    // Create loss surface
    if (weights.length > 0 && losses.length > 0) {
      const geometry = createLossSurfaceGeometry(weights, losses);
      const material = new THREE.MeshPhongMaterial({
        color: 0x667eea,
        side: THREE.DoubleSide,
        flatShading: false,
        vertexColors: true,
      });

      const mesh = new THREE.Mesh(geometry, material);
      scene.add(mesh);

      // Add gradient descent path
      const pathGeometry = new THREE.BufferGeometry();
      const pathMaterial = new THREE.LineBasicMaterial({ color: 0x10b981, linewidth: 2 });
      
      const pathPoints = weights.map((w, i) => 
        new THREE.Vector3(w[0] * 2, losses[i] * 5, w[1] * 2)
      );
      
      pathGeometry.setFromPoints(pathPoints);
      const path = new THREE.Line(pathGeometry, pathMaterial);
      scene.add(path);

      // Add spheres at key points
      pathPoints.forEach((point, i) => {
        if (i % 5 === 0 || i === pathPoints.length - 1) {
          const sphereGeometry = new THREE.SphereGeometry(0.1, 16, 16);
          const sphereMaterial = new THREE.MeshPhongMaterial({ color: 0xef4444 });
          const sphere = new THREE.Mesh(sphereGeometry, sphereMaterial);
          sphere.position.copy(point);
          scene.add(sphere);
        }
      });
    }

    // Axes helper
    const axesHelper = new THREE.AxesHelper(3);
    scene.add(axesHelper);

    // Animation loop
    const animate = () => {
      animationFrameRef.current = requestAnimationFrame(animate);
      controls.update();
      renderer.render(scene, camera);
    };

    animate();

    // Cleanup
    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
      if (containerRef.current && rendererRef.current) {
        containerRef.current.removeChild(rendererRef.current.domElement);
      }
      renderer.dispose();
    };
  }, [weights, losses, width, height]);

  return (
    <div className="bg-gray-800 p-4 rounded-lg">
      <h3 className="text-lg font-semibold mb-2 text-gray-200">3D Loss Surface</h3>
      <div ref={containerRef}></div>
    </div>
  );
};

function createLossSurfaceGeometry(
  weights: number[][],
  losses: number[]
): THREE.BufferGeometry {
  const geometry = new THREE.BufferGeometry();

  // Create a grid based on weight values
  const gridSize = Math.ceil(Math.sqrt(weights.length));
  const vertices: number[] = [];
  const colors: number[] = [];

  for (let i = 0; i < weights.length; i++) {
    const w = weights[i];
    const loss = losses[i];

    vertices.push(w[0] * 2, loss * 5, w[1] * 2);

    // Color based on loss value
    const color = new THREE.Color();
    const hue = (1 - Math.min(loss, 1)) * 0.6; // Blue to red gradient
    color.setHSL(hue, 0.8, 0.5);
    colors.push(color.r, color.g, color.b);
  }

  geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));

  return geometry;
}

export default LossSurface3D;
