(() => {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- 星空粒子背景 ---------- */
  const canvas = document.getElementById('starfield');
  if (canvas && !reduceMotion) {
    const ctx = canvas.getContext('2d');
    let width = 0, height = 0, dpr = 1;
    let stars = [];
    const pointer = { x: 0.5, y: 0.5, tx: 0.5, ty: 0.5 };

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = width + 'px';
      canvas.style.height = height + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.min(160, Math.floor((width * height) / 12000));
      stars = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        z: Math.random() * 0.8 + 0.2,
        r: Math.random() * 1.6 + 0.3,
        hue: Math.random() > 0.5 ? 190 : 265,
        phase: Math.random() * Math.PI * 2,
        speed: Math.random() * 0.02 + 0.006,
      }));
    }

    function draw(time) {
      ctx.clearRect(0, 0, width, height);

      pointer.x += (pointer.tx - pointer.x) * 0.05;
      pointer.y += (pointer.ty - pointer.y) * 0.05;
      const offsetX = (pointer.x - 0.5) * 36;
      const offsetY = (pointer.y - 0.5) * 36;

      for (const s of stars) {
        const twinkle = 0.55 + 0.45 * Math.sin(time * s.speed + s.phase);
        const px = s.x + offsetX * s.z;
        const py = s.y + offsetY * s.z;
        ctx.beginPath();
        ctx.arc(px, py, s.r * s.z, 0, Math.PI * 2);
        ctx.fillStyle = `hsla(${s.hue}, 95%, 72%, ${0.25 + twinkle * 0.6})`;
        ctx.shadowBlur = 8;
        ctx.shadowColor = `hsla(${s.hue}, 95%, 70%, 0.8)`;
        ctx.fill();
      }
      ctx.shadowBlur = 0;

      // 近距离星点连线
      const linkDist = 110;
      for (let i = 0; i < stars.length; i++) {
        for (let j = i + 1; j < stars.length; j++) {
          const a = stars[i], b = stars[j];
          const dx = a.x - b.x, dy = a.y - b.y;
          const dist = Math.hypot(dx, dy);
          if (dist < linkDist) {
            ctx.strokeStyle = `rgba(120, 200, 255, ${(1 - dist / linkDist) * 0.12})`;
            ctx.lineWidth = 0.6;
            ctx.beginPath();
            ctx.moveTo(a.x + offsetX * a.z, a.y + offsetY * a.z);
            ctx.lineTo(b.x + offsetX * b.z, b.y + offsetY * b.z);
            ctx.stroke();
          }
        }
      }
      requestAnimationFrame(draw);
    }

    window.addEventListener('resize', resize);
    window.addEventListener('pointermove', (e) => {
      pointer.tx = e.clientX / window.innerWidth;
      pointer.ty = e.clientY / window.innerHeight;
    });

    resize();
    requestAnimationFrame(draw);
  }

  /* ---------- 打字机副标题 ---------- */
  const typedEl = document.getElementById('typed');
  if (typedEl) {
    const text = typedEl.dataset.text || typedEl.textContent;
    if (reduceMotion) {
      typedEl.textContent = text;
    } else {
      typedEl.textContent = '';
      let i = 0;
      const cursor = document.createElement('span');
      cursor.className = 'cursor';
      typedEl.after(cursor);
      const tick = () => {
        if (i <= text.length) {
          typedEl.textContent = text.slice(0, i);
          i++;
          setTimeout(tick, i < 8 ? 120 : 65);
        } else {
          cursor.classList.add('blink');
        }
      };
      tick();
    }
  }

  /* ---------- 滚动进场 ---------- */
  const revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !reduceMotion) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.18 });
    revealEls.forEach((el, idx) => {
      el.style.setProperty('--delay', `${idx * 110}ms`);
      io.observe(el);
    });
  } else {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  }

  /* ---------- 卡片 3D 倾斜 ---------- */
  if (!reduceMotion) {
    document.querySelectorAll('.card').forEach((card) => {
      card.addEventListener('pointermove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top) / rect.height - 0.5;
        card.style.transform =
          `perspective(900px) rotateX(${(-y * 10).toFixed(2)}deg) rotateY(${(x * 12).toFixed(2)}deg) translateY(-6px)`;
        card.style.setProperty('--mx', `${(x + 0.5) * 100}%`);
        card.style.setProperty('--my', `${(y + 0.5) * 100}%`);
      });
      card.addEventListener('pointerleave', () => {
        card.style.transform = '';
      });
    });
  }
})();
