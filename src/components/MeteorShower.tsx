import { useEffect, useRef } from "react";
import { type Mood } from "../types/mood";
import "./meteorshower.css";

interface MeteorShowerProps {
  mood: Mood | null;
}

const moodColors = {
  Calm: ["rgba(76, 175, 80, 0.8)", "rgba(49, 220, 255, 0.8)", "rgba(100, 200, 150, 0.8)"],
  Angry: ["rgba(255, 69, 58, 0.8)", "rgba(255, 100, 50, 0.8)", "rgba(200, 40, 80, 0.8)"],
  Happy: ["rgba(255, 214, 0, 0.8)", "rgba(255, 100, 200, 0.8)", "rgba(182, 211, 54, 0.8)"],
  Sad: ["rgba(100, 149, 237, 0.7)", "rgba(70, 100, 150, 0.7)", "rgba(150, 180, 220, 0.7)"],
  Numb: ["rgba(150, 150, 150, 0.6)", "rgba(180, 180, 180, 0.6)", "rgba(120, 120, 120, 0.6)"],
  Anxious: ["rgba(138, 135, 181, 0.7)", "rgba(94, 92, 119, 0.7)", "rgba(160, 150, 200, 0.7)"],
};

function MeteorShower({ mood }: MeteorShowerProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Set canvas size
    const resizeCanvas = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);

    const colors = mood ? moodColors[mood] : ["rgba(200, 200, 200, 0.5)"];

    // Different particle types based on mood
    class RainDrop {
      x: number = 0;
      y: number = 0;
      length: number = 0;
      speed: number = 0;
      color: string = "";

      constructor() {
        this.reset();
      }

      reset() {
        this.x = Math.random() * (canvas?.width || 1920);
        this.y = -20;
        this.length = Math.random() * 20 + 10;
        this.speed = Math.random() * 3 + 4;
        this.color = colors[Math.floor(Math.random() * colors.length)];
      }

      update() {
        this.y += this.speed;
        if (this.y > (canvas?.height || 1080) + 20) {
          this.reset();
        }
      }

      draw(ctx: CanvasRenderingContext2D) {
        ctx.save();
        ctx.strokeStyle = this.color;
        ctx.lineWidth = 2;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(this.x, this.y);
        ctx.lineTo(this.x, this.y + this.length);
        ctx.stroke();
        ctx.restore();
      }
    }

    class Bubble {
      x: number = 0;
      y: number = 0;
      size: number = 0;
      speed: number = 0;
      wobble: number = 0;
      wobbleSpeed: number = 0;
      color: string = "";

      constructor() {
        this.reset();
      }

      reset() {
        this.x = Math.random() * (canvas?.width || 1920);
        this.y = (canvas?.height || 1080) + 20;
        this.size = Math.random() * 30 + 10;
        this.speed = Math.random() * 1.5 + 0.5;
        this.wobble = 0;
        this.wobbleSpeed = Math.random() * 0.05 + 0.02;
        this.color = colors[Math.floor(Math.random() * colors.length)];
      }

      update() {
        this.y -= this.speed;
        this.wobble += this.wobbleSpeed;
        if (this.y < -this.size) {
          this.reset();
        }
      }

      draw(ctx: CanvasRenderingContext2D) {
        ctx.save();
        const wobbleX = Math.sin(this.wobble) * 20;
        ctx.globalAlpha = 0.3;
        ctx.fillStyle = this.color;
        ctx.shadowBlur = 15;
        ctx.shadowColor = this.color;
        ctx.beginPath();
        ctx.arc(this.x + wobbleX, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 0.6;
        ctx.strokeStyle = this.color;
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.restore();
      }
    }

    class Spark {
      x: number = 0;
      y: number = 0;
      vx: number = 0;
      vy: number = 0;
      life: number = 0;
      maxLife: number = 0;
      size: number = 0;
      color: string = "";

      constructor() {
        this.reset();
      }

      reset() {
        this.x = Math.random() * (canvas?.width || 1920);
        this.y = Math.random() * (canvas?.height || 1080);
        const angle = Math.random() * Math.PI * 2;
        const speed = Math.random() * 3 + 2;
        this.vx = Math.cos(angle) * speed;
        this.vy = Math.sin(angle) * speed;
        this.life = 0;
        this.maxLife = Math.random() * 60 + 40;
        this.size = Math.random() * 3 + 2;
        this.color = colors[Math.floor(Math.random() * colors.length)];
      }

      update() {
        this.x += this.vx;
        this.y += this.vy;
        this.life++;
        if (this.life >= this.maxLife) {
          this.reset();
        }
      }

      draw(ctx: CanvasRenderingContext2D) {
        ctx.save();
        const alpha = 1 - (this.life / this.maxLife);
        ctx.globalAlpha = alpha;
        ctx.fillStyle = this.color;
        ctx.shadowBlur = 8;
        ctx.shadowColor = this.color;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    class FloatingOrb {
      x: number = 0;
      y: number = 0;
      baseY: number = 0;
      size: number = 0;
      speedX: number = 0;
      floatOffset: number = 0;
      floatSpeed: number = 0;
      color: string = "";

      constructor() {
        this.reset();
      }

      reset() {
        this.x = Math.random() * (canvas?.width || 1920);
        this.baseY = Math.random() * (canvas?.height || 1080);
        this.y = this.baseY;
        this.size = Math.random() * 20 + 8;
        this.speedX = Math.random() * 0.5 - 0.25;
        this.floatOffset = 0;
        this.floatSpeed = Math.random() * 0.02 + 0.01;
        this.color = colors[Math.floor(Math.random() * colors.length)];
      }

      update() {
        this.x += this.speedX;
        this.floatOffset += this.floatSpeed;
        this.y = this.baseY + Math.sin(this.floatOffset) * 30;
        
        if (this.x < -this.size) this.x = (canvas?.width || 1920) + this.size;
        if (this.x > (canvas?.width || 1920) + this.size) this.x = -this.size;
      }

      draw(ctx: CanvasRenderingContext2D) {
        ctx.save();
        ctx.globalAlpha = 0.4;
        ctx.fillStyle = this.color;
        ctx.shadowBlur = 20;
        ctx.shadowColor = this.color;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    class Confetti {
      x: number = 0;
      y: number = 0;
      vx: number = 0;
      vy: number = 0;
      rotation: number = 0;
      rotationSpeed: number = 0;
      size: number = 0;
      color: string = "";

      constructor() {
        this.reset();
      }

      reset() {
        this.x = Math.random() * (canvas?.width || 1920);
        this.y = -20;
        this.vx = Math.random() * 2 - 1;
        this.vy = Math.random() * 2 + 2;
        this.rotation = Math.random() * Math.PI * 2;
        this.rotationSpeed = Math.random() * 0.2 - 0.1;
        this.size = Math.random() * 8 + 4;
        this.color = colors[Math.floor(Math.random() * colors.length)];
      }

      update() {
        this.x += this.vx;
        this.y += this.vy;
        this.rotation += this.rotationSpeed;
        this.vy += 0.1; // gravity
        
        if (this.y > (canvas?.height || 1080) + 20) {
          this.reset();
        }
      }

      draw(ctx: CanvasRenderingContext2D) {
        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.rotate(this.rotation);
        ctx.fillStyle = this.color;
        ctx.fillRect(-this.size / 2, -this.size / 2, this.size, this.size);
        ctx.restore();
      }
    }

    class JitteryParticle {
      x: number = 0;
      y: number = 0;
      baseX: number = 0;
      baseY: number = 0;
      jitterAmount: number = 0;
      size: number = 0;
      opacity: number = 0;
      color: string = "";

      constructor() {
        this.reset();
      }

      reset() {
        this.baseX = Math.random() * (canvas?.width || 1920);
        this.baseY = Math.random() * (canvas?.height || 1080);
        this.x = this.baseX;
        this.y = this.baseY;
        this.jitterAmount = Math.random() * 5 + 3;
        this.size = Math.random() * 4 + 2;
        this.opacity = Math.random() * 0.6 + 0.2;
        this.color = colors[Math.floor(Math.random() * colors.length)];
      }

      update() {
        this.x = this.baseX + (Math.random() - 0.5) * this.jitterAmount;
        this.y = this.baseY + (Math.random() - 0.5) * this.jitterAmount;
      }

      draw(ctx: CanvasRenderingContext2D) {
        ctx.save();
        ctx.globalAlpha = this.opacity;
        ctx.fillStyle = this.color;
        ctx.shadowBlur = 6;
        ctx.shadowColor = this.color;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    // Floating particles
    class Particle {
      x: number = 0;
      y: number = 0;
      size: number = 0;
      speedY: number = 0;
      speedX: number = 0;
      opacity: number = 0;
      color: string = "";

      constructor() {
        this.reset();
      }

      reset() {
        this.x = Math.random() * (canvas?.width || 1920);
        this.y = Math.random() * (canvas?.height || 1080);
        this.size = Math.random() * 2 + 0.5;
        this.speedY = Math.random() * 0.5 + 0.2;
        this.speedX = (Math.random() - 0.5) * 0.3;
        this.opacity = Math.random() * 0.5 + 0.3;
        this.color = colors[Math.floor(Math.random() * colors.length)];
      }

      update() {
        this.y -= this.speedY;
        this.x += this.speedX;

        if (this.y < -10) {
          this.y = (canvas?.height || 1080) + 10;
          this.x = Math.random() * (canvas?.width || 1920);
        }

        if (this.x < -10 || this.x > (canvas?.width || 1920) + 10) {
          this.x = Math.random() * (canvas?.width || 1920);
        }
      }

      draw(ctx: CanvasRenderingContext2D) {
        ctx.save();
        ctx.globalAlpha = this.opacity;
        ctx.fillStyle = this.color;
        ctx.shadowBlur = 4;
        ctx.shadowColor = this.color;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    // Create particles based on mood
    const particles: any[] = [];
    let particleCount = 50;

    if (mood === "Sad") {
      // Rain drops for sad mood
      particleCount = 60;
      for (let i = 0; i < particleCount; i++) {
        particles.push(new RainDrop());
      }
    } else if (mood === "Calm") {
      // Floating bubbles for calm mood
      particleCount = 25;
      for (let i = 0; i < particleCount; i++) {
        particles.push(new Bubble());
      }
    } else if (mood === "Angry") {
      // Sparks for angry mood
      particleCount = 80;
      for (let i = 0; i < particleCount; i++) {
        particles.push(new Spark());
      }
    } else if (mood === "Happy") {
      // Confetti for happy mood
      particleCount = 40;
      for (let i = 0; i < particleCount; i++) {
        particles.push(new Confetti());
      }
    } else if (mood === "Anxious") {
      // Jittery particles for anxious mood
      particleCount = 70;
      for (let i = 0; i < particleCount; i++) {
        particles.push(new JitteryParticle());
      }
    } else if (mood === "Numb") {
      // Slow floating orbs for numb mood
      particleCount = 15;
      for (let i = 0; i < particleCount; i++) {
        particles.push(new FloatingOrb());
      }
    } else {
      // Default gentle particles
      for (let i = 0; i < particleCount; i++) {
        particles.push(new Particle());
      }
    }

    // Animation loop
    let animationId: number;
    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Draw and update all particles
      particles.forEach((particle) => {
        particle.update();
        particle.draw(ctx);
      });

      animationId = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      window.removeEventListener("resize", resizeCanvas);
      cancelAnimationFrame(animationId);
    };
  }, [mood]);

  return <canvas ref={canvasRef} className="meteor-canvas" />;
}

export default MeteorShower;
