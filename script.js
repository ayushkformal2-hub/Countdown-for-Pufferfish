(() => {
  "use strict";
  const content = window.CAPSULE_CONTENT || {};
  const $ = (id) => document.getElementById(id);
  const IST_OFFSET_MS = 5.5 * 60 * 60 * 1000;
  // 2027-01-01 00:00:00 at UTC+05:30, represented as an absolute UTC instant.
  const TARGET_UTC_MS = Date.UTC(2026, 11, 31, 18, 30, 0);
  let celebrationStartedAutomatically = false;
  let celebrationTimer = null;
  let audioContext = null, musicNodes = [], musicOn = false, externalAudio = null;
  let animationFrame = null, particles = [];

  // A gentle mystery screen: the capsule opens only when Vanya chooses to unseal it.
  const introGate = $("introGate");
  const openCapsule = $("openCapsule");
  if (introGate && openCapsule) {
    const openGate = () => {
      introGate.classList.add("gate-opened");
      document.body.classList.remove("gate-locked");
      window.setTimeout(() => introGate.remove(), 950);
    };
    document.body.classList.add("gate-locked");
    openCapsule.addEventListener("click", openGate);
    document.addEventListener("keydown", e => { if (e.key === "Enter" && introGate.isConnected && document.activeElement === openCapsule) openGate(); });
  }

  // Tap the tiny character stickers for a small in-page message.
  const characterMessage = $("characterMessage");
  document.querySelectorAll(".character-sticker").forEach(sticker => {
    sticker.addEventListener("click", () => {
      if (!characterMessage) return;
      characterMessage.textContent = sticker.dataset.message || "A little hello from the gang!";
      characterMessage.classList.remove("message-pop");
      void characterMessage.offsetWidth;
      characterMessage.classList.add("message-pop");
      sticker.classList.add("sticker-bounce");
      window.setTimeout(() => sticker.classList.remove("sticker-bounce"), 650);
    });
  });

  // Personal copy is kept in content.js for easy editing.
  document.querySelectorAll("h1").forEach(el => el.innerHTML = `HAPPY NEW YEAR,<br><em>${escapeHTML(content.recipient || "Vanya")}!</em>`);
  document.querySelectorAll(".celebration-content h2").forEach(el => el.innerHTML = `HAPPY NEW YEAR,<br><em>${escapeHTML(content.recipient || "Vanya")}!</em>`);
  const dedication = document.querySelector(".dedication-copy");
  if (dedication && content.dedication) dedication.textContent = content.dedication;
  const signoff = document.querySelector(".dedication-signoff");
  if (signoff && content.closingWish) signoff.textContent = content.closingWish;
  const signature = document.querySelector(".signature");
  if (signature) signature.textContent = "— " + (content.creator || "Ayush");
  const secretNote = $("secretNote");
  if (secretNote && content.secretNote) secretNote.textContent = content.secretNote;
  const footerMessage = document.querySelector(".footer p");
  if (footerMessage && content.footerMessage) footerMessage.textContent = content.footerMessage;

  function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  }

  // Countdown uses a fixed UTC instant for midnight IST, so visitor timezone is irrelevant.
  function updateCountdown() {
    const remaining = Math.max(0, TARGET_UTC_MS - Date.now());
    const total = Math.floor(remaining / 1000);
    const days = Math.floor(total / 86400);
    const hours = Math.floor((total % 86400) / 3600);
    const minutes = Math.floor((total % 3600) / 60);
    const seconds = total % 60;
    $("days").textContent = String(days).padStart(2, "0");
    $("hours").textContent = String(hours).padStart(2, "0");
    $("minutes").textContent = String(minutes).padStart(2, "0");
    $("seconds").textContent = String(seconds).padStart(2, "0");
    if (remaining === 0) {
      $("countdownCaption").textContent = "A brand-new year is here";
      if (!celebrationStartedAutomatically) {
        celebrationStartedAutomatically = true;
        startCelebration();
      }
    }
  }
  updateCountdown();
  setInterval(updateCountdown, 1000);

  // Memory cards are rendered from the editable data file.
  const memoryGrid = $("memoryGrid");
  if (memoryGrid && Array.isArray(content.memories)) {
    const symbols = ["✿", "☻", "✧", "☼", "♡", "✳"];
    memoryGrid.innerHTML = content.memories.map((m, i) => `
      <article class="memory-card ${m.theme === "lilac" ? "card-lilac" : m.theme === "cream" ? "card-cream" : "card-pink"}">
        <span class="tape ${m.theme === "lilac" ? "tape-lilac" : m.theme === "cream" ? "tape-gold" : ""}"></span>
        <span class="card-number">${escapeHTML(m.label || `MEMORY ${String(i+1).padStart(2,"0")}`)}</span>
        <div class="memory-doodle">${symbols[i % symbols.length]}</div>
        <h3>${escapeHTML(m.title || "A little memory")}</h3>
        <p>${escapeHTML(m.description || "")}</p>
        <span class="card-foot">${escapeHTML(m.footer || "kept with care")}</span>
      </article>`).join("");
  }

  // Responsive photo gallery: blank src values remain clearly marked placeholders.
  const photoGrid = $("photoGrid");
  if (photoGrid && Array.isArray(content.photos)) {
    photoGrid.innerHTML = content.photos.map((photo, i) => {
      const hasPhoto = photo.src && photo.src.trim();
      return `<figure class="photo-placeholder ${i === 0 ? "photo-tall" : ""}">
        ${hasPhoto
          ? `<button class="photo-open" type="button" aria-label="Open photograph ${i+1}"><img src="${escapeHTML(photo.src)}" alt="${escapeHTML(photo.caption || "A memory")}" loading="lazy"></button>`
          : `<div class="photo-art art-${["one","two","three"][i%3]}"><span>${["✿","☁","✧","♡"][i%4]}</span></div>`}
        <figcaption><strong>${escapeHTML(photo.caption || `Photo ${i+1}`)}</strong><small>${escapeHTML(photo.date || "")}</small></figcaption>
      </figure>`;
    }).join("");
    photoGrid.querySelectorAll(".photo-open").forEach(btn => btn.addEventListener("click", () => {
      const img = btn.querySelector("img");
      openLightbox(img.src, img.alt);
    }));
  }

  // Small accessible lightbox for user-added photographs.
  function openLightbox(src, alt) {
    const overlay = document.createElement("div");
    overlay.className = "lightbox";
    overlay.setAttribute("role", "dialog");
    overlay.setAttribute("aria-modal", "true");
    overlay.setAttribute("aria-label", "Photograph viewer");
    overlay.innerHTML = `<button type="button" aria-label="Close photograph" class="lightbox-close">×</button><img src="${src}" alt="${escapeHTML(alt)}">`;
    document.body.appendChild(overlay);
    const close = () => overlay.remove();
    overlay.addEventListener("click", e => { if (e.target === overlay || e.target.closest(".lightbox-close")) close(); });
    document.addEventListener("keydown", function esc(e) { if (e.key === "Escape") { close(); document.removeEventListener("keydown", esc); } });
    overlay.querySelector("button").focus();
  }
  const lightboxStyle = document.createElement("style");
  lightboxStyle.textContent = `.photo-open{display:block;width:100%;padding:0;border:0;background:none;cursor:zoom-in}.photo-open img{display:block;width:100%;height:235px;object-fit:cover}.photo-placeholder:not(.photo-tall) .photo-open img{height:190px}.lightbox{position:fixed;inset:0;z-index:80;background:#171322ed;display:grid;place-items:center;padding:35px}.lightbox img{max-width:min(100%,1000px);max-height:85vh;object-fit:contain;box-shadow:0 20px 70px #0008}.lightbox-close{position:absolute;top:18px;right:22px;border:1px solid #ffffff66;background:#ffffff18;color:white;border-radius:50%;width:40px;height:40px;font-size:25px;cursor:pointer}`;
  document.head.appendChild(lightboxStyle);

  // Secret note interaction.
  $("secretButton").addEventListener("click", () => {
    const note = $("secretNote");
    const isHidden = note.hidden;
    note.hidden = !isHidden;
    $("secretButton").setAttribute("aria-expanded", String(isHidden));
    $("secretButton").innerHTML = isHidden ? "A little note, just for you <span>♡</span>" : "Psst… one tiny extra note <span>♡</span>";
  });

  // Optional gentle original background music: generated with Web Audio, no external track required.
  async function toggleMusic() {
    if (musicOn) {
      if (externalAudio) externalAudio.pause();
      if (audioContext) await audioContext.suspend();
      musicOn = false;
      $("musicLabel").textContent = "Sound off";
      $("musicToggle").setAttribute("aria-pressed", "false");
      return;
    }
    try {
      if (content.musicSrc) {
        if (!externalAudio) { externalAudio = new Audio(content.musicSrc); externalAudio.loop = true; externalAudio.volume = 0.22; }
        await externalAudio.play();
      } else {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) throw new Error("Audio unavailable");
        if (!audioContext) createDreamyMusic(AudioCtx);
        await audioContext.resume();
      }
      musicOn = true;
      $("musicLabel").textContent = "Sound on";
      $("musicToggle").setAttribute("aria-pressed", "true");
    } catch (err) {
      $("musicLabel").textContent = "Audio unavailable";
      setTimeout(() => $("musicLabel").textContent = "Sound off", 1800);
    }
  }
  function createDreamyMusic(AudioCtx) {
    audioContext = new AudioCtx();
    const master = audioContext.createGain();
    master.gain.value = 0.055;
    master.connect(audioContext.destination);
    const notes = [261.63, 329.63, 392.00, 493.88, 392.00, 329.63, 293.66, 349.23];
    notes.forEach((freq, i) => {
      const osc = audioContext.createOscillator(), gain = audioContext.createGain();
      osc.type = "sine"; osc.frequency.value = freq;
      gain.gain.value = 0;
      osc.connect(gain); gain.connect(master);
      const start = audioContext.currentTime + i * 1.25;
      gain.gain.setValueAtTime(0, start);
      gain.gain.linearRampToValueAtTime(0.48, start + .12);
      gain.gain.linearRampToValueAtTime(0, start + 1.1);
      osc.start(start); osc.stop(start + 1.15);
      osc.onended = () => {
        // Keep a soft looping arpeggio running only while music is enabled.
        if (musicOn) scheduleNote(freq, master);
      };
      musicNodes.push(osc);
    });
    function scheduleNote(freq, destination) {
      if (!musicOn || !audioContext || audioContext.state === "closed") return;
      const osc = audioContext.createOscillator(), gain = audioContext.createGain();
      osc.type = "sine"; osc.frequency.value = freq;
      gain.gain.setValueAtTime(0, audioContext.currentTime);
      gain.gain.linearRampToValueAtTime(.35, audioContext.currentTime + .12);
      gain.gain.linearRampToValueAtTime(0, audioContext.currentTime + 1.15);
      osc.connect(gain); gain.connect(destination); osc.start(); osc.stop(audioContext.currentTime + 1.2);
      osc.onended = () => { if (musicOn) scheduleNote(notes[(notes.indexOf(freq)+1)%notes.length], destination); };
    }
  }
  $("musicToggle").addEventListener("click", toggleMusic);

  // Cinematic year-change overlay + canvas fireworks.
  const overlay = $("celebration");
  const canvas = $("fireworksCanvas");
  const ctx = canvas.getContext("2d");
  function resizeCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(window.innerWidth * dpr);
    canvas.height = Math.floor(window.innerHeight * dpr);
    canvas.style.width = window.innerWidth + "px";
    canvas.style.height = window.innerHeight + "px";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resizeCanvas();
  window.addEventListener("resize", resizeCanvas);
  function burst(x, y, count = 55) {
    for (let i=0;i<count;i++) {
      const angle = Math.random()*Math.PI*2, speed = 1.2 + Math.random()*4.2;
      particles.push({x,y,vx:Math.cos(angle)*speed,vy:Math.sin(angle)*speed,life:55+Math.random()*35,max:90,size:1.3+Math.random()*2.5,hue:[323,276,42,190][Math.floor(Math.random()*4)]});
    }
  }
  function renderFireworks() {
    if (!overlay.classList.contains("active")) { animationFrame = null; return; }
    ctx.clearRect(0,0,window.innerWidth,window.innerHeight);
    if (Math.random() < .055) burst(70+Math.random()*(window.innerWidth-140), 55+Math.random()*(window.innerHeight*.48), 34+Math.floor(Math.random()*35));
    particles = particles.filter(p => p.life > 0);
    particles.forEach(p => {
      p.x += p.vx; p.y += p.vy; p.vy += .035; p.vx *= .992; p.life--;
      ctx.globalAlpha = Math.max(0,p.life/p.max);
      ctx.fillStyle = `hsl(${p.hue} 90% 78%)`;
      ctx.beginPath(); ctx.arc(p.x,p.y,p.size,0,Math.PI*2); ctx.fill();
    });
    ctx.globalAlpha = 1;
    animationFrame = requestAnimationFrame(renderFireworks);
  }
  function makeStars() {
    const holder = $("celebrationStars");
    holder.innerHTML = "";
    for (let i=0;i<35;i++) {
      const s = document.createElement("span");
      s.className = "celebration-star";
      s.textContent = i%3===0 ? "✦" : "·";
      s.style.left = Math.random()*100+"%";
      s.style.top = Math.random()*100+"%";
      s.style.fontSize = (8+Math.random()*18)+"px";
      s.style.animationDelay = Math.random()*2+"s";
      holder.appendChild(s);
    }
  }
  function startCelebration() {
    clearTimeout(celebrationTimer);
    overlay.classList.add("active");
    overlay.setAttribute("aria-hidden","false");
    document.body.style.overflow = "hidden";
    particles = [];
    makeStars();
    burst(window.innerWidth*.5, window.innerHeight*.38, 110);
    if (!animationFrame) renderFireworks();
    // The staged CSS sequence completes in roughly five seconds; further bursts keep the sky alive.
    celebrationTimer = setTimeout(() => burst(window.innerWidth*.5, window.innerHeight*.3, 90), 1900);
    celebrationTimer = setTimeout(() => burst(window.innerWidth*.25, window.innerHeight*.4, 55), 3200);
  }
  function closeCelebration() {
    overlay.classList.remove("active");
    overlay.setAttribute("aria-hidden","true");
    document.body.style.overflow = "";
    particles = [];
    if (animationFrame) cancelAnimationFrame(animationFrame);
    animationFrame = null;
  }
  $("previewCelebration").addEventListener("click", startCelebration);
  $("closeCelebration").addEventListener("click", closeCelebration);
  document.addEventListener("keydown", e => { if (e.key === "Escape" && overlay.classList.contains("active")) closeCelebration(); });
})();