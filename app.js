(function () {
  const SUPABASE_URL = "https://bffzgtloidanlqizalty.supabase.co";
  const SUPABASE_ANON_KEY = "sb_publishable_laCBEwCIQ2cXnErxgZqVgg_OfvW48C7";
  const PAYSTACK_CHECKOUT_URL = "https://paystack.shop/pay/greenbowl-21-campus-ordering";
  const ATTENTION_ROOM_URL = "https://chat.whatsapp.com/CfRl32Lu4a364X4Lg3sMIT?s=cl&p=a&iam=2";

  const DEFAULT_MENU = [
    { id: "gb-1", name: "Campus 21 Green Bowl", category: "Bowls", price: 2500 },
    { id: "gb-2", name: "Grilled Chicken Protein Bowl", category: "Bowls", price: 3800 },
    { id: "gb-3", name: "Cucumber & Mint Cooler", category: "Drinks", price: 1200 },
    { id: "gb-5", name: "Hostel Group Pack (5 Bowls)", category: "Bundles", price: 11500 },
    { id: "gb-4", name: "Pepper & Spice Combo Pack", category: "Add-ons", price: 900 }
  ];

  let menu = DEFAULT_MENU.slice();
  let activeCategory = "All";
  const cart = new Map();

  const messagesEl = document.getElementById("messages");
  const catsEl = document.getElementById("cats");
  const menuListEl = document.getElementById("menuList");
  const cartItemsEl = document.getElementById("cartItems");
  const cartTotalEl = document.getElementById("cartTotal");
  const statusTextEl = document.getElementById("statusText");
  const modeBadgeEl = document.getElementById("modeBadge");
  const paystackBtn = document.getElementById("paystackBtn");
  const roomAfterPayBtn = document.getElementById("roomAfterPayBtn");

  function fmt(n) {
    return "\u20A6" + Number(n || 0).toLocaleString("en-NG");
  }

  function addMsg(text, sender) {
    if (!messagesEl) return;
    const div = document.createElement("div");
    div.className = "msg " + (sender || "bot");
    div.textContent = text;
    messagesEl.appendChild(div);
    messagesEl.scrollTop = messagesEl.scrollHeight;
  }

  function setCategory(cat) {
    activeCategory = cat || "All";
    renderCategories();
    renderMenu();
    if (statusTextEl) statusTextEl.textContent = "Showing category: " + activeCategory;
  }

  function renderCategories() {
    if (!catsEl) return;
    const cats = ["All", "Bowls", "Drinks", "Bundles", "Add-ons"];
    menu.forEach(function (m) {
      const c = m && m.category ? String(m.category) : "Meals";
      if (cats.indexOf(c) === -1) cats.push(c);
    });
    catsEl.innerHTML = "";
    cats.forEach(function (cat) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "cat-btn" + (cat === activeCategory ? " active" : "");
      btn.textContent = cat;
      btn.addEventListener("click", function () { setCategory(cat); });
      catsEl.appendChild(btn);
    });
  }

  function addItemToCart(item) {
    if (!item) return;
    const key = String(item.id || item.name);
    const existing = cart.get(key) || { id: key, name: item.name, price: Number(item.price || 0), qty: 0 };
    existing.qty += 1;
    cart.set(key, existing);
    renderCart();
    if (statusTextEl) statusTextEl.textContent = "Added 1x " + item.name + " (" + fmt(item.price) + ").";
    addMsg("Added 1x " + item.name + " (" + fmt(item.price) + ").", "bot");
  }

  function changeQty(key, delta) {
    const existing = cart.get(String(key));
    if (!existing) return;
    existing.qty += delta;
    if (existing.qty <= 0) cart.delete(String(key));
    else cart.set(String(key), existing);
    renderCart();
  }

  function renderMenu() {
    if (!menuListEl) return;
    const filtered = activeCategory === "All"
      ? menu
      : menu.filter(function (m) { return (m.category || "Meals") === activeCategory; });
    menuListEl.innerHTML = "";
    filtered.forEach(function (item) {
      const row = document.createElement("div");
      row.className = "menu-item";
      row.innerHTML = "<div><strong>" + item.name + "</strong><span>" + (item.category || "Meals") + " &bull; " + fmt(item.price) + "</span></div>";
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "add-btn";
      btn.textContent = "+ Add";
      btn.addEventListener("click", function () { addItemToCart(item); });
      row.appendChild(btn);
      menuListEl.appendChild(row);
    });
  }

  function renderCart() {
    if (!cartItemsEl || !cartTotalEl) return;
    if (!cart.size) {
      cartItemsEl.innerHTML = '<span class="muted">No items added yet.</span>';
      cartTotalEl.textContent = "\u20A60";
      return;
    }
    let total = 0;
    cartItemsEl.innerHTML = "";
    cart.forEach(function (item, key) {
      total += item.price * item.qty;
      const div = document.createElement("div");
      div.className = "cart-row";

      const label = document.createElement("span");
      label.textContent = item.qty + "x " + item.name;

      const right = document.createElement("span");
      const priceEl = document.createElement("strong");
      priceEl.textContent = fmt(item.price * item.qty);

      const decBtn = document.createElement("button");
      decBtn.type = "button";
      decBtn.className = "qty-btn";
      decBtn.textContent = "-";
      decBtn.addEventListener("click", function () { changeQty(key, -1); });

      const incBtn = document.createElement("button");
      incBtn.type = "button";
      incBtn.className = "qty-btn";
      incBtn.textContent = "+";
      incBtn.addEventListener("click", function () { changeQty(key, 1); });

      right.appendChild(priceEl);
      right.appendChild(decBtn);
      right.appendChild(incBtn);
      div.appendChild(label);
      div.appendChild(right);
      cartItemsEl.appendChild(div);
    });
    cartTotalEl.textContent = fmt(total);
  }

  function replyToText(text) {
    const q = String(text || "").toLowerCase();
    if (q.indexOf("grill") !== -1 || q.indexOf("soon") !== -1 || q.indexOf("ilesa") !== -1) {
      addMsg("GreenBowl Grill & Bites is coming soon to town! Tap Join Launch Waitlist & Room above.", "bot");
    } else if (q.indexOf("menu") !== -1 || q.indexOf("price") !== -1 || q.indexOf("bowl") !== -1 || q.indexOf("food") !== -1) {
      addMsg("Menu:\n" + menu.map(function (m) { return "\u2022 " + m.name + " \u2014 " + fmt(m.price); }).join("\n"), "bot");
    } else {
      addMsg("Tap + Add on any bowl in Quick Menu, enter your name & WhatsApp number, then tap Submit Order & Pay.", "bot");
    }
  }

  async function loadLiveData() {
    const headers = { apikey: SUPABASE_ANON_KEY };
    try {
      const menuRes = await fetch(SUPABASE_URL + "/rest/v1/menu_items?select=*&order=name.asc", { headers: headers });
      if (menuRes.ok) {
        const rows = await menuRes.json();
        const activeRows = Array.isArray(rows) ? rows.filter(function (r) { return r && r.active !== false && r.name; }) : [];
        if (activeRows.length) {
          menu = activeRows;
          if (modeBadgeEl) modeBadgeEl.textContent = "Live Supabase Menu";
          renderCategories();
          renderMenu();
        }
      }
    } catch (_) {}

    try {
      const mediaRes = await fetch(SUPABASE_URL + "/rest/v1/media_updates?select=*&order=created_at.desc", { headers: headers });
      if (mediaRes.ok) {
        const media = (await mediaRes.json()).filter(function (m) { return m && m.active !== false; });
        if (media.length) {
          document.getElementById("mediaGrid").innerHTML = media.map(function (m) {
            let embed = '<img src="' + m.media_url + '" alt="' + (m.title || "") + '" loading="lazy" />';
            if (m.media_type === "video") {
              if (String(m.media_url).indexOf("youtube.com") !== -1 || String(m.media_url).indexOf("youtu.be") !== -1) {
                const match = String(m.media_url).match(/(?:v=|youtu\.be\/)([^&?]+)/);
                embed = '<iframe src="https://www.youtube.com/embed/' + (match ? match[1] : "") + '" allowfullscreen></iframe>';
              } else {
                embed = '<video src="' + m.media_url + '" controls playsinline></video>';
              }
            }
            return '<div class="card">' + embed + '<strong>' + (m.title || "") + '</strong><p class="muted">' + (m.caption || "") + '</p></div>';
          }).join("");
        }
      }
    } catch (_) {}

    try {
      const testRes = await fetch(SUPABASE_URL + "/rest/v1/testimonials?select=*&order=created_at.desc", { headers: headers });
      if (testRes.ok) {
        const tests = (await testRes.json()).filter(function (t) { return t && t.active !== false; });
        if (tests.length) {
          document.getElementById("testimonialGrid").innerHTML = tests.map(function (t) {
            return '<div class="card"><p style="font-size:14px;margin-bottom:8px;">&ldquo;' + (t.quote || "") + '&rdquo;</p><strong>' + (t.author_name || "") + '</strong><div class="muted">' + (t.location || "") + '</div></div>';
          }).join("");
        }
      }
    } catch (_) {}

    try {
      const pressRes = await fetch(SUPABASE_URL + "/rest/v1/press_releases?select=*&order=published_date.desc", { headers: headers });
      if (pressRes.ok) {
        const press = (await pressRes.json()).filter(function (p) { return p && p.active !== false; });
        if (press.length) {
          document.getElementById("pressGrid").innerHTML = press.map(function (p) {
            return '<div class="card"><small class="muted">' + (p.published_date || "") + '</small><strong style="display:block;margin:4px 0;">' + (p.headline || "") + '</strong><p class="muted">' + (p.summary || "") + '</p></div>';
          }).join("");
        }
      }
    } catch (_) {}
  }

  document.getElementById("chatForm").addEventListener("submit", function (e) {
    e.preventDefault();
    const input = document.getElementById("chatInput");
    const val = input.value.trim();
    if (!val) return;
    addMsg(val, "user");
    input.value = "";
    replyToText(val);
  });

  document.getElementById("checkoutBtn").addEventListener("click", async function () {
    if (!cart.size) {
      statusTextEl.textContent = "Add at least one item first.";
      return;
    }
    const customer_name = document.getElementById("custName").value.trim();
    const customer_phone = document.getElementById("custPhone").value.trim();
    if (!customer_name || !customer_phone) {
      statusTextEl.textContent = "Enter your name/location and WhatsApp number.";
      return;
    }

    const items = Array.from(cart.values());
    const total = items.reduce(function (sum, i) { return sum + i.price * i.qty; }, 0);
    let ref = "LIVE";

    try {
      const res = await fetch(SUPABASE_URL + "/rest/v1/orders", {
        method: "POST",
        headers: { apikey: SUPABASE_ANON_KEY, "Content-Type": "application/json", Prefer: "return=representation" },
        body: JSON.stringify({
          customer_name: customer_name,
          customer_phone: customer_phone,
          total: total,
          items: items,
          source: "greenbowl21_web",
          status: "pending_payment"
        })
      });
      if (res.ok) {
        const saved = await res.json();
        ref = String((saved && saved[0] && saved[0].id) || "LIVE").slice(0, 8);
      }
    } catch (_) {}

    paystackBtn.href = PAYSTACK_CHECKOUT_URL;
    paystackBtn.textContent = "Pay " + fmt(total) + " on Paystack (Ref: " + ref + ")";
    paystackBtn.style.display = "block";
    roomAfterPayBtn.style.display = "block";
    statusTextEl.textContent = "Order #" + ref + " saved (" + fmt(total) + "). Complete payment on Paystack, then join the Attention Room.";
    window.open(PAYSTACK_CHECKOUT_URL, "_blank", "noopener");
  });

  const params = new URLSearchParams(window.location.search);
  if (params.get("paid") === "1" || params.get("status") === "success") {
    window.location.replace(ATTENTION_ROOM_URL);
  }

  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  document.getElementById("speakBtn").addEventListener("click", function () {
    if (!SpeechRecognition) {
      statusTextEl.textContent = "Use text or + Add buttons on this browser.";
      return;
    }
    const rec = new SpeechRecognition();
    rec.lang = "en-NG";
    rec.onresult = function (ev) {
      document.getElementById("chatInput").value = ev.results[0][0].transcript;
    };
    rec.start();
  });

  renderCategories();
  renderMenu();
  renderCart();
  loadLiveData();
})();