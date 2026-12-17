/* ============================================================
   SHAHVAR | 27th Expression of Craftsmanship (/booking/)
   Live Google Sheet Sync + Unlimited Sequential Bookings
   ============================================================ */

const BASE_URL = "https://shahvar.vercel.app";

const CONFIG = {
  // Paste your deployed Google Apps Script Web App URL here:
  // Example: "https://script.google.com/macros/s/AKfycb.../exec"
  GOOGLE_SCRIPT_URL: "https://script.google.com/macros/s/AKfycbwGYj4rMCIPBypu6mmcWlspc1yX5ndrE_ENlLR7p7DPsw-NgmA9amLRYPYAVSh4pyWZpw/exec",

  // Studio WhatsApp number (with country code, no + or spaces)
  WHATSAPP_NUMBER: "919769722636",

  // Official SHAHVAR Instagram URL
  INSTAGRAM_URL: "https://www.instagram.com/shahvar.in",

  // Worldwide Video Consultation Fee (displayed clearly in the booking form)
  VIDEO_CONSULT_FEE: "₹1,500",

  // Privilege tier limit (bookings continue unlimited beyond 100)
  TOTAL_PATRON_SLOTS: 100,
  INITIAL_CLAIMED_SLOTS: 68
};

/* ============================================================
   LOCAL GOOGLE REVIEWS (Maximum 10 Reviews)
   Replace names, ratings, dates, and text with your real reviews.
   Leave avatar as "" to display the first-letter initial badge,
   or use a full URL like BASE_URL + "/booking/assets/reviews/client-1.jpg".
   ============================================================ */
const LOCAL_REVIEWS = [
  {
    name: "Rohan Deshmukh",
    avatar: "",
    rating: 5,
    date: "2 weeks ago",
    text: "Got my wedding sherwani tailored at SHAHVAR in Santacruz West. The fit on the shoulders and the handwork on the collar were spot on from the very first trial."
  },
  {
    name: "Kabir Malhotra",
    avatar: "",
    rating: 5,
    date: "3 weeks ago",
    text: "Warm studio experience and honest fabric guidance. They helped me pick a muted ivory silk bandhgala that looked refined both in daylight and evening lighting."
  },
  {
    name: "Siddharth Nair",
    avatar: "",
    rating: 5,
    date: "1 month ago",
    text: "Ordered three coordinated outfits for my brother's reception. Delivery was right on schedule and the finishing inside the lining shows real attention to detail."
  },
  {
    name: "Aditya Kulkarni",
    avatar: "",
    rating: 5,
    date: "1 month ago",
    text: "Booked a video consultation from London for my engagement kurta set. Measurements were guided step by step and the final piece needed zero alterations."
  },
  {
    name: "Vikramaditya Shah",
    avatar: "",
    rating: 5,
    date: "2 months ago",
    text: "If you prefer understated luxury over loud embroidery, this is the place in Mumbai. Every swatch felt rich and thoughtfully curated."
  },
  {
    name: "Pranav Joshi",
    avatar: "",
    rating: 4,
    date: "2 months ago",
    text: "Great bespoke tailoring and very patient stylists. Recommend booking an appointment in advance on weekends so you get unhurried time with the fabric books."
  },
  {
    name: "Neeraj Kapoor",
    avatar: "",
    rating: 5,
    date: "3 months ago",
    text: "My deep burgundy Jodhpuri became the most complimented outfit of the entire wedding week. Comfortable to wear for hours without feeling stiff."
  },
  {
    name: "Arjun Verma",
    avatar: "",
    rating: 5,
    date: "3 months ago",
    text: "Clean cuts, quality buttons, and genuine handloom textures. Easily one of the finest men's ethnic studios in Santacruz."
  },
  {
    name: "Devansh Parekh",
    avatar: "",
    rating: 5,
    date: "4 months ago",
    text: "We styled the groom and both fathers here. Everyone got a distinct look that still felt cohesive in family photos."
  },
  {
    name: "Harshvardhan Rao",
    avatar: "",
    rating: 5,
    date: "5 months ago",
    text: "From selecting raw silk shades to the final steam press, the team treated the garment with real pride. Will definitely return for the new collection."
  }
];

/* ============================================================
   GALLERY ITEMS (4 Square Images using Base URL + exact path)
   ============================================================ */
const GALLERY_ITEMS = [
  {
    src: `${BASE_URL}/images/sherwani-collection.jpg`,
    alt: "SHAHVAR Designer Sherwani Collection in Santacruz West Mumbai",
    caption: "Designer Sherwani Collection"
  },
  {
    src: `${BASE_URL}/images/bandhgala-collection.jpg`,
    alt: "SHAHVAR Bespoke Bandhgala Collection",
    caption: "Bespoke Bandhgala Collection"
  },
  {
    src: `${BASE_URL}/images/jodhpuri-collection.jpg`,
    alt: "SHAHVAR Royal Jodhpuri Suits Collection",
    caption: "Royal Jodhpuri Collection"
  },
  {
    src: `${BASE_URL}/images/kurta-collection.jpg`,
    alt: "SHAHVAR Festive Handloom Kurta Pajama Collection",
    caption: "Handloom Kurta Collection"
  }
];

// App State (supports unlimited bookings: 68, 69, ..., 100, 101, 102, ...)
let claimedSlots = CONFIG.INITIAL_CLAIMED_SLOTS;
let lastBooking = null;
let toastTimer = null;
let isGalleryPaused = false;

const AVATAR_BG_COLORS = [
  "#5B1C26",
  "#2F4858",
  "#6B4E3D",
  "#3D5A45",
  "#7A542E",
  "#4A374C"
];

function isLiveEndpointConfigured() {
  return Boolean(
    CONFIG.GOOGLE_SCRIPT_URL &&
    CONFIG.GOOGLE_SCRIPT_URL.startsWith("https://script.google.com/")
  );
}

function formatPatronId(num) {
  const padded = num < 1000 ? String(num).padStart(3, "0") : String(num);
  return `SHV-27-${padded}`;
}

function trackAnalyticsEvent(eventName, params) {
  try {
    if (typeof window.gtag === "function") {
      window.gtag("event", eventName, params || {});
    }
    if (Array.isArray(window.dataLayer)) {
      window.dataLayer.push({ event: eventName, ...(params || {}) });
    }
  } catch (err) {
    // Analytics fail-safe
  }
}

function loadSavedCount() {
  try {
    const stored = localStorage.getItem("shahvar_27_claimed");
    if (stored) {
      const parsed = parseInt(stored, 10);
      if (!Number.isNaN(parsed) && parsed >= CONFIG.INITIAL_CLAIMED_SLOTS) {
        claimedSlots = parsed;
      }
    }
  } catch (err) {
    // Fallback to default state
  }
}

function saveCount(val) {
  try {
    localStorage.setItem("shahvar_27_claimed", String(val));
  } catch (err) {
    // Ignore storage errors
  }
}

/**
 * Fetches the live global booking count from Google Sheets (via Code.gs doGet)
 * so every visitor sees the real-time count across all customers.
 */
async function syncLiveCountFromServer() {
  if (!isLiveEndpointConfigured()) return;
  try {
    const res = await fetch(`${CONFIG.GOOGLE_SCRIPT_URL}?t=${Date.now()}`, {
      method: "GET"
    });
    if (!res.ok) return;
    const data = await res.json();
    if (data && data.status === "ok" && typeof data.totalBooked === "number") {
      claimedSlots = Math.max(CONFIG.INITIAL_CLAIMED_SLOTS, data.totalBooked);
      saveCount(claimedSlots);
      updateSlotCounters();
    }
  } catch (err) {
    // Keep cached/default count gracefully if offline
  }
}

function updateSlotCounters() {
  const remaining = Math.max(0, CONFIG.TOTAL_PATRON_SLOTS - claimedSlots);
  const pct = Math.min(100, Math.round((claimedSlots / CONFIG.TOTAL_PATRON_SLOTS) * 100));
  const privilegeOpen = claimedSlots < CONFIG.TOTAL_PATRON_SLOTS;

  const topBanner = document.getElementById("top-slots-banner");
  if (topBanner) {
    topBanner.textContent = privilegeOpen
      ? `${claimedSlots} of ${CONFIG.TOTAL_PATRON_SLOTS} Patron Privileges Claimed • ${remaining} Left`
      : `${claimedSlots} Bookings Confirmed • Standard Bespoke Consultations Open`;
  }

  const pairs = [
    ["intake-claimed-count", String(claimedSlots)],
    ["intake-remaining-count", String(remaining)],
    ["intake-percent-label", privilegeOpen ? `${pct}% Claimed` : "100% Privilege Filled • Booking Open"],
    ["form-claimed-count", String(claimedSlots)],
    ["form-remaining-count", String(remaining)]
  ];

  pairs.forEach(([id, value]) => {
    const el = document.getElementById(id);
    if (el) el.textContent = value;
  });

  ["intake-progress-bar", "form-progress-bar"].forEach((id) => {
    const bar = document.getElementById(id);
    if (bar) bar.style.width = `${pct}%`;
  });

  const submitBtnText = document.getElementById("submit-btn-text");
  if (submitBtnText && !document.getElementById("submit-btn")?.disabled) {
    submitBtnText.textContent = privilegeOpen
      ? "Reserve Slot & Lock 10% Privilege"
      : "Reserve Bespoke Consultation Slot";
  }
}

function renderReviews() {
  const track = document.getElementById("reviews-track");
  const dotsWrap = document.getElementById("reviews-dots");
  if (!track) return;

  const reviews = LOCAL_REVIEWS.slice(0, 10);
  const avg = reviews.length
    ? (reviews.reduce((sum, r) => sum + (Number(r.rating) || 5), 0) / reviews.length).toFixed(1)
    : "5.0";

  const avgEl = document.getElementById("reviews-avg-score");
  const countEl = document.getElementById("reviews-total-count");
  if (avgEl) avgEl.textContent = avg;
  if (countEl) countEl.textContent = `(${reviews.length} Reviews)`;

  track.innerHTML = reviews
    .map((review, idx) => {
      const safeRating = Math.max(1, Math.min(5, Number(review.rating) || 5));
      const filledStars = "★".repeat(safeRating);
      const emptyStars = "☆".repeat(5 - safeRating);
      const initial = (review.name || "P").trim().charAt(0).toUpperCase();
      const bgColor = AVATAR_BG_COLORS[idx % AVATAR_BG_COLORS.length];

      const avatarHtml = review.avatar
        ? `<img src="${review.avatar}" alt="${review.name}" class="w-11 h-11 rounded-full object-cover border border-espresso/15 shrink-0" />`
        : `<div class="w-11 h-11 rounded-full flex items-center justify-center text-ivory font-semibold text-sm shrink-0" style="background-color: ${bgColor};">${initial}</div>`;

      return `
        <article class="snap-start shrink-0 w-[85vw] sm:w-[340px] lg:w-[365px] rounded-2xl bg-white border border-espresso/10 p-6 shadow-sm flex flex-col justify-between gap-4">
          <div class="space-y-3.5">
            <div class="flex items-center justify-between gap-3">
              <div class="flex items-center gap-3 min-w-0">
                ${avatarHtml}
                <div class="min-w-0">
                  <h3 class="text-sm font-semibold text-espresso truncate">${review.name}</h3>
                  <p class="text-[11px] text-espresso/50">${review.date || "Verified Patron"}</p>
                </div>
              </div>
              <svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                <path fill="#4285F4" d="M23.745 12.27c0-.79-.07-1.54-.19-2.27h-11.3v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"/>
                <path fill="#34A853" d="M12.255 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96h-3.98v3.09C3.515 21.3 7.565 24 12.255 24z"/>
                <path fill="#FBBC05" d="M5.525 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62h-3.98a11.86 11.86 0 0 0 0 10.76l3.98-3.09z"/>
                <path fill="#EA4335" d="M12.255 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C18.205 1.19 15.495 0 12.255 0c-4.69 0-8.74 2.7-10.71 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"/>
              </svg>
            </div>

            <div class="flex items-center gap-1 text-amber-500 text-sm tracking-tight" aria-label="${safeRating} out of 5 stars">
              <span>${filledStars}</span><span class="text-espresso/20">${emptyStars}</span>
            </div>

            <p class="text-sm text-espresso/80 leading-relaxed">${review.text}</p>
          </div>

          <div class="pt-3 border-t border-espresso/10 text-[11px] text-espresso/50 flex items-center justify-between">
            <span>Posted on Google</span>
            <span class="text-burgundy font-medium">Verified</span>
          </div>
        </article>
      `;
    })
    .join("");

  if (dotsWrap) {
    const dotCount = Math.min(5, reviews.length);
    dotsWrap.innerHTML = Array.from({ length: dotCount })
      .map(
        (_, i) =>
          `<button type="button" data-review-dot="${i}" aria-label="Jump to review group ${i + 1}" class="review-dot h-2 rounded-full transition-all ${
            i === 0 ? "w-6 bg-burgundy" : "w-2 bg-espresso/25 hover:bg-espresso/50"
          }"></button>`
      )
      .join("");

    dotsWrap.querySelectorAll(".review-dot").forEach((dot) => {
      dot.addEventListener("click", () => {
        const groupIdx = parseInt(dot.dataset.reviewDot, 10) || 0;
        const maxScroll = Math.max(0, track.scrollWidth - track.clientWidth);
        const targetLeft = dotCount > 1 ? (maxScroll / (dotCount - 1)) * groupIdx : 0;
        track.scrollTo({ left: targetLeft, behavior: "smooth" });
      });
    });
  }

  track.addEventListener("scroll", () => {
    if (!dotsWrap) return;
    const dots = dotsWrap.querySelectorAll(".review-dot");
    if (!dots.length) return;
    const maxScroll = Math.max(1, track.scrollWidth - track.clientWidth);
    const ratio = track.scrollLeft / maxScroll;
    const activeIdx = Math.min(dots.length - 1, Math.round(ratio * (dots.length - 1)));
    dots.forEach((d, idx) => {
      d.className = `review-dot h-2 rounded-full transition-all ${
        idx === activeIdx ? "w-6 bg-burgundy" : "w-2 bg-espresso/25 hover:bg-espresso/50"
      }`;
    });
  });
}

function renderGallery() {
  const track = document.getElementById("gallery-marquee-track");
  if (!track) return;

  const doubled = [...GALLERY_ITEMS, ...GALLERY_ITEMS];
  track.innerHTML = doubled
    .map(
      (item) => `
      <figure class="shrink-0 w-[260px] sm:w-[295px] lg:w-[310px] rounded-2xl overflow-hidden bg-white border border-espresso/10 shadow-md group">
        <div class="aspect-square overflow-hidden bg-espresso/5">
          <img src="${item.src}" alt="${item.alt}" class="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
        </div>
        <figcaption class="px-4 py-3 text-xs font-medium text-espresso/85 flex items-center justify-between">
          <span class="truncate">${item.caption}</span>
          <span class="text-[10px] uppercase tracking-[0.14em] text-burgundy shrink-0 ml-2">SHAHVAR</span>
        </figcaption>
      </figure>
    `
    )
    .join("");
}

function updateFeeNotice() {
  const selected = document.querySelector('input[name="consultationType"]:checked');
  const box = document.getElementById("fee-notice-box");
  const textEl = document.getElementById("fee-notice-text");
  if (!selected || !box || !textEl) return;

  if (selected.dataset.feeType === "paid") {
    box.className =
      "rounded-xl bg-amber-50 border border-gold/60 px-4 py-3 text-xs text-espresso flex items-start gap-2.5";
    textEl.textContent = `A consultation fee of ${CONFIG.VIDEO_CONSULT_FEE} applies for worldwide video consultations. No online payment is needed right now. Once you submit this form, our team will contact you to confirm your slot and share payment details.`;
  } else if (selected.value.includes("Early Preview")) {
    box.className =
      "rounded-xl bg-ivory border border-espresso/12 px-4 py-3 text-xs text-espresso/80 flex items-start gap-2.5";
    textEl.textContent =
      "Early Preview registration carries zero fee and registers your priority consultation slot.";
  } else {
    box.className =
      "rounded-xl bg-ivory border border-espresso/12 px-4 py-3 text-xs text-espresso/80 flex items-start gap-2.5";
    textEl.textContent =
      "Santacruz West Atelier Visits are complimentary with no consultation fee.";
  }
}

function showToast(message) {
  const toast = document.getElementById("toast");
  const msgEl = document.getElementById("toast-message");
  if (!toast || !msgEl) return;

  msgEl.textContent = message;
  toast.classList.remove("hidden");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.classList.add("hidden");
  }, 3600);
}

function copyText(text) {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(
      () => showToast(`Copied ${text} to clipboard.`),
      () => fallbackCopy(text)
    );
  } else {
    fallbackCopy(text);
  }
}

function fallbackCopy(text) {
  const textarea = document.createElement("textarea");
  textarea.value = text;
  textarea.style.position = "fixed";
  textarea.style.opacity = "0";
  document.body.appendChild(textarea);
  textarea.select();
  try {
    document.execCommand("copy");
    showToast(`Copied ${text} to clipboard.`);
  } catch (err) {
    showToast("Could not copy automatically.");
  }
  document.body.removeChild(textarea);
}

function buildWhatsAppUrl(booking) {
  const heading = booking.hasPrivilege === false
    ? "I would like to confirm my SHAHVAR 27th Expression bespoke booking."
    : "I would like to confirm my 27th Expression of Craftsmanship booking (+10% Bespoke Privilege).";

  const lines = [
    "Hello SHAHVAR Atelier,",
    heading,
    "",
    booking.patronId ? `Patron Pass: ${booking.patronId}` : null,
    booking.name ? `Name: ${booking.name}` : null,
    booking.phone ? `Phone: ${booking.phone}` : null,
    booking.consultationType ? `Experience: ${booking.consultationType}` : null,
    booking.consultationFee ? `Consultation Fee: ${booking.consultationFee}` : null,
    booking.interest ? `Interest: ${booking.interest}` : null,
    booking.preferredDate ? `Preferred Date: ${booking.preferredDate}` : null,
    booking.notes ? `Notes: ${booking.notes}` : null
  ].filter(Boolean);

  return `https://wa.me/${CONFIG.WHATSAPP_NUMBER}?text=${encodeURIComponent(lines.join("\n"))}`;
}

function openConfirmationModal(booking) {
  const modal = document.getElementById("confirmation-modal");
  if (!modal) return;

  document.getElementById("modal-patron-id").textContent = booking.patronId;
  document.getElementById("modal-patron-name").textContent = booking.name;
  document.getElementById("modal-patron-type").textContent = booking.consultationType;
  document.getElementById("modal-patron-fee").textContent = booking.consultationFee;

  const titleEl = document.getElementById("modal-title");
  if (titleEl) {
    titleEl.textContent = booking.hasPrivilege
      ? "Patron Privilege Reserved"
      : "Bespoke Booking Confirmed";
  }

  const privilegeCell = modal.querySelector(".text-burgundy.font-semibold");
  if (privilegeCell) {
    privilegeCell.textContent = booking.hasPrivilege
      ? "+10% Bespoke Offer"
      : "Standard Bespoke Booking";
  }

  const statusNote = document.getElementById("modal-status-note");
  if (statusNote) {
    const privilegeSentence = booking.hasPrivilege
      ? "Your 10% bespoke privilege is reserved."
      : "Your consultation slot is confirmed.";
    statusNote.textContent = booking.isPaidConsult
      ? `Thank you. Your booking request is registered and ${privilegeSentence} Our team will contact you shortly regarding the ${CONFIG.VIDEO_CONSULT_FEE} worldwide video consultation fee and scheduling.`
      : `Thank you. Your booking request is registered and ${privilegeSentence} Our studio team will contact you shortly to confirm your appointment.`;
  }

  modal.classList.remove("hidden");
}

async function handleBookingSubmit(event) {
  event.preventDefault();

  const nameInput = document.getElementById("patron-name");
  const phoneInput = document.getElementById("patron-phone");
  const emailInput = document.getElementById("patron-email");
  const igInput = document.getElementById("patron-instagram");
  const interestInput = document.getElementById("patron-interest");
  const dateInput = document.getElementById("patron-date");
  const notesInput = document.getElementById("patron-notes");
  const consultChecked = document.querySelector('input[name="consultationType"]:checked');

  const nameError = document.getElementById("error-name");
  const phoneError = document.getElementById("error-phone");

  const name = nameInput.value.trim();
  const phone = phoneInput.value.trim();
  const digitsOnly = phone.replace(/\D/g, "");

  let hasError = false;
  if (name.length < 2) {
    nameError.classList.remove("hidden");
    hasError = true;
  } else {
    nameError.classList.add("hidden");
  }

  if (digitsOnly.length < 10) {
    phoneError.classList.remove("hidden");
    hasError = true;
  } else {
    phoneError.classList.add("hidden");
  }

  if (hasError) {
    showToast("Please complete the required fields.");
    return;
  }

  const submitBtn = document.getElementById("submit-btn");
  const submitBtnText = document.getElementById("submit-btn-text");
  submitBtn.disabled = true;
  submitBtnText.textContent = "Reserving Your Slot...";

  // Fallback local sequential number (unlimited: 69, 70, ..., 100, 101, 102, ...)
  let assignedNumber = claimedSlots + 1;
  let assignedPatronId = formatPatronId(assignedNumber);
  let hasPrivilege = assignedNumber <= CONFIG.TOTAL_PATRON_SLOTS;

  const isPaidConsult = consultChecked?.dataset.feeType === "paid";
  const consultationFee = isPaidConsult ? CONFIG.VIDEO_CONSULT_FEE : "No Fee";

  const bookingPayload = {
    patronId: assignedPatronId,
    timestamp: new Date().toISOString(),
    name,
    phone,
    email: emailInput.value.trim(),
    instagram: igInput.value.trim(),
    consultationType: consultChecked ? consultChecked.value : "Atelier Visit (Santacruz West)",
    consultationFee,
    interest: interestInput.value,
    preferredDate: dateInput.value,
    notes: notesInput.value.trim()
  };

  if (isLiveEndpointConfigured()) {
    const formData = new FormData();
    Object.entries(bookingPayload).forEach(([k, v]) => formData.append(k, v));

    try {
      // Send directly and read the server-assigned unique Patron ID from Apps Script
      const res = await fetch(CONFIG.GOOGLE_SCRIPT_URL, {
        method: "POST",
        body: formData
      });
      if (res.ok) {
        const result = await res.json();
        if (result && result.status === "success" && result.patronId) {
          assignedPatronId = result.patronId;
          assignedNumber = result.totalBooked || assignedNumber;
          hasPrivilege = typeof result.hasPrivilege === "boolean"
            ? result.hasPrivilege
            : assignedNumber <= CONFIG.TOTAL_PATRON_SLOTS;
        }
      }
    } catch (err) {
      // Fallback to no-cors POST so the booking is still recorded if a browser restricts redirect reads
      try {
        await fetch(CONFIG.GOOGLE_SCRIPT_URL, {
          method: "POST",
          mode: "no-cors",
          body: formData
        });
      } catch (fallbackErr) {
        showToast("Connection issue while sending. You can also confirm via WhatsApp.");
      }
    }
  } else {
    await new Promise((resolve) => setTimeout(resolve, 400));
  }

  bookingPayload.patronId = assignedPatronId;

  trackAnalyticsEvent("booking_submitted", {
    experience_type: bookingPayload.consultationType,
    bespoke_interest: bookingPayload.interest,
    consultation_fee: bookingPayload.consultationFee,
    patron_pass: assignedPatronId,
    privilege_tier: hasPrivilege ? "first_100_privilege" : "standard_booking"
  });

  claimedSlots = assignedNumber;
  saveCount(claimedSlots);
  updateSlotCounters();
  lastBooking = { ...bookingPayload, isPaidConsult, hasPrivilege };

  submitBtn.disabled = false;
  updateSlotCounters();

  document.getElementById("booking-form").reset();
  updateFeeNotice();
  openConfirmationModal(lastBooking);
}

function initApp() {
  if (window.lucide) {
    window.lucide.createIcons();
  }

  const feeBadge = document.getElementById("card-video-fee-badge");
  const sidebarFee = document.getElementById("sidebar-video-fee");
  if (feeBadge) feeBadge.textContent = `Fee: ${CONFIG.VIDEO_CONSULT_FEE}`;
  if (sidebarFee) sidebarFee.textContent = CONFIG.VIDEO_CONSULT_FEE;

  ["studio-instagram-link", "footer-instagram-link", "floating-instagram-btn"].forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.setAttribute("href", CONFIG.INSTAGRAM_URL);
  });

  loadSavedCount();
  updateSlotCounters();
  syncLiveCountFromServer();
  renderReviews();
  renderGallery();
  updateFeeNotice();

  const dateInput = document.getElementById("patron-date");
  if (dateInput) {
    dateInput.setAttribute("min", new Date().toISOString().split("T")[0]);
  }

  const mobileBtn = document.getElementById("mobile-menu-btn");
  const mobileMenu = document.getElementById("mobile-menu");
  if (mobileBtn && mobileMenu) {
    mobileBtn.addEventListener("click", () => mobileMenu.classList.toggle("hidden"));
    document.querySelectorAll(".mobile-nav-link").forEach((link) => {
      link.addEventListener("click", () => mobileMenu.classList.add("hidden"));
    });
  }

  const revTrack = document.getElementById("reviews-track");
  const revPrev = document.getElementById("review-prev-btn");
  const revNext = document.getElementById("review-next-btn");
  if (revTrack && revPrev && revNext) {
    revPrev.addEventListener("click", () => revTrack.scrollBy({ left: -360, behavior: "smooth" }));
    revNext.addEventListener("click", () => revTrack.scrollBy({ left: 360, behavior: "smooth" }));
  }

  const galToggleBtn = document.getElementById("gallery-toggle-btn");
  const galTrack = document.getElementById("gallery-marquee-track");
  const galLabel = document.getElementById("gallery-toggle-label");
  if (galToggleBtn && galTrack && galLabel) {
    galToggleBtn.addEventListener("click", () => {
      isGalleryPaused = !isGalleryPaused;
      galTrack.classList.toggle("is-paused", isGalleryPaused);
      galLabel.textContent = isGalleryPaused ? "Resume Scroll" : "Pause Scroll";
    });
  }

  const studioIgBtn = document.getElementById("studio-instagram-btn");
  if (studioIgBtn) {
    studioIgBtn.addEventListener("click", () => {
      trackAnalyticsEvent("instagram_click", { location: "studio_card" });
      window.open(CONFIG.INSTAGRAM_URL, "_blank", "noopener,noreferrer");
    });
  }

  document.querySelectorAll('input[name="consultationType"]').forEach((radio) => {
    radio.addEventListener("change", updateFeeNotice);
  });

  const form = document.getElementById("booking-form");
  if (form) {
    form.addEventListener("submit", handleBookingSubmit);
  }

  const floatingWaBtn = document.getElementById("floating-whatsapp-btn");
  if (floatingWaBtn) {
    floatingWaBtn.addEventListener("click", () => {
      trackAnalyticsEvent("whatsapp_click", { location: "floating_button" });
      window.open(
        buildWhatsAppUrl({
          patronId: "",
          name: "",
          phone: "",
          consultationType: "General 27th Expression Inquiry"
        }),
        "_blank",
        "noopener,noreferrer"
      );
    });
  }

  const closeModalBtn = document.getElementById("close-modal-btn");
  const confirmModal = document.getElementById("confirmation-modal");
  if (closeModalBtn && confirmModal) {
    closeModalBtn.addEventListener("click", () => confirmModal.classList.add("hidden"));
    confirmModal.addEventListener("click", (e) => {
      if (e.target === confirmModal) confirmModal.classList.add("hidden");
    });
  }

  const modalWaBtn = document.getElementById("modal-whatsapp-btn");
  if (modalWaBtn) {
    modalWaBtn.addEventListener("click", () => {
      if (lastBooking) {
        trackAnalyticsEvent("whatsapp_confirm_click", { patron_pass: lastBooking.patronId });
        window.open(buildWhatsAppUrl(lastBooking), "_blank", "noopener,noreferrer");
      }
    });
  }

  const modalCopyBtn = document.getElementById("modal-copy-btn");
  if (modalCopyBtn) {
    modalCopyBtn.addEventListener("click", () => {
      if (lastBooking) copyText(lastBooking.patronId);
    });
  }
}

document.addEventListener("DOMContentLoaded", initApp);
