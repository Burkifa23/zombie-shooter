import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { Environment } from '../systems/Environment';
import { Controls } from '../systems/Controls';
import { ZombieSpawner } from '../systems/ZombieSpawner';
import HUD from './UI/HUD';
import WebGLError from './UI/WebGLError';

// Game Constants
const PLAYER_HEIGHT = 1.6;
const PLAYER_INITIAL_HEALTH = 100;
const COLLISION_DISTANCE = 1.0;
const DAMAGE_PER_SECOND = 30; // 30 damage per second when touching zombie
const POINTS_PER_KILL = 10;

const Game = () => {
    const mountRef = useRef(null);

    // Game State
    const [health, setHealth] = useState(PLAYER_INITIAL_HEALTH);
    const [score, setScore] = useState(0);
    const [wave, setWave] = useState(1);
    const [gameOver, setGameOver] = useState(false);
    const [webglError, setWebglError] = useState(null);

    // Refs for accessing state in loop
    const healthRef = useRef(PLAYER_INITIAL_HEALTH);
    const gameOverRef = useRef(false);
    const scoreRef = useRef(0);

    // Systems Refs
    const spawnerRef = useRef(null);
    const controlsRef = useRef(null);
    const environmentRef = useRef(null);
    const sceneRef = useRef(null);
    const cameraRef = useRef(null);
    const rendererRef = useRef(null);

    // Reusable vectors for performance
    const playerPosRef = useRef(new THREE.Vector3());
    const zombiePosRef = useRef(new THREE.Vector3());

    const handleRestart = () => {
        // Reset state
        setHealth(PLAYER_INITIAL_HEALTH);
        setScore(0);
        setWave(1);
        setGameOver(false);
        healthRef.current = PLAYER_INITIAL_HEALTH;
        gameOverRef.current = false;
        scoreRef.current = 0;

        // Reset spawner
        if (spawnerRef.current) {
            spawnerRef.current.reset();
        }

        // Reset controls
        if (controlsRef.current) {
            controlsRef.current.reset();
        }

        // Reset camera
        if (cameraRef.current) {
            cameraRef.current.position.set(0, PLAYER_HEIGHT, 5);
            cameraRef.current.rotation.set(0, 0, 0);
        }

        // Exit pointer lock if active
        if (document.pointerLockElement) {
            document.exitPointerLock();
        }
    };

    useEffect(() => {
        // Setup Scene
        const scene = new THREE.Scene();
        sceneRef.current = scene;

        const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
        camera.position.set(0, PLAYER_HEIGHT, 5); // Eye level
        cameraRef.current = camera;

        // Store mount element reference for cleanup
        const currentMount = mountRef.current;

        try {
            const renderer = new THREE.WebGLRenderer({ antialias: true });
            renderer.setSize(window.innerWidth, window.innerHeight);
            renderer.setPixelRatio(window.devicePixelRatio);
            renderer.shadowMap.enabled = true;
            rendererRef.current = renderer;

            if (currentMount) {
                currentMount.appendChild(renderer.domElement);
            }
        } catch (e) {
            console.error("WebGL Error:", e);
            setWebglError(e.message || "Could not initialize WebGL");
            return;
        }

        // Systems
        try {
            const environment = new Environment(scene);
            environmentRef.current = environment;

            const controls = new Controls(camera, currentMount);
            controlsRef.current = controls;

            const spawner = new ZombieSpawner(scene, camera);
            spawnerRef.current = spawner;

            // Resize Handler
            const handleResize = () => {
                camera.aspect = window.innerWidth / window.innerHeight;
                camera.updateProjectionMatrix();
                rendererRef.current.setSize(window.innerWidth, window.innerHeight);
            };
            window.addEventListener('resize', handleResize);

            // Shooting Logic
            const raycaster = new THREE.Raycaster();

            const onClick = () => {
                if (gameOverRef.current) return;
                if (!controls.isLocked) return;

                // Shoot
                raycaster.setFromCamera(new THREE.Vector2(0, 0), camera);
                const killed = spawner.checkRefCollision(raycaster);

                if (killed) {
                    scoreRef.current += POINTS_PER_KILL;
                    setScore(scoreRef.current);
                }
            };
            document.addEventListener('mousedown', onClick);

            // Game Loop
            const clock = new THREE.Clock();
            let animationId;

            const animate = () => {
                animationId = requestAnimationFrame(animate);

                const delta = clock.getDelta();

                if (!gameOverRef.current) {
                    controls.update(delta);
                    spawner.update(delta);

                    // Update Wave info
                    if (spawner.wave !== wave) setWave(spawner.wave);

                    // Player Collision with Zombies - Reuse vectors for performance
                    playerPosRef.current.set(camera.position.x, 0, camera.position.z);

                    let hit = false;
                    spawner.zombies.forEach(z => {
                        zombiePosRef.current.set(z.position.x, 0, z.position.z);
                        const dist = playerPosRef.current.distanceTo(zombiePosRef.current);
                        if (dist < COLLISION_DISTANCE) {
                            hit = true;
                        }
                    });

                    if (hit) {
                        // Damage is now time-based, not frame-based
                        healthRef.current -= DAMAGE_PER_SECOND * delta;
                        setHealth(Math.max(0, Math.floor(healthRef.current)));
                        if (healthRef.current <= 0) {
                            gameOverRef.current = true;
                            setGameOver(true);
                            document.exitPointerLock();
                        }
                    }
                }

                if (rendererRef.current) {
                    rendererRef.current.render(scene, camera);
                }
            };
            animate();

            // Cleanup
            return () => {
                window.removeEventListener('resize', handleResize);
                document.removeEventListener('mousedown', onClick);
                cancelAnimationFrame(animationId);

                // Dispose systems
                if (controlsRef.current) {
                    controlsRef.current.dispose();
                }
                if (spawnerRef.current) {
                    spawnerRef.current.dispose();
                }
                if (environmentRef.current) {
                    environmentRef.current.dispose();
                }

                // Remove renderer from DOM
                if (currentMount && rendererRef.current && rendererRef.current.domElement) {
                    currentMount.removeChild(rendererRef.current.domElement);
                }

                // Dispose remaining scene objects
                scene.traverse((object) => {
                    if (object.geometry) object.geometry.dispose();
                    if (object.material) {
                        if (Array.isArray(object.material)) {
                            object.material.forEach(material => material.dispose());
                        } else {
                            object.material.dispose();
                        }
                    }
                });

                if (rendererRef.current) {
                    rendererRef.current.dispose();
                }
            };
        } catch (error) {
            console.error("Critical error in Game setup:", error);
            setWebglError(error.message);
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []); // Empty dependency array - intentionally run once on mount

    if (webglError) {
        return <WebGLError error={webglError} />;
    }

    return (
        <div className="game-container">
            <div ref={mountRef} style={{ width: '100vw', height: '100vh', cursor: 'none' }} />
            <HUD
                health={health}
                score={score}
                wave={wave}
                gameOver={gameOver}
                onRestart={handleRestart}
            />
        </div>
    );
};

export default Game;
