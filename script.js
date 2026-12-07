// Groluv Farm concept redesign · MKTG 130 · Hsuan-Ling Liang
// Every form here is a demo: nothing is sent anywhere.
(() => {
  "use strict";

  /* ---------- Bloom illustrations (SVG) ---------- */
  const NS = "http://www.w3.org/2000/svg";
  function bloom(el) {
    const style = getComputedStyle(el);
    const c1 = style.getPropertyValue("--c1").trim() || "#C9708A";
    const c2 = style.getPropertyValue("--c2").trim() || "#F3C7D3";
    const mini = el.dataset.bloom === "mini";
    const svg = document.createElementNS(NS, "svg");
    svg.setAttribute("viewBox", "-50 -50 100 100");
    svg.setAttribute("aria-hidden", "true");
    const rings = mini ? [[8, 40, c1], [8, 24, c2]] : [[16, 46, c1], [12, 34, c2], [10, 22, c1]];
    rings.forEach(([n, len, color], r) => {
      for (let i = 0; i < n; i++) {
        const p = document.createElementNS(NS, "ellipse");
        p.setAttribute("cx", 0);
        p.setAttribute("cy", -len / 2);
        p.setAttribute("rx", len * (mini ? 0.24 : 0.2));
        p.setAttribute("ry", len / 2);
        p.setAttribute("fill", color);
        p.setAttribute("opacity", r % 2 ? 0.95 : 0.85);
        p.setAttribute("transform", `rotate(${(360 / n) * i + r * 11})`);
        svg.appendChild(p);
      }
    });
    const center = document.createElementNS(NS, "circle");
    center.setAttribute("r", mini ? 7 : 8);
    center.setAttribute("fill", "#E8A33D");
    svg.appendChild(center);
    el.appendChild(svg);
  }
  document.querySelectorAll("[data-bloom]").forEach(bloom);

  /* ---------- Swap in real photos when images/*.jpg exist ---------- */
  document.querySelectorAll(".photo[data-photo]").forEach((el) => {
    const img = new Image();
    img.onload = () => {
      el.style.backgroundImage = `url("${el.dataset.photo}")`;
      el.classList.add("has-photo");
    };
    img.src = el.dataset.photo;
  });

  /* ---------- Mobile nav ---------- */
  const toggle = document.querySelector(".nav-toggle");
  const nav = document.getElementById("site-nav");
  if (toggle && nav) {
  toggle.addEventListener("click", () => {
    const open = toggle.getAttribute("aria-expanded") === "true";
    toggle.setAttribute("aria-expanded", String(!open));
    nav.classList.toggle("open", !open);
  });
  nav.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => {
    toggle.setAttribute("aria-expanded", "false");
    nav.classList.remove("open");
  }));
  }

  /* ---------- Valentine's countdown (orders close Feb 11, 2027, end of day PT) ---------- */
  if (document.getElementById("countdown")) {
  const close = new Date("2027-02-11T23:59:00-08:00").getTime();
  const out = {
    d: document.querySelector('[data-cd="d"]'),
    h: document.querySelector('[data-cd="h"]'),
    m: document.querySelector('[data-cd="m"]'),
  };
  function tick() {
    const left = close - Date.now();
    if (left <= 0) {
      document.getElementById("cd-label").textContent = "Valentine’s orders are closed";
      out.d.textContent = out.h.textContent = out.m.textContent = "0";
      return;
    }
    out.d.textContent = Math.floor(left / 864e5);
    out.h.textContent = String(Math.floor((left % 864e5) / 36e5)).padStart(2, "0");
    out.m.textContent = String(Math.floor((left % 36e5) / 6e4)).padStart(2, "0");
  }
  tick();
  setInterval(tick, 30000);
  }

  /* ---------- Build your bunch: live price ---------- */
  const form = document.getElementById("order-form");
  if (form) {
  const stems = document.getElementById("stems");
  const date = document.getElementById("date");
  const pickup = document.getElementById("pickup");
  const totalEl = document.getElementById("total");
  const perEl = document.getElementById("per-stem");
  const msg = document.getElementById("order-msg");

  // Real price list: card $3 / cash $2.75; 6+ stems card $2.75 / cash $2.50
  const price = (n, pay) => (n >= 6 ? (pay === "cash" ? 2.5 : 2.75) : (pay === "cash" ? 2.75 : 3));
  const money = (v) => "$" + v.toFixed(2);

  function clampStems() {
    let n = parseInt(stems.value, 10);
    if (Number.isNaN(n)) n = 1;
    n = Math.min(60, Math.max(1, n));
    stems.value = n;
    return n;
  }
  function update() {
    const n = clampStems();
    const pay = form.pay.value;
    const each = price(n, pay);
    totalEl.textContent = money(n * each);
    perEl.textContent = `${n} stem${n > 1 ? "s" : ""} × ${money(each)} (${pay})`;
  }
  form.querySelectorAll("[data-step]").forEach((b) =>
    b.addEventListener("click", () => {
      stems.value = clampStems() + Number(b.dataset.step);
      update();
    })
  );
  stems.addEventListener("input", update);
  stems.addEventListener("change", update);
  form.querySelectorAll('input[name="pay"]').forEach((r) => r.addEventListener("change", update));
  update();

  // 48-hour rule: earliest pickup date is two days from today
  const iso = (d) => new Date(d.getTime() - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
  const earliest = new Date(Date.now() + 48 * 36e5);
  date.min = iso(earliest);

  const dayOk = { sat: [6], sun: [0], farm: [3, 4, 5] };
  const dayName = { sat: "a Saturday", sun: "a Sunday", farm: "a Wednesday, Thursday or Friday" };

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    msg.className = "form-msg";
    if (!date.value) {
      msg.textContent = "Pick a pickup date first.";
      msg.classList.add("err");
      date.focus();
      return;
    }
    const chosen = new Date(date.value + "T12:00:00");
    if (date.value < date.min) {
      msg.textContent = "Please choose a date at least 48 hours from now.";
      msg.classList.add("err");
      return;
    }
    if (!dayOk[pickup.value].includes(chosen.getDay())) {
      msg.textContent = `That pickup runs on ${dayName[pickup.value]}. Try another date.`;
      msg.classList.add("err");
      return;
    }
    if (pickup.value === "farm" && (chosen.getMonth() < 2 || chosen.getMonth() > 10)) {
      msg.textContent = "Farm pickup runs March to November. Try a market pickup instead.";
      msg.classList.add("err");
      return;
    }
    msg.innerHTML = `Concept demo: no order was placed. Real pre-orders are on <a href="https://www.groluvfarm.com/" target="_blank" rel="noopener">groluvfarm.com</a>.`;
    msg.classList.add("ok");
  });
  }

  /* ---------- Email sign-up forms (demo) ---------- */
  document.querySelectorAll("form[data-signup]").forEach((f) => {
    f.addEventListener("submit", (e) => {
      e.preventDefault();
      const email = f.querySelector('input[type="email"]');
      const note = f.querySelector(".form-msg");
      note.className = "form-msg";
      if (!email.value || !email.checkValidity()) {
        note.textContent = "Please enter a valid email.";
        note.classList.add("err");
        email.focus();
        return;
      }
      note.textContent = "Thanks! (Concept demo: no email was saved.)";
      note.classList.add("ok");
      f.reset();
      remember("groluv-joined");
    });
  });

  /* ---------- Sign-up pop-up: once per visit, after 20s or halfway down ---------- */
  const popup = document.getElementById("popup");
  const store = (() => { try { return window.sessionStorage; } catch { return null; } })();
  const seen = (k) => { try { return store && store.getItem(k) === "1"; } catch { return false; } };
  function remember(k) { try { store && store.setItem(k, "1"); } catch { /* storage blocked */ } }
  let lastFocus = null;
  if (popup) {

  function openPopup() {
    if (seen("groluv-popup") || seen("groluv-joined")) return;
    remember("groluv-popup");
    lastFocus = document.activeElement;
    popup.hidden = false;
    popup.querySelector("input").focus();
  }
  function closePopup() {
    popup.hidden = true;
    if (lastFocus) lastFocus.focus();
  }
  popup.querySelector(".popup-close").addEventListener("click", closePopup);
  popup.addEventListener("click", (e) => { if (e.target === popup) closePopup(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !popup.hidden) closePopup(); });

  const timer = setTimeout(openPopup, 20000);
  function onScroll() {
    const half = (document.documentElement.scrollHeight - innerHeight) / 2;
    if (scrollY > half) {
      clearTimeout(timer);
      openPopup();
      removeEventListener("scroll", onScroll);
    }
  }
  addEventListener("scroll", onScroll, { passive: true });
  }

  /* ---------- Map tabs ---------- */
  const map = document.getElementById("map");
  if (map) document.querySelectorAll(".tabs [role=tab]").forEach((tab, i, all) => {
    tab.addEventListener("click", () => {
      all.forEach((t) => t.setAttribute("aria-selected", String(t === tab)));
      map.src = "https://maps.google.com/maps?q=" + encodeURIComponent(tab.dataset.map) + "&z=15&output=embed";
    });
  });
})();
