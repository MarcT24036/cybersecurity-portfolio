console.log("Globe.js loaded successfully");
// =========================================
// ANIMATED NETWORK GLOBE
// =========================================

const canvas = document.getElementById("network-globe");
const ctx = canvas.getContext("2d");


// =========================================
// CONFIGURATION
// =========================================

const config = {
    latitudeSegments: 16,
    longitudeSegments: 32,

    rotationSpeed: 0.003,
    tilt: 0.25,

    radius: 0.40,

    frontLineOpacity: 0.28,
    backLineOpacity: 0.05,

    nodeSize: 1.3,
    highlightSize: 2.8
};

let width = 0;
let height = 0;
let angle = 0;
let animationId = null;

const mobile = window.matchMedia("(max-width: 768px)");
const reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
);


// =========================================
// CANVAS RESIZE
// =========================================

function resizeCanvas() {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    width = rect.width;
    height = rect.height;

    canvas.width = width * dpr;
    canvas.height = height * dpr;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}


// =========================================
// 3D SPHERE PROJECTION
// =========================================

function project(latitude, longitude) {

    const radius = Math.min(width, height) * config.radius;

    const x =
        Math.cos(latitude) *
        Math.cos(longitude + angle);

    const y = Math.sin(latitude);

    const z =
        Math.cos(latitude) *
        Math.sin(longitude + angle);

    // Tilt the globe

    const rotatedY =
        y * Math.cos(config.tilt) -
        z * Math.sin(config.tilt);

    const rotatedZ =
        y * Math.sin(config.tilt) +
        z * Math.cos(config.tilt);

    return {
        x: width / 2 + x * radius,
        y: height / 2 + rotatedY * radius,
        z: rotatedZ
    };
}


// =========================================
// DRAW CONNECTIONS
// =========================================

function drawLine(pointA, pointB) {

    const depth = (pointA.z + pointB.z) / 2;

    const opacity = depth > 0
        ? config.frontLineOpacity
        : config.backLineOpacity;

    ctx.beginPath();

    ctx.moveTo(pointA.x, pointA.y);
    ctx.lineTo(pointB.x, pointB.y);

    ctx.strokeStyle = `rgba(210, 210, 210, ${opacity})`;
    ctx.lineWidth = 0.7;

    ctx.stroke();
}


// =========================================
// DRAW NETWORK NODES
// =========================================

function drawNode(point, highlighted = false) {

    if (point.z < 0.1) return;

    const size = highlighted
        ? config.highlightSize
        : config.nodeSize;

    const opacity = 0.25 + point.z * 0.65;

    ctx.beginPath();

    ctx.arc(
        point.x,
        point.y,
        size,
        0,
        Math.PI * 2
    );

    ctx.fillStyle = `rgba(255, 255, 255, ${opacity})`;

    if (highlighted) {
        ctx.shadowBlur = 8;
        ctx.shadowColor = "rgba(255, 255, 255, 0.5)";
    }

    ctx.fill();

    ctx.shadowBlur = 0;
}


// =========================================
// RENDER GLOBE
// =========================================

function renderGlobe() {

    ctx.clearRect(0, 0, width, height);

    const latStep =
        Math.PI / config.latitudeSegments;

    const lonStep =
        (Math.PI * 2) / config.longitudeSegments;

    for (let i = 0; i <= config.latitudeSegments; i++) {

        const latitude =
            -Math.PI / 2 + i * latStep;

        for (let j = 0; j < config.longitudeSegments; j++) {

            const longitude = j * lonStep;

            const point = project(latitude, longitude);

            // Horizontal connections

            const horizontal = project(
                latitude,
                longitude + lonStep
            );

            drawLine(point, horizontal);

            // Vertical and diagonal connections

            if (i < config.latitudeSegments) {

                const vertical = project(
                    latitude + latStep,
                    longitude
                );

                drawLine(point, vertical);

                if ((i + j) % 2 === 0) {

                    const diagonal = project(
                        latitude + latStep,
                        longitude + lonStep
                    );

                    drawLine(point, diagonal);
                }
            }

            // Network nodes

            if (i > 0 && i < config.latitudeSegments) {

                const highlighted =
                    (i * 7 + j * 3) % 17 === 0;

                drawNode(point, highlighted);
            }
        }
    }
}


// =========================================
// ANIMATION LOOP
// =========================================

function animate() {

    renderGlobe();

    angle += config.rotationSpeed;

    animationId = requestAnimationFrame(animate);
}


// =========================================
// INITIALIZATION & PERFORMANCE
// =========================================

function initializeGlobe() {

    if (animationId !== null) {
        cancelAnimationFrame(animationId);
        animationId = null;
    }

    if (mobile.matches || document.hidden) return;

    resizeCanvas();

    if (reducedMotion.matches) {
        renderGlobe();
    } else {
        animate();
    }
}

window.addEventListener("resize", initializeGlobe);

reducedMotion.addEventListener("change", initializeGlobe);

document.addEventListener(
    "visibilitychange",
    initializeGlobe
);

initializeGlobe();
