// Particle System for Interactive Background
class Particle {
    constructor(canvas) {
        this.canvas = canvas;
        this.x = Math.random() * canvas.width;
        this.y = Math.random() * canvas.height;
        this.size = Math.random() * 3 + 1;
        this.speedX = Math.random() * 0.5 - 0.25;
        this.speedY = Math.random() * 0.5 - 0.25;
        this.color = this.randomColor();
    }

    randomColor() {
        const colors = [
            'rgba(0, 217, 255, 0.8)',    // cyan
            'rgba(124, 58, 237, 0.8)',   // purple
            'rgba(236, 72, 153, 0.8)',   // pink
            'rgba(59, 130, 246, 0.8)',   // blue
            'rgba(139, 92, 246, 0.8)'    // violet
        ];
        return colors[Math.floor(Math.random() * colors.length)];
    }

    update() {
        this.x += this.speedX;
        this.y += this.speedY;

        if (this.x > this.canvas.width || this.x < 0) {
            this.speedX *= -1;
        }
        if (this.y > this.canvas.height || this.y < 0) {
            this.speedY *= -1;
        }
    }

    draw(ctx) {
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();
    }
}

// Bubble class for click effects
class Bubble {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.size = 0;
        this.maxSize = Math.random() * 50 + 30;
        this.speedX = (Math.random() - 0.5) * 3;
        this.speedY = (Math.random() - 0.5) * 3;
        this.alpha = 1;
        this.colors = [
            '0, 217, 255',    // cyan
            '124, 58, 237',   // purple
            '236, 72, 153',   // pink
            '59, 130, 246',   // blue
            '139, 92, 246'    // violet
        ];
        this.color = this.colors[Math.floor(Math.random() * this.colors.length)];
        this.growing = true;
    }

    update() {
        if (this.growing) {
            this.size += 2;
            if (this.size >= this.maxSize) {
                this.growing = false;
            }
        } else {
            this.alpha -= 0.02;
        }
        
        this.x += this.speedX;
        this.y += this.speedY;
        this.speedX *= 0.98;
        this.speedY *= 0.98;
    }

    draw(ctx) {
        ctx.save();
        ctx.globalAlpha = this.alpha;
        
        // Outer glow
        const gradient = ctx.createRadialGradient(this.x, this.y, 0, this.x, this.y, this.size);
        gradient.addColorStop(0, `rgba(${this.color}, 0.8)`);
        gradient.addColorStop(0.5, `rgba(${this.color}, 0.4)`);
        gradient.addColorStop(1, `rgba(${this.color}, 0)`);
        
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();
        
        // Inner circle
        ctx.strokeStyle = `rgba(${this.color}, ${this.alpha})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size * 0.7, 0, Math.PI * 2);
        ctx.stroke();
        
        ctx.restore();
    }

    isDead() {
        return this.alpha <= 0;
    }
}

// Initialize Canvas
const canvas = document.getElementById('particles-canvas');
const ctx = canvas.getContext('2d');

function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}

resizeCanvas();
window.addEventListener('resize', resizeCanvas);

// Create Particles
const particlesArray = [];
const bubblesArray = [];
const numberOfParticles = 100;

for (let i = 0; i < numberOfParticles; i++) {
    particlesArray.push(new Particle(canvas));
}

// Mouse interaction
let mouse = {
    x: null,
    y: null,
    radius: 150
};

canvas.addEventListener('mousemove', (e) => {
    mouse.x = e.x;
    mouse.y = e.y;
});

canvas.addEventListener('mouseleave', () => {
    mouse.x = null;
    mouse.y = null;
});

// Click to create bubbles
canvas.addEventListener('click', (e) => {
    const numberOfBubbles = Math.floor(Math.random() * 5) + 3; // 3-7 bubbles
    for (let i = 0; i < numberOfBubbles; i++) {
        setTimeout(() => {
            bubblesArray.push(new Bubble(e.x, e.y));
        }, i * 50);
    }
});

// Touch support for mobile
canvas.addEventListener('touchstart', (e) => {
    e.preventDefault();
    const touch = e.touches[0];
    const rect = canvas.getBoundingClientRect();
    const x = touch.clientX - rect.left;
    const y = touch.clientY - rect.top;
    
    const numberOfBubbles = Math.floor(Math.random() * 5) + 3;
    for (let i = 0; i < numberOfBubbles; i++) {
        setTimeout(() => {
            bubblesArray.push(new Bubble(x, y));
        }, i * 50);
    }
});

// Animation Loop
function animate() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw and update bubbles
    for (let i = bubblesArray.length - 1; i >= 0; i--) {
        bubblesArray[i].update();
        bubblesArray[i].draw(ctx);
        
        if (bubblesArray[i].isDead()) {
            bubblesArray.splice(i, 1);
        }
    }

    // Draw connections and particles
    for (let i = 0; i < particlesArray.length; i++) {
        particlesArray[i].update();
        particlesArray[i].draw(ctx);

        // Connect particles
        for (let j = i + 1; j < particlesArray.length; j++) {
            const dx = particlesArray[i].x - particlesArray[j].x;
            const dy = particlesArray[i].y - particlesArray[j].y;
            const distance = Math.sqrt(dx * dx + dy * dy);

            if (distance < 100) {
                ctx.strokeStyle = `rgba(0, 217, 255, ${1 - distance / 100})`;
                ctx.lineWidth = 0.5;
                ctx.beginPath();
                ctx.moveTo(particlesArray[i].x, particlesArray[i].y);
                ctx.lineTo(particlesArray[j].x, particlesArray[j].y);
                ctx.stroke();
            }
        }

        // Mouse interaction
        if (mouse.x != null && mouse.y != null) {
            const dx = particlesArray[i].x - mouse.x;
            const dy = particlesArray[i].y - mouse.y;
            const distance = Math.sqrt(dx * dx + dy * dy);

            if (distance < mouse.radius) {
                ctx.strokeStyle = `rgba(236, 72, 153, ${1 - distance / mouse.radius})`;
                ctx.lineWidth = 2;
                ctx.beginPath();
                ctx.moveTo(particlesArray[i].x, particlesArray[i].y);
                ctx.lineTo(mouse.x, mouse.y);
                ctx.stroke();

                // Push particles away from mouse
                const forceX = dx / distance;
                const forceY = dy / distance;
                const force = (mouse.radius - distance) / mouse.radius;
                particlesArray[i].x += forceX * force * 2;
                particlesArray[i].y += forceY * force * 2;
            }
        }
    }

    requestAnimationFrame(animate);
}

animate();

// Contact Form Submission
const contactForm = document.getElementById('contactForm');
if (contactForm) {
    contactForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const formData = new FormData(e.target);
        const submitBtn = e.target.querySelector('button[type="submit"]');
        const messageDiv = document.getElementById('formMessage');
        
        // Disable submit button
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<span>Sending...</span>';
        
        try {
            const response = await fetch('/send-message', {
                method: 'POST',
                body: formData
            });
            
            const data = await response.json();
            
            if (data.success) {
                messageDiv.className = 'form-message success';
                messageDiv.textContent = data.message;
                e.target.reset();
            } else {
                messageDiv.className = 'form-message error';
                messageDiv.textContent = data.message;
            }
        } catch (error) {
            console.error('Form submission error:', error);
            messageDiv.className = 'form-message error';
            messageDiv.textContent = 'An error occurred. Please try again or email me directly at kirtimuneshwar177@gmail.com';
        }
        
        // Re-enable submit button
        submitBtn.disabled = false;
        submitBtn.innerHTML = '<span>Send Message</span><svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="22" y1="2" x2="11" y2="13"></line><polygon points="22 2 15 22 11 13 2 9 22 2"></polygon></svg>';
        
        // Hide message after 7 seconds
        setTimeout(() => {
            messageDiv.className = 'form-message';
        }, 7000);
    });
}

// Smooth scrolling for navigation links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
    });
});

// Add active class to navigation on scroll
window.addEventListener('scroll', () => {
    const sections = document.querySelectorAll('section');
    const navLinks = document.querySelectorAll('.nav-menu a');
    
    let current = '';
    
    sections.forEach(section => {
        const sectionTop = section.offsetTop;
        const sectionHeight = section.clientHeight;
        if (pageYOffset >= sectionTop - 200) {
            current = section.getAttribute('id');
        }
    });
    
    navLinks.forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('href') === `#${current}`) {
            link.classList.add('active');
        }
    });
});

// Intersection Observer for fade-in animations
const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -100px 0px'
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.style.opacity = '1';
            entry.target.style.transform = 'translateY(0)';
        }
    });
}, observerOptions);

// Observe elements for animation
document.querySelectorAll('.project-card, .skill-category, .timeline-item').forEach(el => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(30px)';
    el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
    observer.observe(el);
});