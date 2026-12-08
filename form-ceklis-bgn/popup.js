const $ = id => document.getElementById(id);
const KEYS = ["nama", "sppg", "wilayah"];
const FORM_URL = /(docs\.google\.com\/forms|forms\.gle|forms\.google\.com)/i;
const HINT = "Buka Google Form BGN, lalu tekan tombol di atas.";

/* ---------- Helper ---------- */
const readForm = () => ({
  nama: $("nama").value.trim(),
  sppg: $("sppg").value.trim(),
  wilayah: $("wilayah").value
});
const isComplete = c => KEYS.every(k => c[k]);

function setStatus(text, type = "") {
  const el = $("status");
  el.textContent = text;
  el.className = "status" + (type ? " " + type : "");
}

function setInvalid(key, on) {
  $(key).closest(".field").classList.toggle("invalid", on);
}

function renderState() {
  const c = readForm();
  const ok = isComplete(c);
  $("readyBadge").className = "badge " + (ok ? "badge-ok" : "badge-warn");
  $("readyText").textContent = ok ? "Siap digunakan" : "Lengkapi data";
  $("wilayah").classList.toggle("empty", !c.wilayah);
}

/* ---------- Simpan otomatis ---------- */
let saveTimer;
function autosave() {
  const el = $("autosave");
  el.className = "autosave saving";
  $("autosaveText").textContent = "Menyimpan...";
  clearTimeout(saveTimer);
  saveTimer = setTimeout(persist, 150);
}
async function persist() {
  try {
    await chrome.storage.local.set({ bgnConfig: readForm() });
    $("autosave").className = "autosave";
    $("autosaveText").textContent = "Tersimpan otomatis";
  } catch {
    $("autosave").className = "autosave fail";
    $("autosaveText").textContent = "Gagal menyimpan";
  }
}

async function loadConfig() {
  const { bgnConfig = {} } = await chrome.storage.local.get("bgnConfig");
  KEYS.forEach(k => { $(k).value = bgnConfig[k] || ""; });
  renderState();
  // Langsung arahkan kursor ke kolom pertama yang masih kosong
  const firstEmpty = KEYS.find(k => !$(k).value);
  if (firstEmpty) {
    $(firstEmpty).focus();
    setStatus("Isi data di atas. Perubahan tersimpan otomatis.");
  }
}

/* ---------- Event ---------- */
KEYS.forEach(k => {
  const onEdit = () => {
    setInvalid(k, false);
    renderState();
    autosave();
  };
  $(k).addEventListener("input", onEdit);
  $(k).addEventListener("change", onEdit);
});

// Enter: Nama -> SPPG -> (langsung isi form jika data lengkap)
$("nama").addEventListener("keydown", e => {
  if (e.key === "Enter") { e.preventDefault(); $("sppg").focus(); }
});
$("sppg").addEventListener("keydown", e => {
  if (e.key !== "Enter") return;
  e.preventDefault();
  if (isComplete(readForm())) $("run").click(); else $("wilayah").focus();
});

$("run").addEventListener("click", async () => {
  const c = readForm();
  const missing = KEYS.filter(k => !c[k]);
  KEYS.forEach(k => setInvalid(k, missing.includes(k)));
  if (missing.length) {
    const label = { nama: "Nama", sppg: "Nama SPPG", wilayah: "Wilayah" };
    setStatus("Lengkapi dulu: " + missing.map(k => label[k]).join(", ") + ".", "error");
    $(missing[0]).focus();
    return;
  }

  $("run").disabled = true;
  $("runText").textContent = "Mengisi formulir...";
  setStatus("Sedang mengisi formulir...");

  try {
    await persist();

    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (!tab?.id) throw new Error("Tab aktif tidak ditemukan.");
    if (tab.url && !FORM_URL.test(tab.url)) {
      throw new Error("Tab aktif bukan Google Form. Buka Google Form BGN terlebih dahulu.");
    }

    const result = await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      func: fillBgnForm,
      args: [c]
    });
    const r = result?.[0]?.result;
    if (!r?.ok) throw new Error(r?.message || "Pengisian belum berhasil.");
    setStatus(r.message, "success");
  } catch (e) {
    setStatus(e.message || "Terjadi kesalahan.", "error");
  } finally {
    $("run").disabled = false;
    $("runText").textContent = "ENTER / ISI FORM";
  }
});

/* ---------- Dijalankan di halaman Google Form ---------- */
// Fungsi ini diinjeksikan ke tab, jadi harus mandiri (tidak boleh memakai variabel di luar).
function fillBgnForm(c) {
  const norm = s => (s || "").replace(/\*/g, "").replace(/\s+/g, " ").trim().toLocaleLowerCase("id");

  const byXPath = p => {
    try {
      return document.evaluate(p, document, null, XPathResult.FIRST_ORDERED_NODE_TYPE, null).singleNodeValue;
    } catch { return null; }
  };

  // Cadangan: cari kolom teks lewat judul pertanyaannya
  const byQuestion = title => {
    const items = [...document.querySelectorAll('div[role="listitem"]')];
    for (const item of items) {
      const heading = item.querySelector('[role="heading"]');
      if (heading && norm(heading.innerText) === norm(title)) {
        return item.querySelector('input[type="text"], input:not([type]), textarea');
      }
    }
    return null;
  };

  const setText = (el, value) => {
    if (!el) return false;
    el.focus();
    const proto = el.tagName === "TEXTAREA" ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
    const setter = Object.getOwnPropertyDescriptor(proto, "value")?.set;
    if (setter) setter.call(el, value); else el.value = value;
    el.dispatchEvent(new Event("input", { bubbles: true }));
    el.dispatchEvent(new Event("change", { bubbles: true }));
    el.blur();
    return true;
  };

  const chooseRegion = region => {
    const target = norm(region);
    const controls = [...document.querySelectorAll('[role="radio"],[role="checkbox"]')];
    let control = controls.find(n =>
      norm(n.getAttribute("data-value")) === target || norm(n.getAttribute("aria-label")) === target);

    if (!control) {
      const nodes = [...document.querySelectorAll("label,span,div")];
      const el = nodes.find(n => norm(n.innerText) === target);
      if (el) {
        control = el.querySelector('[role="radio"],[role="checkbox"],input')
          || el.closest('[role="radio"],[role="checkbox"],label')
          || el;
      }
    }
    if (!control) return false;
    const checked = control.checked === true || control.getAttribute("aria-checked") === "true";
    if (!checked) control.click();
    return true;
  };

  const namaPath = "/html/body/div[1]/div[2]/form/div[2]/div/div[2]/div[1]/div/div/div[2]/div/div[1]/div/div[1]/input";
  const sppgPath = "/html/body/div[1]/div[2]/form/div[2]/div/div[2]/div[2]/div/div/div[2]/div/div[1]/div/div[1]/input";

  const okNama = setText(byXPath(namaPath) || byQuestion("Nama"), c.nama);
  const okSppg = setText(byXPath(sppgPath) || byQuestion("Nama SPPG"), c.sppg);
  const okWilayah = chooseRegion(c.wilayah);

  const missing = [];
  if (!okNama) missing.push("kolom Nama");
  if (!okSppg) missing.push("kolom Nama SPPG");
  if (!okWilayah) missing.push("pilihan wilayah " + c.wilayah);
  if (missing.length) {
    return {
      ok: false,
      message: "Elemen tidak ditemukan: " + missing.join(", ") + ". Kemungkinan struktur formulir berubah, XPath perlu disesuaikan."
    };
  }
  return { ok: true, message: "Data berhasil diisikan. Periksa kembali sebelum mengirim formulir." };
}

loadConfig();
