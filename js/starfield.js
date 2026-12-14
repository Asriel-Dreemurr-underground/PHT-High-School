// Nền sao vũ trụ tối ưu hiệu năng — giới hạn hạt trên màn hình nhỏ & tôn trọng prefers-reduced-motion
(function () {
  const canvas = document.getElementById("starfield");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

  let stars = [];
  let width = 0;
  let height = 0;
  let rafId = null;

  function getStarColors() {
    const styles = getComputedStyle(document.documentElement);
    return {
      primary: styles.getPropertyValue("--star-color").trim() || "#ffffff",
      tint: styles.getPropertyValue("--star-tint").trim() || "#a5b4fc"
    };
  }

  function createStars() {
    const isSmall = window.innerWidth < 768;
    const count = isSmall ? 45 : 105;
    stars = [];
    for (let i = 0; i < count; i++) {
      stars.push({
        x: Math.random() * width,
        y: Math.random() * height,
        r: Math.random() * 1.6 + 0.5,
        alpha: Math.random() * 0.65 + 0.25,
        delta: (Math.random() * 0.012 + 0.004) * (Math.random() > 0.5 ? 1 : -1),
        tinted: i % 4 === 0
      });
    }
  }

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    createStars();
    drawFrame(false);
  }

  function drawFrame(animate) {
    ctx.clearRect(0, 0, width, height);
    const colors = getStarColors();
    for (let i = 0; i < stars.length; i++) {
      const s = stars[i];
      if (animate) {
        s.alpha += s.delta;
        if (s.alpha >= 0.92 || s.alpha <= 0.18) {
          s.delta = -s.delta;
        }
      }
      ctx.globalAlpha = Math.max(0.15, Math.min(0.95, s.alpha));
      ctx.fillStyle = s.tinted ? colors.tint : colors.primary;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  function loop() {
    if (motionQuery.matches) {
      drawFrame(false);
      return;
    }
    drawFrame(true);
    rafId = requestAnimationFrame(loop);
  }

  function restart() {
    if (rafId) cancelAnimationFrame(rafId);
    if (motionQuery.matches) {
      drawFrame(false);
    } else {
      loop();
    }
  }

  window.addEventListener("resize", resize);
  window.addEventListener("pht:themechange", () => drawFrame(false));
  if (motionQuery.addEventListener) {
    motionQuery.addEventListener("change", restart);
  }

  resize();
  restart();
})();
