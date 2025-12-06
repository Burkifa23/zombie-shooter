import * as THREE from 'three';

export class Environment {
    constructor(scene) {
        this.scene = scene;
        this.lights = [];
        this.ground = null;
        this.setup();
    }

    setup() {
        // 1. Fog & Background
        this.scene.background = new THREE.Color(0x87CEEB); // Sky blue
        this.scene.fog = new THREE.Fog(0x87CEEB, 20, 100);

        // 2. Lighting
        const ambientLight = new THREE.AmbientLight(0xffffff, 0.6); // Increased intensity
        this.scene.add(ambientLight);
        this.lights.push(ambientLight);

        const dirLight = new THREE.DirectionalLight(0xfff5c1, 1.2); // Increased intensity
        dirLight.position.set(50, 100, 50);
        dirLight.castShadow = true;
        dirLight.shadow.mapSize.width = 2048;
        dirLight.shadow.mapSize.height = 2048;
        dirLight.shadow.camera.near = 0.5;
        dirLight.shadow.camera.far = 200;
        dirLight.shadow.camera.left = -100;
        dirLight.shadow.camera.right = 100;
        dirLight.shadow.camera.top = 100;
        dirLight.shadow.camera.bottom = -100;
        this.scene.add(dirLight);
        this.lights.push(dirLight);

        // 3. Ground
        const groundGeo = new THREE.PlaneGeometry(500, 500);
        const groundMat = new THREE.MeshStandardMaterial({ color: 0x567d46, roughness: 1, metalness: 0 });
        this.ground = new THREE.Mesh(groundGeo, groundMat);
        this.ground.rotation.x = -Math.PI / 2;
        this.ground.receiveShadow = true;
        this.scene.add(this.ground);

        // 4. Trees
        // Reuse Geometries and Materials
        this.trunkGeo = new THREE.CylinderGeometry(0.5, 0.7, 3, 8);
        this.trunkMat = new THREE.MeshStandardMaterial({ color: 0x3d2817 });
        this.leavesGeo = new THREE.ConeGeometry(2, 6, 8);
        this.leavesMat = new THREE.MeshStandardMaterial({ color: 0x146b44 });

        this.generateTrees();
    }

    generateTrees() {
        const treeCount = 200;
        for (let i = 0; i < treeCount; i++) {
            const x = (Math.random() - 0.5) * 400;
            const z = (Math.random() - 0.5) * 400;

            // Simple avoidance of center (spawn area)
            if (Math.abs(x) < 10 && Math.abs(z) < 10) continue;

            this.createTree(x, z);
        }
    }

    createTree(x, z) {
        const trunk = new THREE.Mesh(this.trunkGeo, this.trunkMat);
        trunk.position.set(x, 1.5, z);
        trunk.castShadow = true;
        trunk.receiveShadow = true;
        this.scene.add(trunk);

        const leaves = new THREE.Mesh(this.leavesGeo, this.leavesMat);
        leaves.position.set(x, 5.5, z);
        leaves.castShadow = true;
        this.scene.add(leaves);
    }

    dispose() {
        // Dispose ground
        if (this.ground) {
            if (this.ground.geometry) this.ground.geometry.dispose();
            if (this.ground.material) this.ground.material.dispose();
        }

        // Dispose shared tree geometries and materials
        if (this.trunkGeo) this.trunkGeo.dispose();
        if (this.leavesGeo) this.leavesGeo.dispose();
        if (this.trunkMat) this.trunkMat.dispose();
        if (this.leavesMat) this.leavesMat.dispose();

        // Note: Lights don't need disposal, but we clear the reference
        this.lights = [];
    }
}
