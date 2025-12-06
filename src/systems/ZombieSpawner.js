import * as THREE from 'three';

// Constants
const INITIAL_ZOMBIES_PER_WAVE = 5;
const ZOMBIES_PER_WAVE_INCREMENT = 2;
const SPAWN_INTERVAL = 2; // seconds
const SPAWN_DISTANCE_MIN = 30;
const SPAWN_DISTANCE_MAX = 50;
const ZOMBIE_BASE_SPEED = 1.5;
const ZOMBIE_SPEED_VARIANCE = 1.5;
const ZOMBIE_HEALTH = 3;

export class ZombieSpawner {
    constructor(scene, playerCamera) {
        this.scene = scene;
        this.playerCamera = playerCamera;
        this.zombies = [];
        this.wave = 1;
        this.zombiesToSpawn = INITIAL_ZOMBIES_PER_WAVE;
        this.spawnTimer = 0;
        this.spawnInterval = SPAWN_INTERVAL;

        // Reusable Resources
        this.zombieColors = [0x556b2f, 0x8fbc8f, 0x2f4f4f];
        this.materials = this.zombieColors.map(c => new THREE.MeshStandardMaterial({ color: c }));

        this.bodyGeo = new THREE.BoxGeometry(0.6, 1.8, 0.4);
        this.headGeo = new THREE.BoxGeometry(0.4, 0.4, 0.4);
        this.armGeo = new THREE.BoxGeometry(0.2, 0.8, 0.2);

        // Reusable vectors for performance
        this.tempPlayerPos = new THREE.Vector3();
        this.tempZombiePos = new THREE.Vector3();
        this.tempDirection = new THREE.Vector3();
    }

    createZombie(x, z) {
        const group = new THREE.Group();
        group.position.set(x, 0, z);

        const material = this.materials[Math.floor(Math.random() * this.materials.length)];

        // Body
        const body = new THREE.Mesh(this.bodyGeo, material);
        body.position.y = 0.9;
        body.castShadow = true;
        group.add(body);

        // Head
        const head = new THREE.Mesh(this.headGeo, material);
        head.position.y = 1.8 + 0.2;
        head.castShadow = true;
        group.add(head);

        // Arms
        const leftArm = new THREE.Mesh(this.armGeo, material);
        leftArm.position.set(-0.4, 1.4, 0.4);
        leftArm.rotation.x = -Math.PI / 2;
        group.add(leftArm);

        const rightArm = new THREE.Mesh(this.armGeo, material);
        rightArm.position.set(0.4, 1.4, 0.4);
        rightArm.rotation.x = -Math.PI / 2;
        group.add(rightArm);

        // Stats
        group.userData = {
            health: ZOMBIE_HEALTH,
            speed: ZOMBIE_BASE_SPEED + Math.random() * ZOMBIE_SPEED_VARIANCE,
            id: Math.random().toString(36).substring(2, 11)
        };

        this.scene.add(group);
        this.zombies.push(group);
    }

    spawnLogic(delta) {
        if (this.zombiesToSpawn > 0) {
            this.spawnTimer += delta;
            if (this.spawnTimer > this.spawnInterval) {
                this.spawnTimer = 0;

                // Spawn at distance
                const angle = Math.random() * Math.PI * 2;
                const radius = SPAWN_DISTANCE_MIN + Math.random() * (SPAWN_DISTANCE_MAX - SPAWN_DISTANCE_MIN);
                const x = this.playerCamera.position.x + Math.sin(angle) * radius;
                const z = this.playerCamera.position.z + Math.cos(angle) * radius;

                this.createZombie(x, z);
                this.zombiesToSpawn--;
            }
        } else if (this.zombies.length === 0) {
            // Next wave
            this.wave++;
            this.zombiesToSpawn = INITIAL_ZOMBIES_PER_WAVE + this.wave * ZOMBIES_PER_WAVE_INCREMENT;
        }
    }

    update(delta) {
        this.spawnLogic(delta);

        // Reuse vectors for performance
        this.tempPlayerPos.set(this.playerCamera.position.x, 0, this.playerCamera.position.z);

        this.zombies.forEach(zombie => {
            this.tempZombiePos.set(zombie.position.x, 0, zombie.position.z);
            this.tempDirection.subVectors(this.tempPlayerPos, this.tempZombiePos).normalize();

            // Move
            zombie.position.add(this.tempDirection.multiplyScalar(zombie.userData.speed * delta));

            // Rotate to face player
            zombie.lookAt(this.tempPlayerPos.x, zombie.position.y, this.tempPlayerPos.z);
        });
    }

    checkRefCollision(raycaster) {
        const intersects = raycaster.intersectObjects(this.zombies, true);
        if (intersects.length > 0) {
            // Find the root group
            let obj = intersects[0].object;
            while (obj.parent && obj.parent.type !== 'Scene') {
                obj = obj.parent;
            }

            if (obj.userData && obj.userData.health) {
                obj.userData.health--;
                // Knockback? Flash?
                if (obj.userData.health <= 0) {
                    this.removeZombie(obj);
                    return true; // Killed
                }
            }
        }
        return false; // Hit but not killed
    }

    removeZombie(zombie) {
        this.scene.remove(zombie);
        this.zombies = this.zombies.filter(z => z !== zombie);

        // Dispose of zombie geometry and materials
        zombie.traverse((child) => {
            if (child.geometry) {
                child.geometry.dispose();
            }
            // Materials are shared, so don't dispose them here
        });
    }

    reset() {
        // Remove all zombies
        this.zombies.forEach(zombie => {
            this.scene.remove(zombie);
            zombie.traverse((child) => {
                if (child.geometry) {
                    child.geometry.dispose();
                }
            });
        });
        this.zombies = [];
        this.wave = 1;
        this.zombiesToSpawn = INITIAL_ZOMBIES_PER_WAVE;
        this.spawnTimer = 0;
    }

    dispose() {
        // Remove all zombies
        this.zombies.forEach(zombie => {
            this.scene.remove(zombie);
            zombie.traverse((child) => {
                if (child.geometry) {
                    child.geometry.dispose();
                }
            });
        });
        this.zombies = [];

        // Dispose shared geometries
        if (this.bodyGeo) this.bodyGeo.dispose();
        if (this.headGeo) this.headGeo.dispose();
        if (this.armGeo) this.armGeo.dispose();

        // Dispose shared materials
        this.materials.forEach(mat => mat.dispose());
        this.materials = [];
    }
}
