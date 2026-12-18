const CONTACT = {
  email: "orders@schoolsupplyindia.com",
  phone: "+91 9412 99 55 88",
  whatsapp: "919412995588",
  quoteApi: "https://script.google.com/macros/s/AKfycbxZ8-gc6eFolN4Jr3ihsTWquiZJtyYwI52ZzEwt1a9dHAbEUw7I4OC-3HYz6oSB296xYw/exec"
};

const PRODUCTS = ["Books & workbooks", "Diaries & notebooks", "Uniforms", "Ties & belts", "Prizes & trophies", "Something else"];
const STATES = ["Andaman and Nicobar Islands","Andhra Pradesh","Arunachal Pradesh","Assam","Bihar","Chandigarh","Chhattisgarh","Dadra and Nagar Haveli and Daman and Diu","Delhi","Goa","Gujarat","Haryana","Himachal Pradesh","Jammu and Kashmir","Jharkhand","Karnataka","Kerala","Ladakh","Lakshadweep","Madhya Pradesh","Maharashtra","Manipur","Meghalaya","Mizoram","Nagaland","Odisha","Puducherry","Punjab","Rajasthan","Sikkim","Tamil Nadu","Telangana","Tripura","Uttar Pradesh","Uttarakhand","West Bengal"];
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

["cEmail", "fEmail", "tbEmail"].forEach(id => {
  const el = document.getElementById(id);
  if (!el) return;
  el.innerHTML = `<a class="contact-link" href="mailto:${esc(CONTACT.email)}">${esc(CONTACT.email)}</a>`;
});

["cPhone", "fPhoneF", "tbPhone"].forEach(id => {
  const el = document.getElementById(id);
  if (!el) return;
  const tel = CONTACT.phone.replace(/[^+\d]/g, "");
  el.innerHTML = `<a class="contact-link" href="tel:${esc(tel)}">${esc(CONTACT.phone)}</a>`;
});

const wa = document.getElementById("waBtn");
if (wa && CONTACT.whatsapp) {
  const pageTopic = document.body.dataset.waTopic || "school supplies";
  wa.href = "https://wa.me/" + CONTACT.whatsapp + "?text=" + encodeURIComponent("Hello School Supply India, I would like a quote for " + pageTopic + " for my school.");
  wa.style.display = "inline-flex";
}

// Protect sample video/images
document.querySelectorAll(".protected").forEach(el => {
  el.addEventListener("contextmenu", e => e.preventDefault());
  el.addEventListener("dragstart", e => e.preventDefault());
  el.addEventListener("selectstart", e => e.preventDefault());
});
document.addEventListener("keydown", e => {
  if ((e.ctrlKey || e.metaKey) && ["s", "S"].includes(e.key) && document.activeElement?.closest?.(".protected")) e.preventDefault();
});

const workVideo = document.getElementById("workVideo");
const videoShield = document.getElementById("videoShield");
const videoToggle = document.getElementById("videoToggle");
const videoFill = document.getElementById("videoFill");
function syncVideoBtn() {
  if (videoToggle && workVideo) videoToggle.textContent = workVideo.paused ? "Play" : "Pause";
}
function toggleSampleVideo(e) {
  e.stopPropagation();
  if (!workVideo) return;
  if (workVideo.paused) workVideo.play().catch(() => {});
  else workVideo.pause();
  syncVideoBtn();
}
if (workVideo) {
  workVideo.addEventListener("play", syncVideoBtn);
  workVideo.addEventListener("pause", syncVideoBtn);
  workVideo.addEventListener("timeupdate", () => {
    if (videoFill && workVideo.duration) videoFill.style.width = ((workVideo.currentTime / workVideo.duration) * 100).toFixed(1) + "%";
  });
  workVideo.play?.().catch(() => {});
}
videoToggle?.addEventListener("click", toggleSampleVideo);
videoShield?.addEventListener("click", toggleSampleVideo);
videoShield?.addEventListener("keydown", e => { if (e.key === " " || e.key === "Enter") { e.preventDefault(); toggleSampleVideo(e); } });

// Quote form initialization
const stateSel = document.getElementById("fState");
if (stateSel) {
  stateSel.innerHTML = '<option value="">Select state or UT</option>' + STATES.map(s => `<option>${s}</option>`).join("");
}

const catsBox = document.getElementById("fCats");
if (catsBox) {
  const preselected = new Set((document.body.dataset.defaultProducts || "").split("|").map(s => s.trim()).filter(Boolean));
  catsBox.innerHTML = PRODUCTS.map((p, i) =>
    `<label class="chip"><input type="checkbox" id="cat${i}" value="${esc(p)}"${preselected.has(p) ? " checked" : ""}><span>${esc(p)}</span></label>`).join("");
}

document.querySelectorAll("[data-pick]").forEach(a => a.addEventListener("click", () => {
  const box = [...document.querySelectorAll("#fCats input")].find(i => i.value === a.dataset.pick);
  if (box) box.checked = true;
}));

const form = document.getElementById("quoteForm");
const result = document.getElementById("result");
const submitBtn = document.getElementById("submitBtn");
const resultTitle = document.getElementById("resultTitle");
const resultMsg = document.getElementById("resultMsg");
const resWaBtn = document.getElementById("resWaBtn");
const resMailBtn = document.getElementById("resMailBtn");

if (form && result) {
  form.addEventListener("submit", async e => {
    e.preventDefault();
    const missing = [];
    ["fSchool", "fPerson", "fCity", "fState", "fPhone"].forEach(id => {
      const el = document.getElementById(id);
      const bad = !el.value.trim();
      el.setAttribute("aria-invalid", bad ? "true" : "false");
      if (bad) missing.push(el.labels[0].textContent.toLowerCase());
    });
    const cats = [...form.querySelectorAll(".chip input:checked")].map(i => i.value);
    const err = document.getElementById("formErr");
    if (missing.length) { err.textContent = "Please fill in: " + missing.join(", ") + "."; return; }
    if (!cats.length) { err.textContent = "Pick at least one product you need."; return; }
    err.textContent = "";
    const v = id => document.getElementById(id).value.trim();
    const text = [
      "Quote request for School Supply India", "",
      "School: " + v("fSchool"),
      "Contact: " + v("fPerson") + ", " + v("fPhone"),
      "Location: " + v("fCity") + ", " + v("fState"),
      "Board: " + v("fBoard") + (v("fStrength") ? " · About " + v("fStrength") + " students" : ""),
      "Needed: " + v("fNeed"),
      "Products: " + cats.join(", "),
      v("fNotes") ? "\nDetails: " + v("fNotes") : ""
    ].join("\n").trim();

    document.getElementById("resultText").textContent = text;
    if (CONTACT.whatsapp && resWaBtn) {
      resWaBtn.href = "https://wa.me/" + CONTACT.whatsapp + "?text=" + encodeURIComponent(text);
      resWaBtn.style.display = "inline-flex";
    }
    if (CONTACT.email && resMailBtn) {
      const subj = "Quote request: " + v("fSchool") + " (" + v("fCity") + ")";
      resMailBtn.href = "mailto:" + CONTACT.email + "?subject=" + encodeURIComponent(subj) + "&body=" + encodeURIComponent(text);
      resMailBtn.style.display = "inline-flex";
    }

    let emailed = false;
    if (CONTACT.quoteApi && submitBtn) {
      const origHTML = submitBtn.innerHTML;
      submitBtn.disabled = true;
      submitBtn.textContent = "Sending request...";
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 10000);
      try {
        const resp = await fetch(CONTACT.quoteApi, {
          method: "POST",
          redirect: "follow",
          body: JSON.stringify({
            school: v("fSchool"),
            person: v("fPerson"),
            phone: v("fPhone"),
            city: v("fCity"),
            state: v("fState"),
            board: v("fBoard"),
            strength: v("fStrength") || "Not specified",
            need: v("fNeed"),
            products: cats.join(", "),
            notes: v("fNotes") || "—"
          }),
          signal: ctrl.signal
        });
        const data = await resp.json().catch(() => ({}));
        emailed = resp.ok && data.success === true;
      } catch {}
      clearTimeout(timer);
      submitBtn.disabled = false;
      submitBtn.innerHTML = origHTML;
    }

    if (emailed) {
      resultTitle.textContent = "Quote request sent";
      resultMsg.textContent = "Your request has been emailed to " + CONTACT.email + ". For an even faster reply, you can also send it on WhatsApp below.";
    } else {
      resultTitle.textContent = "Your request is ready to send";
      resultMsg.textContent = "Click WhatsApp or Email below to send it directly to us, or copy the summary. We reply within one working day.";
    }
    window.gtag?.("event", "generate_lead", {
      method: emailed ? "apps_script" : "fallback",
      products: cats.join(", ")
    });

    form.style.display = "none";
    result.classList.add("show");
    result.scrollIntoView({ behavior: "smooth", block: "start" });
  });

  document.getElementById("copyBtn")?.addEventListener("click", async e => {
    const btn = e.currentTarget;
    try { await navigator.clipboard.writeText(document.getElementById("resultText").textContent); btn.textContent = "Copied"; }
    catch { btn.textContent = "Select the text above and copy it"; }
    setTimeout(() => btn.textContent = "Copy request", 2500);
  });

  document.getElementById("editBtn")?.addEventListener("click", () => {
    result.classList.remove("show");
    form.style.display = "";
  });
}

document.addEventListener("click", e => {
  const a = e.target.closest?.('a[href^="https://wa.me/"], a[href^="mailto:"], a[href^="tel:"]');
  if (!a) return;
  const h = a.getAttribute("href") || "";
  const method = h.startsWith("https://wa.me/") ? "whatsapp" : h.startsWith("mailto:") ? "email" : "phone";
  window.gtag?.("event", "contact_click", { method });
});
