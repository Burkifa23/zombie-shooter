import * as THREE from 'three';

export class Controls {
    constructor(camera, domElement) {
        this.camera = camera;
        this.domElement = domElement;

        // State
        this.isLocked = false;
        this.moveForward = false;
        this.moveBackward = false;
        this.moveLeft = false;
        this.moveRight = false;
        this.canJump = false;

        this.velocity = new THREE.Vector3();
        this.direction = new THREE.Vector3();
        this.speed = 10.0; // Units per second

        // Store bound event handlers for cleanup
        this.boundHandlers = {
            onClick: null,
            onPointerLockChange: null,
            onMouseMove: null,
            onKeyDown: null,
            onKeyUp: null
        };

        this.setupPointerLock();
        this.setupKeyboard();
    }

    setupPointerLock() {
        this.boundHandlers.onClick = () => {
            if (!this.isLocked) {
                this.domElement.requestPointerLock();
            }
        };

        this.boundHandlers.onPointerLockChange = () => {
            this.isLocked = document.pointerLockElement === this.domElement;
        };

        this.boundHandlers.onMouseMove = (event) => {
            if (this.isLocked) {
                const movementX = event.movementX || 0;
                const movementY = event.movementY || 0;

                // Yaw (Y-axis rotation)
                this.camera.rotateY(-movementX * 0.002);

                // Pitch (X-axis rotation) - Clamped
                const pitch = this.camera.rotation.x - movementY * 0.002;
                this.camera.rotation.x = Math.max(-Math.PI / 2, Math.min(Math.PI / 2, pitch));

                // Ensure camera rotation order is YXZ to prevent gimbal lock issues if not already set
                this.camera.rotation.order = "YXZ";
            }
        };

        this.domElement.addEventListener('click', this.boundHandlers.onClick);
        document.addEventListener('pointerlockchange', this.boundHandlers.onPointerLockChange);
        document.addEventListener('mousemove', this.boundHandlers.onMouseMove);
    }

    setupKeyboard() {
        this.boundHandlers.onKeyDown = (event) => {
            switch (event.code) {
                case 'ArrowUp':
                case 'KeyW':
                    this.moveForward = true;
                    break;
                case 'ArrowLeft':
                case 'KeyA':
                    this.moveLeft = true;
                    break;
                case 'ArrowDown':
                case 'KeyS':
                    this.moveBackward = true;
                    break;
                case 'ArrowRight':
                case 'KeyD':
                    this.moveRight = true;
                    break;
            }
        };

        this.boundHandlers.onKeyUp = (event) => {
            switch (event.code) {
                case 'ArrowUp':
                case 'KeyW':
                    this.moveForward = false;
                    break;
                case 'ArrowLeft':
                case 'KeyA':
                    this.moveLeft = false;
                    break;
                case 'ArrowDown':
                case 'KeyS':
                    this.moveBackward = false;
                    break;
                case 'ArrowRight':
                case 'KeyD':
                    this.moveRight = false;
                    break;
            }
        };

        document.addEventListener('keydown', this.boundHandlers.onKeyDown);
        document.addEventListener('keyup', this.boundHandlers.onKeyUp);
    }

    reset() {
        // Reset movement state
        this.moveForward = false;
        this.moveBackward = false;
        this.moveLeft = false;
        this.moveRight = false;
        this.velocity.set(0, 0, 0);
    }

    dispose() {
        // Remove all event listeners
        if (this.boundHandlers.onClick) {
            this.domElement.removeEventListener('click', this.boundHandlers.onClick);
        }
        if (this.boundHandlers.onPointerLockChange) {
            document.removeEventListener('pointerlockchange', this.boundHandlers.onPointerLockChange);
        }
        if (this.boundHandlers.onMouseMove) {
            document.removeEventListener('mousemove', this.boundHandlers.onMouseMove);
        }
        if (this.boundHandlers.onKeyDown) {
            document.removeEventListener('keydown', this.boundHandlers.onKeyDown);
        }
        if (this.boundHandlers.onKeyUp) {
            document.removeEventListener('keyup', this.boundHandlers.onKeyUp);
        }

        // Clear references
        this.boundHandlers = {};
    }

    update(delta) {
        if (!this.isLocked) return;

        this.velocity.x -= this.velocity.x * 10.0 * delta;
        this.velocity.z -= this.velocity.z * 10.0 * delta;

        this.direction.z = Number(this.moveForward) - Number(this.moveBackward);
        this.direction.x = Number(this.moveRight) - Number(this.moveLeft);
        this.direction.normalize(); // Ensure consistent speed in all directions

        if (this.moveForward || this.moveBackward) this.velocity.z -= this.direction.z * 100.0 * delta;
        if (this.moveLeft || this.moveRight) this.velocity.x -= this.direction.x * 100.0 * delta;

        // Apply movement
        this.camera.translateX(-this.velocity.x * delta);
        this.camera.translateZ(-this.velocity.z * delta);

        // Simple floor constraint
        this.camera.position.y = 1.6; // Eye height
    }
}
