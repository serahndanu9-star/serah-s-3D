import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js';
import { OrbitControls } from 'https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/controls/OrbitControls.js';

// 1. SCENE
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x87ceeb);

const container = document.getElementById('city-container');

// 2. CAMERA
const camera = new THREE.PerspectiveCamera(
    60,
    container.clientWidth / container.clientHeight,
    0.1,
    1000
);

camera.position.set(25, 25, 35);

// 3. RENDERER
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(container.clientWidth, container.clientHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
container.appendChild(renderer.domElement);

// 4. LIGHTING
const sunlight = new THREE.DirectionalLight(0xffffff, 2);
sunlight.position.set(20, 40, 20);
sunlight.castShadow = true;
scene.add(sunlight);
scene.add(new THREE.AmbientLight(0xffffff, 1));

// 5. GROUND
const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(100, 100),
    new THREE.MeshStandardMaterial({ color: 0x526b45 })
);
ground.rotation.x = -Math.PI / 2;
ground.receiveShadow = true;
scene.add(ground);

// 6. ROADS
function createRoad(x, z, width, depth) {
    const road = new THREE.Mesh(
        new THREE.PlaneGeometry(width, depth),
        new THREE.MeshStandardMaterial({ color: 0x30343b })
    );
    road.rotation.x = -Math.PI / 2;
    road.position.set(x, 0.03, z);
    scene.add(road);
}

createRoad(0, 0, 100, 9);
createRoad(0, -20, 100, 7);
createRoad(0, 20, 100, 7);
createRoad(0, 0, 7, 100);

// 7. ROAD MARKINGS
function createLine(x, z, width, depth) {
    const line = new THREE.Mesh(
        new THREE.PlaneGeometry(width, depth),
        new THREE.MeshBasicMaterial({ color: 0xffffff })
    );
    line.rotation.x = -Math.PI / 2;
    line.position.set(x, 0.06, z);
    scene.add(line);
}

for (let x = -45; x <= 45; x += 8) {
    createLine(x, 0, 3, 0.2);
}

// 8. BUILDINGS
function createBuilding(x, z, width, height, depth, color) {
    const building = new THREE.Mesh(
        new THREE.BoxGeometry(width, height, depth),
        new THREE.MeshStandardMaterial({
            color,
            roughness: 0.5,
            metalness: 0.2
        })
    );

    building.position.set(x, height / 2, z);
    building.castShadow = true;
    scene.add(building);

    for (let y = 1.5; y < height - 1; y += 2.5) {
        for (let wx = -width / 2 + 0.6; wx < width / 2 - 0.3; wx += 1.1) {
            const windowMesh = new THREE.Mesh(
                new THREE.BoxGeometry(0.55, 0.9, 0.08),
                new THREE.MeshStandardMaterial({
                    color: 0x7dd3fc,
                    emissive: 0x164e63
                })
            );

            windowMesh.position.set(
                x + wx, y, z + depth / 2 + 0.05
            );
            scene.add(windowMesh);
        }
    }
}

createBuilding(-15, -12, 6, 18, 6, 0x475569);
createBuilding(-7, -12, 6, 25, 6, 0x334155);
createBuilding(2, -12, 6, 14, 6, 0x64748b);
createBuilding(12, -12, 7, 30, 7, 0x1e3a8a);

createBuilding(-15, 12, 6, 20, 6, 0x0f766e);
createBuilding(-7, 12, 6, 12, 6, 0x64748b);
createBuilding(2, 12, 6, 23, 6, 0x7c3aed);
createBuilding(12, 12, 7, 17, 7, 0x475569);

// 9. TREES
function createTree(x, z) {
    const trunk = new THREE.Mesh(
        new THREE.CylinderGeometry(0.2, 0.3, 2),
        new THREE.MeshStandardMaterial({ color: 0x78350f })
    );

    trunk.position.set(x, 1, z);
    scene.add(trunk);

    const leaves = new THREE.Mesh(
        new THREE.SphereGeometry(1.3, 12, 12),
        new THREE.MeshStandardMaterial({ color: 0x15803d })
    );

    leaves.position.set(x, 2.5, z);
    scene.add(leaves);
}

for (let x = -30; x <= 30; x += 8) {
    createTree(x, -8);
    createTree(x, 8);
}

// 10. CREATE CARS
const cars = [];

function createCar(color, startX, laneZ, speed) {
    const car = new THREE.Group();

    // Car body
    const body = new THREE.Mesh(
        new THREE.BoxGeometry(2.8, 0.8, 1.4),
        new THREE.MeshStandardMaterial({ color })
    );

    body.position.y = 0.65;
    car.add(body);

    // Car roof
    const roof = new THREE.Mesh(
        new THREE.BoxGeometry(1.5, 0.7, 1.2),
        new THREE.MeshStandardMaterial({ color: 0x334155 })
    );

    roof.position.set(-0.1, 1.3, 0);
    car.add(roof);

    // Wheels
    for (const x of [-0.9, 0.9]) {
        for (const z of [-0.75, 0.75]) {
            const wheel = new THREE.Mesh(
                new THREE.CylinderGeometry(0.35, 0.35, 0.2, 16),
                new THREE.MeshStandardMaterial({ color: 0x111111 })
            );

            wheel.rotation.x = Math.PI / 2;
            wheel.position.set(x, 0.4, z);
            car.add(wheel);
        }
    }

    car.position.set(startX, 0, laneZ);
    scene.add(car);

    cars.push({ car, speed });
}

createCar(0xff0000, -35, -2, 0.12);
createCar(0x2563eb, -15, -2, 0.16);
createCar(0xffff00, 10, -2, 0.10);
createCar(0xffffff, 35, 2, -0.13);
createCar(0x22c55e, 5, 2, -0.15);
createCar(0xf97316, -25, 2, -0.11);

// 11. CONTROLS
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.maxPolarAngle = Math.PI / 2.05;
controls.minDistance = 10;
controls.maxDistance = 100;
controls.target.set(0, 5, 0);

// 12. ANIMATION
function animate() {
    requestAnimationFrame(animate);

    cars.forEach(({ car, speed }) => {
        car.position.x += speed;

        if (car.position.x > 50) {
            car.position.x = -50;
        }

        if (car.position.x < -50) {
            car.position.x = 50;
        }
    });

    controls.update();
    renderer.render(scene, camera);
}

animate();

// 13. RESPONSIVE SCREEN
window.addEventListener('resize', () => {
    camera.aspect = container.clientWidth / container.clientHeight;
    camera.updateProjectionMatrix();

    renderer.setSize(
        container.clientWidth,
        container.clientHeight
    );
});
// 🚦 VISIBLE 3D TRAFFIC LIGHT SYSTEM

const trafficLights = [];

function createTrafficLight(x, z) {
    const group = new THREE.Group();

    // Strong black pole
    const pole = new THREE.Mesh(
        new THREE.CylinderGeometry(0.18, 0.22, 5, 16),
        new THREE.MeshStandardMaterial({ color: 0x111111 })
    );

    pole.position.y = 2.5;
    group.add(pole);

    // Large traffic light housing
    const housing = new THREE.Mesh(
        new THREE.BoxGeometry(1.4, 3.6, 0.9),
        new THREE.MeshStandardMaterial({ color: 0x050505 })
    );

    housing.position.y = 5.2;
    group.add(housing);

    // Red, yellow and green lights
    const colors = [0xff0000, 0xffff00, 0x00ff00];
    const bulbs = [];

    colors.forEach((color, index) => {
        const bulb = new THREE.Mesh(
            new THREE.SphereGeometry(0.43, 32, 32),
            new THREE.MeshBasicMaterial({
                color: 0x222222
            })
        );

        bulb.position.set(0, 6.25 - index * 1.05, 0.5);
        group.add(bulb);

        bulbs.push({ bulb, color });
    });

    // Face the centre of the junction
    group.rotation.y = Math.atan2(-x, -z);

    group.position.set(x, 0, z);
    scene.add(group);

    trafficLights.push(bulbs);
}

// Four large traffic lights
createTrafficLight(-6, 6);
createTrafficLight(6, 6);
createTrafficLight(-6, -6);
createTrafficLight(6, -6);

// AUTOMATIC LIGHT CHANGES
let currentLight = 0;

function updateTrafficLights() {

    trafficLights.forEach(bulbs => {

        bulbs.forEach(({ bulb, color }, index) => {

            if (index === currentLight) {
                bulb.material.color.setHex(color);
            } else {
                bulb.material.color.setHex(0x222222);
            }

        });

    });

    currentLight = (currentLight + 1) % 3;
}

updateTrafficLights();

setInterval(updateTrafficLights, 2000);