/* ---------------------------------------------------
  Main Script: playful interactions
  - Particle background
  - Typewriter intro
  - Radial charts init
  - Project modal
  - Playground (emoji rain, drawing, bouncing balls)
  - Back-to-top, playful cursor
  - Minor GSAP scroll animations
--------------------------------------------------- */

document.addEventListener('DOMContentLoaded', () => {
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  initParticles();
  initTypewriter();
  initRadials();
  initProjectModal();
  initEmojiRain();
  initDrawing();
  initBouncing();
  initBackToTop();
  initCursor();
  initGSAP();

  // Smooth nav color change on scroll
  const nav = document.getElementById('topNav');
  const hero = document.getElementById('hero');
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if(entry.isIntersecting) {
        // Hero visible → navbar transparent, no blur
        nav.style.background = 'transparent';
        nav.style.backdropFilter = 'none';
        nav.style.webkitBackdropFilter = 'none';
        nav.style.border = 'none';
        nav.style.boxShadow = 'none';
      } else {
        // Hero not visible → glassmorphism navbar
        nav.style.backdropFilter = 'blur(10px)';
        nav.style.webkitBackdropFilter = 'blur(10px)';
      }
    });
  }, { rootMargin: "-80px 0px 0px 0px", threshold: 0 });
  observer.observe(hero);
});

/* ----------------------- Particles ----------------------- */
function initParticles(){
  const canvas = document.getElementById('bg-canvas');
  const ctx = canvas.getContext('2d');
  let W, H, particles, mouse = { x: null, y: null };

  function resize(){
    W = canvas.width = canvas.offsetWidth;
    H = canvas.height = canvas.offsetHeight;
    particles = Array.from({ length: Math.min(120, Math.floor(W*H/13000)) }, () => ({
      x: Math.random()*W,
      y: Math.random()*H,
      vx: (Math.random()-.5)*0.6,
      vy: (Math.random()-.5)*0.6,
      r: Math.random()*2 + 1
    }));
  }
  resize();
  window.addEventListener('resize', resize);
  window.addEventListener('mousemove', e => { mouse.x = e.clientX; mouse.y = e.clientY; });

  function draw(){
    ctx.clearRect(0,0,W,H);
    // dots
    ctx.fillStyle = 'rgba(15,23,42,.8)';
    for(const p of particles){
      p.x += p.vx; p.y += p.vy;
      if(p.x<0||p.x>W) p.vx*=-1;
      if(p.y<0||p.y>H) p.vy*=-1;
      // mouse repulsion
      if(mouse.x!==null){
        const dx = p.x - mouse.x, dy = p.y - mouse.y, d2 = dx*dx + dy*dy;
        if(d2 < 14000){
          p.vx += dx/50000; p.vy += dy/50000;
        }
      }
      ctx.beginPath();
      ctx.arc(p.x,p.y,p.r,0,Math.PI*2);
      ctx.fill();
    }
    // lines
    for(let i=0;i<particles.length;i++){
      for(let j=i+1;j<particles.length;j++){
        const a = particles[i], b = particles[j];
        const dx = a.x-b.x, dy = a.y-b.y, d2 = dx*dx+dy*dy;
        if(d2 < 9000){
          ctx.strokeStyle = 'rgba(59,130,246,'+(1-d2/9000)+')';
          ctx.lineWidth = .6;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
      }
    }
    requestAnimationFrame(draw);
  }
  draw();
}

/* ----------------------- Typewriter ----------------------- */
function initTypewriter(){
  const el = document.getElementById('typewriter');
  const lines = [
    "I build proactive monitoring with limited resources.",
    "I automate repetitive work with clean scripts.",
    "I make dashboards do tricks (OCR, alerts, emoji rain)."
  ];
  let li = 0, ci = 0, reverse=false;

  function tick(){
    const current = lines[li];
    if(!reverse){
      el.textContent = current.slice(0, ++ci);
      if(ci === current.length){ reverse = true; setTimeout(tick, 1200); return; }
    }else{
      el.textContent = current.slice(0, --ci);
      if(ci === 0){ reverse = false; li = (li+1) % lines.length; }
    }
    setTimeout(tick, reverse ? 30 : 45);
  }
  tick();
}

/* ----------------------- Radials ----------------------- */
function initRadials(){
  document.querySelectorAll('.radial').forEach(r => {
    const p = +r.dataset.percent || 0;
    requestAnimationFrame(() => r.style.setProperty('--p', p + '%'));
  });
}

/* ----------------------- Project Modal ----------------------- */
function initProjectModal(){
  const modal = document.getElementById('projectModal');
  const title = document.getElementById('projectTitle');
  const img = document.getElementById('projectImg');
  const desc = document.getElementById('projectDesc');
  const tags = document.getElementById('projectTags');
  modal.addEventListener('show.bs.modal', e => {
    const card = e.relatedTarget.closest('.project-card');
    title.textContent = card.dataset.title || '';
    img.src = card.dataset.img || '';
    desc.textContent = card.dataset.desc || '';
    tags.innerHTML = '';
    (card.dataset.tags || '').split(',').map(s => s.trim()).filter(Boolean).forEach(t => {
      const span = document.createElement('span');
      span.className = 'badge rounded-pill text-bg-light';
      span.textContent = t;
      tags.appendChild(span);
    });
    // Optionally use dataset for links if provided
  });
}

/* ----------------------- Emoji Rain ----------------------- */
function initEmojiRain(){
  const btn = document.getElementById('emojiRainBtn');
  const clearBtn = document.getElementById('clearEmojiBtn');
  const emojis = ['✨','🚀','🤖','🔥','💡','🌈','🎯','🧩','🦄','🎉'];
  let intervalId = null;

  function spawn(){
    const e = document.createElement('div');
    e.className = 'emoji';
    e.textContent = emojis[Math.floor(Math.random()*emojis.length)];
    e.style.left = Math.random()*100 + 'vw';
    e.style.transform = 'translateY(0) rotate(0)';
    document.body.appendChild(e);
    setTimeout(() => e.remove(), 4500);
  }

  btn.addEventListener('click', () => {
    if(intervalId){ clearInterval(intervalId); intervalId = null; btn.classList.remove('btn-primary'); return; }
    btn.classList.add('btn-primary');
    intervalId = setInterval(spawn, 180);
  });
  clearBtn.addEventListener('click', () => {
    document.querySelectorAll('.emoji').forEach(e => e.remove());
    if(intervalId){ clearInterval(intervalId); intervalId = null; btn.classList.remove('btn-primary'); }
  });
}

/* ----------------------- Drawing ----------------------- */
function initDrawing(){
  const canvas = document.getElementById('drawCanvas');
  const ctx = canvas.getContext('2d');
  let drawing = false, last = null;
  const color = document.getElementById('drawColor');
  const size = document.getElementById('drawSize');
  const clearBtn = document.getElementById('clearCanvas');
  const dl = document.getElementById('downloadCanvas');

  function pos(e){
    const rect = canvas.getBoundingClientRect();
    const x = (e.touches? e.touches[0].clientX : e.clientX) - rect.left;
    const y = (e.touches? e.touches[0].clientY : e.clientY) - rect.top;
    return { x: x * (canvas.width/rect.width), y: y * (canvas.height/rect.height) };
  }

  function draw(p){
    if(!last){ last = p; return; }
    ctx.strokeStyle = color.value;
    ctx.lineWidth = size.value;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(last.x, last.y);
    ctx.lineTo(p.x, p.y);
    ctx.stroke();
    last = p;
  }

  ['mousedown','touchstart'].forEach(ev => canvas.addEventListener(ev, (e)=>{ drawing=true; last=null; draw(pos(e)); }));
  ['mousemove','touchmove'].forEach(ev => canvas.addEventListener(ev, (e)=>{ if(drawing) draw(pos(e)); }));
  ['mouseup','mouseleave','touchend','touchcancel'].forEach(ev => canvas.addEventListener(ev, ()=>{ drawing=false; last=null; }));

  clearBtn.addEventListener('click', ()=> ctx.clearRect(0,0,canvas.width,canvas.height));
  dl.addEventListener('click', (e)=>{ dl.href = canvas.toDataURL('image/png'); });
}

/* ----------------------- Bouncing Balls ----------------------- */
function initBouncing(){
  const canvas = document.getElementById('bounceCanvas');
  const ctx = canvas.getContext('2d');
  let balls = [];
  function rnd(min,max){ return Math.random()*(max-min)+min; }
  function addBall(){ balls.push({ x:rnd(40,canvas.width-40), y:rnd(40,canvas.height-40),
                                   vx:rnd(-3,3), vy:rnd(-3,3), r:rnd(8,18) }); }
  for(let i=0;i<6;i++) addBall();

  function update(){
    ctx.clearRect(0,0,canvas.width,canvas.height);
    for(const b of balls){
      b.x += b.vx; b.y += b.vy;
      if(b.x-b.r<0||b.x+b.r>canvas.width) b.vx *= -1;
      if(b.y-b.r<0||b.y+b.r>canvas.height) b.vy *= -1;
      ctx.beginPath(); ctx.arc(b.x,b.y,b.r,0,Math.PI*2); ctx.fillStyle = '#3b82f6'; ctx.fill();
    }
    requestAnimationFrame(update);
  }
  update();

  document.getElementById('addBall').addEventListener('click', addBall);
  document.getElementById('resetBalls').addEventListener('click', ()=>{ balls = []; for(let i=0;i<6;i++) addBall(); });
}

/* ----------------------- Back to top ----------------------- */
function initBackToTop(){
  const btn = document.getElementById('backToTop');
  window.addEventListener('scroll', () => {
    if(window.scrollY > 600) btn.classList.add('show'); else btn.classList.remove('show');
  });
  btn.addEventListener('click', () => window.scrollTo({ top:0, behavior:'smooth' }));
}

/* ----------------------- Cursor ----------------------- */
function initCursor(){
  const dot = document.getElementById('cursor-dot');
  const ring = document.getElementById('cursor-ring');
  let x=window.innerWidth/2, y=window.innerHeight/2, rx=x, ry=y;
  window.addEventListener('mousemove', e => { x = e.clientX; y = e.clientY; dot.style.transform = `translate(${x-3}px, ${y-3}px)`; });
  function follow(){
    rx += (x - rx) * 0.15; ry += (y - ry) * 0.15;
    ring.style.transform = `translate(${rx-14}px, ${ry-14}px)`;
    requestAnimationFrame(follow);
  } follow();
}

/* ----------------------- GSAP Animations ----------------------- */
function initGSAP(){
  if(!window.gsap) return;
  gsap.utils.toArray('.section-title').forEach((el, i) => {
    gsap.from(el, { y: 20, opacity: 0, duration:.6, delay: i*.1, scrollTrigger: { trigger: el, start: 'top 80%' } });
  });
}

/* ----------------------- Contact form (static) ----------------------- */
const contactForm = document.getElementById('contactForm');
if(contactForm){
  contactForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('name').value.trim();
    const email = document.getElementById('email').value.trim();
    const msg = document.getElementById('message').value.trim();
    if(!name || !email || !msg){ alert('Please complete the form.'); return; }
    // For a static site, open a mailto or just show a friendly message.
    const body = encodeURIComponent(msg + '\n\n— ' + name + ' (' + email + ')');
    window.location.href = 'mailto:youremail@example.com?subject=Hello%20from%20your%20portfolio&body=' + body;
  });
}
