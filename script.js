document.addEventListener('DOMContentLoaded', () => {
    const wheel = document.getElementById('wheel');
    const spinBtn = document.getElementById('spinBtn');
    const statusText = document.getElementById('wheelStatus');
    const modal = document.getElementById('resultModal');
    const prizeValueText = document.getElementById('prizeValue');

    let isSpinning = false;
    let currentRotation = 0;

    // The segments map to indices in the CSS/HTML
    const segments = [
        { label: "5%", index: 0 },
        { label: "₹1000 WORTH", index: 1 },
        { label: "10%", index: 2 },
        { label: "70%", index: 3 },
        { label: "20%", index: 4 },
        { label: "50%", index: 5 },
        { label: "25%", index: 6 },
        { label: "90%", index: 7 },
    ];

    // Allowed prizes according to REVISED hierarchy: 5(50%), 10(48.5%), 20(1%), 25(0.5%)
    const prizeProbabilities = [
        { label: "5%", index: 0, chance: 50 },
        { label: "10%", index: 2, chance: 48.5 },
        { label: "20%", index: 4, chance: 1 },
        { label: "25%", index: 6, chance: 0.5 }
    ];

    // Check caching
    const cachedPrize = localStorage.getItem('ideathon_spin_prize_v2');
    if (cachedPrize) {
        setWheelDisabled(cachedPrize);
    }

    spinBtn.addEventListener('click', () => {
        if (isSpinning) return;
        const cached = localStorage.getItem('ideathon_spin_prize_v2');
        if (cached) {
            setWheelDisabled(cached);
            return;
        }

        isSpinning = true;
        spinBtn.disabled = true;
        spinBtn.classList.add('clay-btn-pressed'); // visual press effect
        statusText.innerText = "Processing sequence...";
        statusText.style.color = "var(--neon-pink)";

        // Determine target
        const targetTarget = getTargetSegment();
        const targetIndex = targetTarget.index;
        
        // Angle logic
        const segmentAngle = 45; 
        const spins = Math.floor(Math.random() * 3) + 5; // 5 to 7 spins
        
        // Random offset strictly inside the segment boundaries to not land on a line (-15 to 15 deg)
        const randomOffset = Math.floor(Math.random() * 30) - 15;
        
        const targetRotation = currentRotation + (spins * 360) + (360 - (targetIndex * segmentAngle)) + randomOffset;
        currentRotation = targetRotation;

        // Apply smooth rotatation
        wheel.style.transform = `rotate(${currentRotation}deg)`;

        // Wait for spin animation (6s matching CSS transition)
        setTimeout(() => {
            isSpinning = false;
            spinBtn.classList.remove('clay-btn-pressed');
            handleWin(targetTarget.label);
        }, 6000);
    });

    function getTargetSegment() {
        // total chance sums to 100
        const rand = Math.random() * 100;
        let cumulative = 0;
        for (const prize of prizeProbabilities) {
            cumulative += prize.chance;
            if (rand <= cumulative) {
                return prize;
            }
        }
        return prizeProbabilities[1]; // Fallback to 10%
    }

    function handleWin(prize) {
        localStorage.setItem('ideathon_spin_prize_v2', prize);
        setWheelDisabled(prize);
        
        // Show modal smoothly
        prizeValueText.innerText = prize;
        modal.classList.add('active');
        const content = modal.querySelector('.modal-content');
        content.style.opacity = '1';
        content.style.transform = 'scale(1)';
        
        statusText.innerText = `You won ${prize} discount!`;
        statusText.style.color = "var(--neon-cyan)";
        startConfetti();
    }

    function setWheelDisabled(prize) {
        spinBtn.disabled = true;
        spinBtn.innerText = "CLAIMED!";
        spinBtn.style.color = "var(--text-dim)";
        spinBtn.classList.add('clay-btn-inset'); // disabled style
        statusText.innerText = `You've already claimed your ${prize} discount!`;
        statusText.style.color = "var(--neon-cyan)";
    }

});

// Global close modal called by the 'Claim Discount' button
function closeModal() {
    const modal = document.getElementById('resultModal');
    const content = modal.querySelector('.modal-content');
    content.style.opacity = '0';
    content.style.transform = 'scale(0.8)';
    setTimeout(() => {
        modal.classList.remove('active');
        stopConfetti();
    }, 400); // Wait for transition
}

/** 
 * CONFETTI LOGIC 
 */
const canvas = document.getElementById("confettiCanvas");
const ctx = canvas.getContext("2d");
canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

let particles = [];
let confettiActive = false;
const colors = ["#00f3ff", "#ff00ff", "#8100ff", "#ffffff"];

function createParticles() {
    for (let i = 0; i < 150; i++) {
        particles.push({
            x: Math.random() * canvas.width,
            y: Math.random() * canvas.height - canvas.height,
            w: Math.random() * 10 + 5,
            h: Math.random() * 10 + 5,
            color: colors[Math.floor(Math.random() * colors.length)],
            vy: Math.random() * 3 + 2,
            vx: Math.random() * 2 - 1,
            rotation: Math.random() * 360,
            rotSpeed: Math.random() * 10 - 5
        });
    }
}

function updateConfetti() {
    if (!confettiActive) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        return;
    }
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (let i = 0; i < particles.length; i++) {
        let p = particles[i];
        p.y += p.vy;
        p.x += p.vx;
        p.rotation += p.rotSpeed;

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate((p.rotation * Math.PI) / 180);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        ctx.restore();

        // Reset particle if it goes off screen
        if (p.y > canvas.height) {
            p.y = -10;
            p.x = Math.random() * canvas.width;
        }
    }
    requestAnimationFrame(updateConfetti);
}

function startConfetti() {
    confettiActive = true;
    particles = [];
    createParticles();
    updateConfetti();
}

function stopConfetti() {
    confettiActive = false;
}

window.addEventListener('resize', () => {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
});
