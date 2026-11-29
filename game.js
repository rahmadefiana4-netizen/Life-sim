const STORAGE_KEY_MULTI = "lifesim_id_multi_lives_v1";
const STORAGE_KEY_LEGACY = "lifesim_id_save_v1";

const MALE_NAMES = ["Raka Pratama", "Dimas Saputra", "Bagas Wijaya", "Fajar Ramadhan", "Ardiansyah"];
const FEMALE_NAMES = ["Nadia Putri", "Alya Rahma", "Salsa Maharani", "Kirana Dewi", "Zahra Amalia"];
const CHILD_MALE_NAMES = ["Kenzo", "Alvaro", "Bima", "Reza", "Zayn"];
const CHILD_FEMALE_NAMES = ["Kayla", "Naura", "Sora", "Mika", "Aurelia"];
const DAD_NAMES = ["Budi Santoso", "Hendra Wijaya", "Agus Pratama", "Dedi Kurniawan", "Irwan Gunawan"];
const MOM_NAMES = ["Siti Rahmawati", "Ratna Sari", "Wulan Anggraini", "Dewi Lestari", "Yanti Kusuma"];

const PARTNER_JOBS = [
  "Kreatif & Desainer",
  "Dokter / Tenaga Medis",
  "Karyawan Kantoran",
  "Pengusaha Muda",
  "Arsitek / Engineer"
];

const MAX_AGE = 150;
const MIN_MONEY_BOND = 65;

const JAKARTA_UMR_MONTHLY = 5396761;
const PART_TIME_RATIO = 0.4;

// Acuan take home pay bulanan Anggota DPR RI setelah evaluasi & pemangkasan tunjangan
const DPR_TAKE_HOME_MONTHLY = 65595730;

const KONGLOMERAT_MIN_ASK = 11750000;
const KONGLOMERAT_MAX_ASK = 32999999;
const ADOPT_FEE_STANDARD = 5000000;
const ADOPT_FEE_WEALTHY = 2500000;

function calcPartTimeAnnualSalary(ratio = PART_TIME_RATIO) {
  return Math.round((JAKARTA_UMR_MONTHLY * ratio * 12) / 1000) * 1000;
}

const WEALTH_TIERS = {
  miskin: {
    key: "miskin",
    label: "Miskin",
    dadJob: "Pemulung / Buruh Serabutan",
    momJob: "Cuci Gosok Keliling",
    minAsk: 3000,
    maxAsk: 25999
  },
  "pas-pasan": {
    key: "pas-pasan",
    label: "Pas-pasan",
    dadJob: "Sopir & Pekerja Lepas",
    momJob: "Pedagang Rumahan",
    minAsk: 50000,
    maxAsk: 499999
  },
  kaya: {
    key: "kaya",
    label: "Kaya",
    dadJob: "Pengusaha Menengah / Eksekutif",
    momJob: "Dokter / Pemilik Butik",
    minAsk: 780000,
    maxAsk: 11299999
  },
  konglomerat: {
    key: "konglomerat",
    label: "Pejabat Konglomerat",
    dadJob: "Pejabat Tinggi & Konglomerat Holding",
    momJob: "Komisaris Utama & Sosialita Konglomerat",
    minAsk: KONGLOMERAT_MIN_ASK,
    maxAsk: KONGLOMERAT_MAX_ASK
  }
};

function createLifeRecord(customName = "", customGender = "Laki-laki", customWealth = "pas-pasan") {
  const gender = customGender === "Perempuan" ? "Perempuan" : "Laki-laki";
  const cleanName = customName.trim();
  const chosenName = cleanName || pickRandom(gender === "Perempuan" ? FEMALE_NAMES : MALE_NAMES);
  const tier = WEALTH_TIERS[customWealth] || WEALTH_TIERS["pas-pasan"];
  const dadName = pickRandom(DAD_NAMES);
  const momName = pickRandom(MOM_NAMES);

  const initialBondDad = Math.floor(Math.random() * 26) + 55;
  const initialBondMom = Math.floor(Math.random() * 26) + 60;

  const life = {
    id: `life_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    name: chosenName,
    gender,
    age: 0,
    money: 0,
    job: "Bayi",
    salary: 0,
    isPartTime: false,
    health: Math.floor(Math.random() * 20) + 80,
    happy: Math.floor(Math.random() * 20) + 80,
    smart: Math.floor(Math.random() * 40) + 45,
    looks: Math.floor(Math.random() * 40) + 50,
    alive: true,
    causeOfDeath: "",
    logs: [],
    partner: null,
    children: [],
    hadBioChildThisYear: false,
    family: {
      wealthKey: tier.key,
      wealthLabel: tier.label,
      minAsk: tier.minAsk,
      maxAsk: tier.maxAsk,
      father: {
        name: dadName,
        role: "Ayah",
        job: tier.dadJob,
        bond: initialBondDad,
        alive: true,
        askedThisYear: false
      },
      mother: {
        name: momName,
        role: "Ibu",
        job: tier.momJob,
        bond: initialBondMom,
        alive: true,
        askedThisYear: false
      }
    }
  };

  life.logs.push({
    age: 0,
    text: `Kamu lahir sebagai bayi ${gender.toLowerCase()} bernama ${life.name} dari keluarga ${tier.label}. Ayahmu ${dadName} (${tier.dadJob}) dan Ibumu ${momName} (${tier.momJob}).`
  });

  return life;
}

let livesStore = {
  activeId: "",
  lives: []
};

let state = createLifeRecord();
livesStore.activeId = state.id;
livesStore.lives = [state];

/** @type {any[]} */
const RANDOM_EVENTS = [
  {
    minAge: 5,
    maxAge: 12,
    title: "Jajan Depan Sekolah",
    desc: "Abang cilok depan SD jualan saus warna merah menyala mencurigakan. Teman-temanmu pada beli.",
    choices: [
      {
        text: "Beli 1 bungkus (Rp 5.000)",
        /** @param {any} s */
        effect: (s) => {
          s.money -= 5000;
          s.happy += 8;
          s.health -= 8;
          return "Kamu jajan cilok saus merah. Enak banget, tapi malamnya perut langsung melilit.";
        }
      },
      {
        text: "Tahan godaan, pulang makan di rumah",
        /** @param {any} s */
        effect: (s) => {
          s.health += 4;
          s.smart += 3;
          return "Kamu pulang dan makan masakan rumah dengan sehat.";
        }
      }
    ]
  },
  {
    minAge: 13,
    maxAge: 18,
    title: "Diajak Bolos ke Warnet",
    desc: "Teman sebangkumu ngajak cabut jam pelajaran terakhir buat mabar.",
    choices: [
      {
        text: "Ikut bolos!",
        /** @param {any} s */
        effect: (s) => {
          s.happy += 12;
          s.smart -= 8;
          if (s.family.father.alive) s.family.father.bond -= 8;
          if (s.family.mother.alive) s.family.mother.bond -= 8;
          return "Kamu mabar sampai sore. Seru sih, tapi ketahuan guru BK dan orang tua dipanggil.";
        }
      },
      {
        text: "Tolak, tetap ikut kelas",
        /** @param {any} s */
        effect: (s) => {
          s.smart += 7;
          s.happy -= 3;
          if (s.family.father.alive) s.family.father.bond += 4;
          if (s.family.mother.alive) s.family.mother.bond += 4;
          return "Kamu tetap di kelas dan paham materi ujian minggu depan.";
        }
      }
    ]
  },
  {
    minAge: 14,
    maxAge: 19,
    title: "Shift Malam Ramai Pelanggan",
    desc: "Tempat kerjamu lagi penuh banget pas jam pulang kantor di Jakarta. Pelanggan pada minta cepat.",
    choices: [
      {
        text: "Tetap sigap & ramah sampai tutup",
        /** @param {any} s */
        effect: (s) => {
          s.money += 150000;
          s.happy += 5;
          s.health -= 4;
          return "Kamu berhasil melayani pelanggan dengan baik dan dapat tip tambahan Rp 150.000!";
        }
      },
      {
        text: "Kerja standar saja biar nggak kecapekan",
        /** @param {any} s */
        effect: (s) => {
          s.health += 2;
          return "Shift berjalan normal dan tenagamu tetap terjaga.";
        }
      }
    ]
  },
  {
    minAge: 17,
    maxAge: 150,
    title: "Kena Hujan Deras Pulang Aktivitas",
    desc: "Langit mendadak gelap gulita dan hujan deras turun pas kamu lagi di jalan.",
    choices: [
      {
        text: "Terobos hujan biar cepat sampai",
        /** @param {any} s */
        effect: (s) => {
          s.health -= 15;
          return "Kamu nekat nerobos hujan dan besoknya langsung tumbang kena flu berat.";
        }
      },
      {
        text: "Berteduh sambil ngopi hangat (Rp 15.000)",
        /** @param {any} s */
        effect: (s) => {
          s.money -= 15000;
          s.happy += 6;
          s.health += 2;
          return "Kamu berteduh dengan tenang sambil nunggu hujan reda.";
        }
      }
    ]
  },
  {
    minAge: 18,
    maxAge: 150,
    title: "Tawaran Investasi Cuan Instan",
    desc: "Kenalan lama tiba-tiba nge-chat nawarin 'proyek cuan 300% seminggu' modal sejuta.",
    choices: [
      {
        text: "Transfer Rp 1.000.000 sekarang!",
        /** @param {any} s */
        effect: (s) => {
          if (s.money < 1000000) {
            s.happy -= 5;
            return "Saldomu ternyata nggak cukup. Untung nggak jadi ketipu!";
          }
          s.money -= 1000000;
          s.happy -= 22;
          s.smart -= 5;
          return "Besoknya nomor dia langsung centang satu. Uangmu raib dan bikin kepikiran.";
        }
      },
      {
        text: "Blokir nomornya",
        /** @param {any} s */
        effect: (s) => {
          s.smart += 5;
          return "Kamu langsung blokir dan lanjut kerja seperti biasa. Aman!";
        }
      }
    ]
  },
  {
    minAge: 20,
    maxAge: 150,
    title: "Begadang Tiap Malam & Makan Seadanya",
    desc: "Kerjaan numpuk, tapi kamu sering begadang dan skip makan teratur.",
    choices: [
      {
        text: "Gas terus, tidur belakangan!",
        /** @param {any} s */
        effect: (s) => {
          s.health -= 18;
          s.happy -= 8;
          s.smart += 4;
          return "Tugas memang beres, tapi badanmu mulai protes keras karena kurang tidur & nutrisi.";
        }
      },
      {
        text: "Atur jam tidur & makan teratur",
        /** @param {any} s */
        effect: (s) => {
          s.health += 9;
          s.happy += 5;
          return "Kamu mulai disiplin tidur dan makan bergizi. Tubuh terasa jauh lebih stabil.";
        }
      }
    ]
  },
  {
    minAge: 50,
    maxAge: 150,
    title: "Cek Kesehatan Rutin Lansia",
    desc: "Dokter menyarankan cek kondisi tubuh secara menyeluruh di usia lanjut.",
    choices: [
      {
        text: "Medical check-up & patuhi saran dokter (Rp 500.000)",
        /** @param {any} s */
        effect: (s) => {
          if (s.money >= 500000) s.money -= 500000;
          s.health += 12;
          s.happy += 4;
          return "Hasilnya terkontrol! Gaya hidup sehat bikin tubuhmu tetap kuat melangkah.";
        }
      },
      {
        text: "Biarin aja, merasa masih kuat",
        /** @param {any} s */
        effect: (s) => {
          s.health -= 14;
          return "Kamu mengabaikan sinyal tubuh dan kondisi fisik sedikit menurun.";
        }
      }
    ]
  }
];

const JOBS = [
  {
    title: "Kasir Part-Time",
    isPartTime: true,
    minAge: 14,
    minSmart: 20,
    salary: calcPartTimeAnnualSalary(0.38)
  },
  {
    title: "Waiters Part-Time",
    isPartTime: true,
    minAge: 14,
    minSmart: 25,
    salary: calcPartTimeAnnualSalary(0.4)
  },
  {
    title: "Barista Part-Time",
    isPartTime: true,
    minAge: 14,
    minSmart: 35,
    salary: calcPartTimeAnnualSalary(0.44)
  },
  {
    title: "Barista Penuh Waktu",
    isPartTime: false,
    minAge: 17,
    minSmart: 35,
    salary: JAKARTA_UMR_MONTHLY * 12
  },
  {
    title: "Admin Online Shop",
    isPartTime: false,
    minAge: 18,
    minSmart: 45,
    salary: Math.round((JAKARTA_UMR_MONTHLY * 1.15 * 12) / 1000) * 1000
  },
  {
    title: "Staff IT / Web Developer",
    isPartTime: false,
    minAge: 21,
    minSmart: 70,
    salary: Math.round((JAKARTA_UMR_MONTHLY * 1.8 * 12) / 1000) * 1000
  },
  {
    title: "Manajer Proyek",
    isPartTime: false,
    minAge: 25,
    minSmart: 85,
    salary: Math.round((JAKARTA_UMR_MONTHLY * 2.8 * 12) / 1000) * 1000
  },
  {
    title: "Anggota DPR",
    isPartTime: false,
    minAge: 25,
    minSmart: 75,
    salary: DPR_TAKE_HOME_MONTHLY * 12
  }
];

function applyLatestWealthRanges(life) {
  if (!life || !life.family) return;
  const tier = WEALTH_TIERS[life.family.wealthKey];
  if (tier) {
    life.family.wealthLabel = tier.label;
    life.family.minAsk = tier.minAsk;
    life.family.maxAsk = tier.maxAsk;
  }
  if (!Array.isArray(life.children)) life.children = [];
  if (typeof life.hadBioChildThisYear !== "boolean") life.hadBioChildThisYear = false;
}

function syncActiveToStore() {
  if (!state.id) {
    state.id = `life_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
  }
  applyLatestWealthRanges(state);
  const idx = livesStore.lives.findIndex((item) => item.id === state.id);
  if (idx >= 0) {
    livesStore.lives[idx] = state;
  } else {
    livesStore.lives.push(state);
  }
  livesStore.activeId = state.id;
}

function saveGame() {
  try {
    syncActiveToStore();
    localStorage.setItem(STORAGE_KEY_MULTI, JSON.stringify(livesStore));
  } catch (err) {
    console.warn("Gagal menyimpan progres ke localStorage:", err);
  }
}

function loadGame() {
  try {
    const rawMulti = localStorage.getItem(STORAGE_KEY_MULTI);
    if (rawMulti) {
      const parsed = JSON.parse(rawMulti);
      if (parsed && Array.isArray(parsed.lives) && parsed.lives.length > 0) {
        parsed.lives.forEach(applyLatestWealthRanges);
        livesStore = parsed;
        const found =
          livesStore.lives.find((l) => l.id === livesStore.activeId) || livesStore.lives[0];
        state = found;
        livesStore.activeId = state.id;
        return true;
      }
    }

    const rawLegacy = localStorage.getItem(STORAGE_KEY_LEGACY);
    if (rawLegacy) {
      const legacy = JSON.parse(rawLegacy);
      if (legacy && typeof legacy === "object" && legacy.name && legacy.family) {
        legacy.id = legacy.id || `life_${Date.now()}_migrated`;
        applyLatestWealthRanges(legacy);
        state = legacy;
        livesStore = {
          activeId: state.id,
          lives: [state]
        };
        saveGame();
        return true;
      }
    }

    return false;
  } catch (err) {
    console.warn("Gagal memuat progres dari localStorage:", err);
    return false;
  }
}

function renderSavedTimeline() {
  const timeline = document.getElementById("timeline");
  timeline.innerHTML = "";
  (state.logs || []).forEach((item) => {
    const entry = document.createElement("div");
    entry.className = "log-entry";
    entry.innerHTML = `<div class="log-age">Umur ${item.age} Tahun</div><div>${item.text}</div>`;
    timeline.appendChild(entry);
  });
  timeline.scrollTop = timeline.scrollHeight;
}

function formatRupiah(num) {
  return "Rp " + Math.max(0, Math.floor(num)).toLocaleString("id-ID");
}

function clamp(val) {
  return Math.max(0, Math.min(100, val));
}

function pickRandom(list) {
  return list[Math.floor(Math.random() * list.length)];
}

function randomIntBetween(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function setModalInput(visible) {
  const wrap = document.getElementById("modal-input-wrap");
  if (!wrap) return;
  wrap.style.display = visible ? "block" : "none";
}

function openLifeDrawer() {
  renderSavedLivesList();
  document.getElementById("drawer-backdrop").classList.remove("hidden");
  document.getElementById("life-drawer").classList.remove("hidden");
}

function closeLifeDrawer() {
  document.getElementById("drawer-backdrop").classList.add("hidden");
  document.getElementById("life-drawer").classList.add("hidden");
}

function renderSavedLivesList() {
  syncActiveToStore();
  const listEl = document.getElementById("saved-lives-list");
  listEl.innerHTML = "";

  livesStore.lives.forEach((life) => {
    const isCurrent = life.id === state.id;
    const card = document.createElement("div");
    card.className = `life-slot-card${isCurrent ? " active" : ""}`;

    const statusText = life.alive ? `${life.job} • Umur ${life.age} Thn` : `Wafat (${life.age} Thn)`;
    card.innerHTML = `
      <div class="life-slot-top">
        <span class="life-slot-title">${life.name} (${life.gender === "Perempuan" ? "P" : "L"})</span>
        <span class="life-slot-badge">${isCurrent ? "Aktif" : life.family.wealthLabel}</span>
      </div>
      <div class="life-slot-meta">${statusText} • ${formatRupiah(life.money)}</div>
    `;

    const actions = document.createElement("div");
    actions.className = "life-slot-actions";

    if (!isCurrent) {
      const switchBtn = document.createElement("button");
      switchBtn.type = "button";
      switchBtn.className = "slot-btn";
      switchBtn.textContent = "Mainkan";
      switchBtn.onclick = () => {
        switchToLife(life.id);
      };
      actions.appendChild(switchBtn);
    }

    if (livesStore.lives.length > 1) {
      const delBtn = document.createElement("button");
      delBtn.type = "button";
      delBtn.className = "slot-btn delete-btn";
      delBtn.textContent = "Hapus";
      delBtn.onclick = () => {
        deleteLife(life.id);
      };
      actions.appendChild(delBtn);
    }

    if (actions.children.length > 0) {
      card.appendChild(actions);
    }

    listEl.appendChild(card);
  });
}

function switchToLife(lifeId) {
  syncActiveToStore();
  const target = livesStore.lives.find((item) => item.id === lifeId);
  if (!target) return;
  applyLatestWealthRanges(target);
  state = target;
  livesStore.activeId = state.id;
  saveGame();
  closeLifeDrawer();
  renderSavedTimeline();
  updateUI();
}

function deleteLife(lifeId) {
  if (livesStore.lives.length <= 1) return;
  livesStore.lives = livesStore.lives.filter((item) => item.id !== lifeId);
  if (state.id === lifeId) {
    state = livesStore.lives[0];
    livesStore.activeId = state.id;
    renderSavedTimeline();
  }
  saveGame();
  renderSavedLivesList();
  updateUI();
}

function triggerAddNewLifeFromMenu() {
  closeLifeDrawer();
  openNamePrompt(false);
}

function addNewLife(customName = "", customGender = "Laki-laki", customWealth = "pas-pasan") {
  syncActiveToStore();
  const newLife = createLifeRecord(customName, customGender, customWealth);
  livesStore.lives.push(newLife);
  livesStore.activeId = newLife.id;
  state = newLife;
  saveGame();
  renderSavedTimeline();
  updateUI();
}

function openNamePrompt(isFirstStart = false) {
  const overlay = document.getElementById("modal-overlay");
  document.getElementById("modal-title").textContent = isFirstStart
    ? "✨ Custom Karakter & Kelahiran"
    : "➕ Tambah Kehidupan Baru";
  document.getElementById("modal-desc").textContent = isFirstStart
    ? "Atur nama, jenis kelamin, serta latar belakang keluarga orang tuamu sebelum lahir."
    : "Karakter yang sedang kamu mainkan tetap tersimpan aman. Atur detail karakter barumu:";
  setModalInput(true);

  const nameInput = document.getElementById("custom-name-input");
  const genderSelect = document.getElementById("custom-gender-select");
  const wealthSelect = document.getElementById("custom-wealth-select");

  nameInput.value = "";
  genderSelect.value = "Laki-laki";
  wealthSelect.value = "pas-pasan";

  const box = document.getElementById("modal-choices");
  box.innerHTML = "";

  const startBtn = document.createElement("button");
  startBtn.className = "choice-btn";
  startBtn.textContent = isFirstStart ? "🚀 Mulai Hidup Sekarang" : "🚀 Tambahkan & Mainkan Karakter Ini";
  startBtn.onclick = () => {
    const valName = nameInput.value;
    const valGender = genderSelect.value;
    const valWealth = wealthSelect.value;
    setModalInput(false);
    overlay.classList.add("hidden");
    addNewLife(valName, valGender, valWealth);
  };
  box.appendChild(startBtn);

  if (!isFirstStart) {
    const cancelBtn = document.createElement("button");
    cancelBtn.className = "choice-btn close-btn";
    cancelBtn.textContent = "Batal";
    cancelBtn.onclick = () => {
      setModalInput(false);
      overlay.classList.add("hidden");
    };
    box.appendChild(cancelBtn);
  }

  overlay.classList.remove("hidden");
}

function addLog(text) {
  state.logs.push({ age: state.age, text });
  const timeline = document.getElementById("timeline");
  const entry = document.createElement("div");
  entry.className = "log-entry";
  entry.innerHTML = `<div class="log-age">Umur ${state.age} Tahun</div><div>${text}</div>`;
  timeline.appendChild(entry);
  timeline.scrollTop = timeline.scrollHeight;
  saveGame();
}

function getAvatar() {
  if (!state.alive) return "🪦";
  if (state.age < 5) return "👶";
  if (state.age < 13) return state.gender === "Perempuan" ? "👧" : "👦";
  if (state.age < 20) return state.gender === "Perempuan" ? "👩" : "🧑";
  if (state.age < 60) return state.gender === "Perempuan" ? "👩‍💼" : "👨‍💼";
  if (state.age < 100) return state.gender === "Perempuan" ? "👵" : "👴";
  return "🧙";
}

function updateUI() {
  state.health = clamp(state.health);
  state.happy = clamp(state.happy);
  state.smart = clamp(state.smart);
  state.looks = clamp(state.looks);
  state.family.father.bond = clamp(state.family.father.bond);
  state.family.mother.bond = clamp(state.family.mother.bond);
  if (state.partner) {
    state.partner.bond = clamp(state.partner.bond);
  }

  document.getElementById("avatar").textContent = getAvatar();
  document.getElementById("char-name").textContent = state.name;
  document.getElementById("char-job").textContent = `${state.job} • Umur ${state.age}/${MAX_AGE} Thn`;
  document.getElementById("char-money").textContent = formatRupiah(state.money);

  ["health", "happy", "smart", "looks"].forEach((stat) => {
    document.getElementById(`val-${stat}`).textContent = `${state[stat]}%`;
    document.getElementById(`bar-${stat}`).style.width = `${state[stat]}%`;
  });

  saveGame();
}

function ageUp() {
  if (!state.alive) {
    openNamePrompt(false);
    return;
  }

  state.age += 1;
  state.family.father.askedThisYear = false;
  state.family.mother.askedThisYear = false;
  state.hadBioChildThisYear = false;

  if (Array.isArray(state.children)) {
    state.children.forEach((child) => {
      child.age += 1;
    });
  }

  if (state.age === 6 && state.salary === 0) state.job = "Pelajar SD";
  if (state.age === 12 && state.salary === 0) state.job = "Pelajar SMP";
  if (state.age === 15 && state.salary === 0) state.job = "Pelajar SMA";
  if (state.age === 18 && state.salary === 0) state.job = "Pengangguran / Mahasiswa";
  if (state.age === 65 && state.salary > 0) {
    state.job = "Pensiunan";
    state.salary = 0;
    state.isPartTime = false;
    addLog("Kamu memasuki masa pensiun dan menikmati hari tua.");
  }

  if (state.salary > 0) {
    const netIncome = Math.floor(state.salary * 0.7);
    state.money += netIncome;
    addLog(`Kamu menerima penghasilan bersih tahunan sebesar ${formatRupiah(netIncome)} sebagai ${state.job}.`);

    if (state.isPartTime) {
      state.happy -= 3;
      state.health -= 2;
      addLog("Membagi waktu kerja part-time bikin tenagamu sedikit terkuras.");
    } else if (state.job === "Anggota DPR") {
      state.happy -= 2;
      addLog("Jadwal rapat komisi, kunjungan dapil, dan sorotan publik bikin waktumu padat.");
    }
  } else if (state.age >= 18) {
    state.money -= 6000000;
    addLog("Biaya hidup tahunan menguras tabunganmu sebesar Rp 6.000.000.");
  } else {
    addLog("Kamu tumbuh setahun lebih dewasa bersama keluarga.");
  }

  if (state.children && state.children.length > 0 && state.age >= 18) {
    const childCost = state.children.length * 1500000;
    state.money -= childCost;
    addLog(`Kebutuhan & pendidikan ${state.children.length} anak menghabiskan ${formatRupiah(childCost)} tahun ini.`);
  }

  if (state.age >= 65) {
    [state.family.father, state.family.mother].forEach((parent) => {
      if (parent.alive && Math.random() < 0.06) {
        parent.alive = false;
        state.happy -= 15;
        addLog(`${parent.role}mu, ${parent.name}, telah berpulang di usia lanjut.`);
      }
    });
  }

  if (state.happy < 25) {
    state.health -= 5;
    addLog("Stres berkepanjangan bikin kondisi fisikmu ikut melemah.");
  }

  if (state.age > 60 && state.age <= 90) {
    if (state.health < 55) state.health -= 3;
  } else if (state.age > 90 && state.age <= 120) {
    state.health -= state.health >= 70 ? 2 : 6;
  } else if (state.age > 120) {
    state.health -= state.health >= 80 ? 4 : 10;
  }

  if (state.health <= 0) {
    triggerDeath(
      state.age < 40
        ? "Komplikasi kesehatan akibat gaya hidup kurang terjaga"
        : "Penurunan kondisi kesehatan"
    );
    return;
  }

  if (state.age >= MAX_AGE) {
    triggerDeath(`Mencapai batas umur maksimal legendaris ${MAX_AGE} tahun dengan gaya hidup terjaga`);
    return;
  }

  const eligible = RANDOM_EVENTS.filter((e) => state.age >= e.minAge && state.age <= e.maxAge);
  if (eligible.length > 0 && Math.random() < 0.68) {
    const chosenEvent = pickRandom(eligible);
    showEventModal(chosenEvent);
  }

  updateUI();
}

function showEventModal(ev) {
  setModalInput(false);
  const overlay = document.getElementById("modal-overlay");
  document.getElementById("modal-title").textContent = ev.title;
  document.getElementById("modal-desc").textContent = ev.desc;
  const box = document.getElementById("modal-choices");
  box.innerHTML = "";

  ev.choices.forEach((choice) => {
    const btn = document.createElement("button");
    btn.className = "choice-btn";
    btn.textContent = choice.text;
    btn.onclick = () => {
      const resultLog = choice.effect(state);
      addLog(resultLog);
      overlay.classList.add("hidden");
      if (state.health <= 0) {
        triggerDeath("Kondisi kesehatan memburuk drastis akibat pilihan/gaya hidup");
      } else {
        updateUI();
      }
    };
    box.appendChild(btn);
  });

  overlay.classList.remove("hidden");
}

function openFamilyModal() {
  if (!state.alive) return;
  setModalInput(false);

  const f = state.family;
  applyLatestWealthRanges(state);
  const father = f.father;
  const mother = f.mother;

  const overlay = document.getElementById("modal-overlay");
  document.getElementById("modal-title").textContent = `👨‍👩‍👧 Keluarga (${f.wealthLabel})`;
  document.getElementById("modal-desc").textContent =
    `Jenis Kelamin Kamu: ${state.gender}\n` +
    `Ayah: ${father.name} — ${father.job} (${father.alive ? `Kedekatan ${father.bond}%` : "Almarhum"})\n` +
    `Ibu: ${mother.name} — ${mother.job} (${mother.alive ? `Kedekatan ${mother.bond}%` : "Almarhuma"})\n` +
    `Syarat minta uang: kedekatan minimal ${MIN_MONEY_BOND}% (1x per tahun).`;

  const box = document.getElementById("modal-choices");
  box.innerHTML = "";

  [
    { p: father, key: "father" },
    { p: mother, key: "mother" }
  ].forEach(({ p }) => {
    if (!p.alive) return;

    const spendBtn = document.createElement("button");
    spendBtn.className = "choice-btn";
    spendBtn.textContent = `💬 Habiskan Waktu Bareng ${p.role} (${p.bond}% • +Kedekatan & +Bahagia)`;
    spendBtn.onclick = () => {
      p.bond = clamp(p.bond + 10);
      state.happy = clamp(state.happy + 7);
      addLog(
        `Kamu ngobrol dan menghabiskan waktu berkualitas bersama ${p.role} (${p.name}). Kedekatan naik jadi ${p.bond}%.`
      );
      overlay.classList.add("hidden");
      updateUI();
    };
    box.appendChild(spendBtn);

    const askMoneyBtn = document.createElement("button");
    askMoneyBtn.className = "choice-btn";
    askMoneyBtn.textContent = `💸 Minta Uang ke ${p.role} (Butuh Kedekatan ≥ ${MIN_MONEY_BOND}%)`;
    askMoneyBtn.onclick = () => {
      if (p.askedThisYear) {
        addLog(`Tahun ini kamu sudah meminta uang ke ${p.role} (${p.name}). Tunggu tahun depan ya!`);
        overlay.classList.add("hidden");
        updateUI();
        return;
      }

      if (p.bond < MIN_MONEY_BOND) {
        p.bond = clamp(p.bond - 5);
        addLog(
          `${p.role} (${p.name}) menolak memberi uang karena kedekatan kalian baru ${p.bond}% (minimal ${MIN_MONEY_BOND}%).`
        );
        overlay.classList.add("hidden");
        updateUI();
        return;
      }

      const bondCurrent = p.bond;
      const amount = randomIntBetween(f.minAsk, f.maxAsk);
      p.askedThisYear = true;
      p.bond = clamp(p.bond - 3);
      state.money += amount;
      state.happy = clamp(state.happy + 5);

      addLog(
        `${p.role} (${p.name}) memberi uang sebesar ${formatRupiah(amount)} karena kedekatan kalian ${bondCurrent}%.`
      );
      overlay.classList.add("hidden");
      updateUI();
    };
    box.appendChild(askMoneyBtn);
  });

  const close = document.createElement("button");
  close.className = "choice-btn close-btn";
  close.textContent = "Tutup";
  close.onclick = () => overlay.classList.add("hidden");
  box.appendChild(close);

  overlay.classList.remove("hidden");
}

function generateCandidatePartner() {
  const targetGender = state.gender === "Laki-laki" ? "Perempuan" : "Laki-laki";
  const namePool = targetGender === "Perempuan" ? FEMALE_NAMES : MALE_NAMES;
  const candidateName = pickRandom(namePool);
  const candidateJob = pickRandom(PARTNER_JOBS);
  const partnerAge = Math.max(18, state.age + randomIntBetween(-2, 3));
  const initialBond = randomIntBetween(55, 72);

  return {
    name: candidateName,
    gender: targetGender,
    age: partnerAge,
    job: candidateJob,
    bond: initialBond,
    married: false
  };
}

function openPartnerModal() {
  if (!state.alive) return;
  setModalInput(false);

  const overlay = document.getElementById("modal-overlay");
  const box = document.getElementById("modal-choices");
  box.innerHTML = "";

  if (state.age < 18) {
    document.getElementById("modal-title").textContent = "💞 Pasangan";
    document.getElementById("modal-desc").textContent =
      "Kamu baru bisa mencari pasangan saat sudah berusia minimal 18 tahun.";
  } else if (!state.partner) {
    document.getElementById("modal-title").textContent = "💞 Cari Pasangan";
    document.getElementById("modal-desc").textContent =
      "Kamu belum memiliki pasangan. Mulai cari kenalan baru untuk membangun hubungan?";

    const findBtn = document.createElement("button");
    findBtn.className = "choice-btn";
    findBtn.textContent = "💘 Cari Pasangan Baru";
    findBtn.onclick = () => {
      state.partner = generateCandidatePartner();
      addLog(
        `Kamu bertemu dengan ${state.partner.name} (${state.partner.age} thn • ${state.partner.job}). Kedekatan awal ${state.partner.bond}%.`
      );
      overlay.classList.add("hidden");
      updateUI();
      openPartnerModal();
    };
    box.appendChild(findBtn);
  } else {
    const p = state.partner;
    const statusLabel = p.married ? "Pasangan Sah (Menikah)" : "Pacar / PDKT";
    document.getElementById("modal-title").textContent = `💞 ${p.name} (${statusLabel})`;
    document.getElementById("modal-desc").textContent =
      `Umur: ${p.age} tahun • Profesi: ${p.job}\nKedekatan: ${p.bond}%`;

    const dateBtn = document.createElement("button");
    dateBtn.className = "choice-btn";
    dateBtn.textContent = `🥂 Kencan / Habiskan Waktu Bareng (${p.bond}% • +10 Kedekatan & +8 Bahagia)`;
    dateBtn.onclick = () => {
      p.bond = clamp(p.bond + 10);
      state.happy = clamp(state.happy + 8);
      addLog(
        `Kamu menghabiskan waktu manis bersama ${p.name}. Kedekatan meningkat menjadi ${p.bond}%.`
      );
      overlay.classList.add("hidden");
      updateUI();
    };
    box.appendChild(dateBtn);

    if (!p.married) {
      const marryBtn = document.createElement("button");
      marryBtn.className = "choice-btn";
      marryBtn.textContent = "💍 Menikah (Butuh Kedekatan ≥ 75%)";
      marryBtn.onclick = () => {
        if (p.bond < 75) {
          addLog(`Kedekatanmu dengan ${p.name} baru ${p.bond}%. Ajak kencan dulu sampai minimal 75% untuk menikah.`);
        } else {
          p.married = true;
          state.happy = clamp(state.happy + 18);
          addLog(`Selamat! Kamu resmi menikah dengan ${p.name}! Kini kalian bisa punya anak bersama.`);
        }
        overlay.classList.add("hidden");
        updateUI();
      };
      box.appendChild(marryBtn);

      const breakBtn = document.createElement("button");
      breakBtn.className = "choice-btn";
      breakBtn.textContent = "💔 Cari Pasangan Lain";
      breakBtn.onclick = () => {
        const oldName = p.name;
        state.partner = generateCandidatePartner();
        addLog(
          `Kamu berpisah baik-baik dengan ${oldName} dan mulai dekat dengan ${state.partner.name} (${state.partner.job}).`
        );
        overlay.classList.add("hidden");
        updateUI();
      };
      box.appendChild(breakBtn);
    }
  }

  const close = document.createElement("button");
  close.className = "choice-btn close-btn";
  close.textContent = "Tutup";
  close.onclick = () => overlay.classList.add("hidden");
  box.appendChild(close);

  overlay.classList.remove("hidden");
}

function getAdoptionFee() {
  const w = state.family && state.family.wealthKey;
  if (w === "konglomerat" || w === "kaya") return ADOPT_FEE_WEALTHY;
  return ADOPT_FEE_STANDARD;
}

function createChildObject(isAdopted) {
  const childGender = Math.random() < 0.5 ? "Laki-laki" : "Perempuan";
  const childFirstName = pickRandom(childGender === "Perempuan" ? CHILD_FEMALE_NAMES : CHILD_MALE_NAMES);
  const surname = state.name.split(" ")[0] || "Pratama";

  return {
    id: `child_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    name: `${childFirstName} ${surname}`,
    gender: childGender,
    age: 0,
    adopted: Boolean(isAdopted),
    bond: 85
  };
}

function openChildrenModal() {
  if (!state.alive) return;
  setModalInput(false);
  applyLatestWealthRanges(state);

  const overlay = document.getElementById("modal-overlay");
  const box = document.getElementById("modal-choices");
  box.innerHTML = "";

  const adoptFee = getAdoptionFee();
  const childSummary =
    state.children.length === 0
      ? "Belum memiliki anak."
      : state.children
          .map(
            (c) =>
              `• ${c.name} (${c.gender === "Perempuan" ? "P" : "L"}, Umur ${c.age} thn${c.adopted ? " • Adopsi" : ""})`
          )
          .join("\n");

  document.getElementById("modal-title").textContent = `👶 Anak & Keluarga (${state.children.length})`;
  document.getElementById("modal-desc").textContent = `${childSummary}`;

  if (state.age >= 20) {
    const bioBtn = document.createElement("button");
    bioBtn.className = "choice-btn";
    bioBtn.textContent = "🍼 Punya Anak Bareng Pasangan (Harus Menikah & Kedekatan ≥ 70%)";
    bioBtn.onclick = () => {
      if (!state.partner || !state.partner.married) {
        addLog("Kamu harus sudah menikah di menu Pasangan sebelum punya anak biologis.");
      } else if (state.partner.bond < 70) {
        addLog(`Kedekatan dengan ${state.partner.name} baru ${state.partner.bond}% (minimal 70% untuk punya anak).`);
      } else if (state.hadBioChildThisYear) {
        addLog("Tahun ini kamu sudah dikaruniai anak. Coba lagi tahun depan ya!");
      } else {
        const baby = createChildObject(false);
        state.children.push(baby);
        state.hadBioChildThisYear = true;
        state.happy = clamp(state.happy + 16);
        addLog(
          `Selamat! Kamu dan ${state.partner.name} dikaruniai anak ${baby.gender.toLowerCase()} bernama ${baby.name}!`
        );
      }
      overlay.classList.add("hidden");
      updateUI();
    };
    box.appendChild(bioBtn);
  }

  if (state.age >= 21) {
    const adoptBtn = document.createElement("button");
    adoptBtn.className = "choice-btn";
    adoptBtn.textContent = `🏡 Adopsi Anak (${formatRupiah(adoptFee)})`;
    adoptBtn.onclick = () => {
      if (state.partner && state.partner.bond < 60) {
        addLog(`Kedekatan dengan pasanganmu baru ${state.partner.bond}% (minimal 60% untuk mengadopsi anak).`);
      } else if (state.money < adoptFee) {
        addLog(`Saldomu belum cukup untuk biaya adopsi sebesar ${formatRupiah(adoptFee)}.`);
      } else {
        state.money -= adoptFee;
        const adoptedChild = createChildObject(true);
        state.children.push(adoptedChild);
        state.happy = clamp(state.happy + 14);
        addLog(
          `Kamu resmi mengadopsi anak ${adoptedChild.gender.toLowerCase()} bernama ${adoptedChild.name} dengan biaya ${formatRupiah(adoptFee)}.`
        );
      }
      overlay.classList.add("hidden");
      updateUI();
    };
    box.appendChild(adoptBtn);
  } else {
    const infoBtn = document.createElement("button");
    infoBtn.className = "choice-btn close-btn";
    infoBtn.textContent = "Punya anak / adopsi terbuka mulai umur 20–21 tahun";
    infoBtn.disabled = true;
    box.appendChild(infoBtn);
  }

  if (state.children.length > 0) {
    const playBtn = document.createElement("button");
    playBtn.className = "choice-btn";
    playBtn.textContent = "🧸 Ajak Anak Main & Belajar (+8 Kebahagiaan • +2 Kecerdasan)";
    playBtn.onclick = () => {
      state.happy = clamp(state.happy + 8);
      state.smart = clamp(state.smart + 2);
      state.children.forEach((c) => {
        c.bond = clamp(c.bond + 6);
      });
      addLog("Kamu meluangkan waktu bermain dan belajar bersama anak-anak di rumah. Suasana hangat banget!");
      overlay.classList.add("hidden");
      updateUI();
    };
    box.appendChild(playBtn);
  }

  const close = document.createElement("button");
  close.className = "choice-btn close-btn";
  close.textContent = "Tutup";
  close.onclick = () => overlay.classList.add("hidden");
  box.appendChild(close);

  overlay.classList.remove("hidden");
}

function openActivityModal() {
  if (!state.alive) return;
  setModalInput(false);
  const overlay = document.getElementById("modal-overlay");
  document.getElementById("modal-title").textContent = "⚡ Aktivitas";
  document.getElementById("modal-desc").textContent = "Pilih kegiatan untuk membentuk gaya hidup & statusmu:";
  const box = document.getElementById("modal-choices");
  box.innerHTML = "";

  const activities = [
    {
      label: "🏃 Olahraga & Pola Makan Sehat (Gratis • +Kesehatan)",
      run: () => {
        state.health += 8;
        state.looks += 3;
        addLog("Kamu rutin olahraga & jaga pola makan. Tubuh terasa jauh lebih bugar!");
      }
    },
    {
      label: "📚 Baca Buku & Belajar Skill (Gratis • +Kecerdasan)",
      run: () => {
        state.smart += 8;
        state.happy -= 2;
        addLog("Kamu menghabiskan waktu belajar hal baru.");
      }
    },
    {
      label: "☕ Nongkrong & Healing (Rp 100.000 • +Kebahagiaan)",
      run: () => {
        if (state.money < 100000) {
          addLog("Uangmu tidak cukup buat nongkrong.");
          return;
        }
        state.money -= 100000;
        state.happy += 12;
        addLog("Kamu healing sejenak melepas penat. Mood naik drastis!");
      }
    }
  ];

  activities.forEach((act) => {
    const btn = document.createElement("button");
    btn.className = "choice-btn";
    btn.textContent = act.label;
    btn.onclick = () => {
      act.run();
      overlay.classList.add("hidden");
      updateUI();
    };
    box.appendChild(btn);
  });

  const close = document.createElement("button");
  close.className = "choice-btn close-btn";
  close.textContent = "Tutup";
  close.onclick = () => overlay.classList.add("hidden");
  box.appendChild(close);

  overlay.classList.remove("hidden");
}

function openCareerModal() {
  if (!state.alive) return;
  setModalInput(false);
  const overlay = document.getElementById("modal-overlay");
  document.getElementById("modal-title").textContent = "💼 Lowongan, Part-Time & DPR";
  document.getElementById("modal-desc").textContent =
    state.age < 14
      ? "Part-time baru terbuka mulai umur 14 tahun (Kasir, Waiters, Barista)."
      : `UMR DKI Jakarta: ${formatRupiah(JAKARTA_UMR_MONTHLY)}/bln • Acuan THP Anggota DPR: ${formatRupiah(DPR_TAKE_HOME_MONTHLY)}/bln.`;
  const box = document.getElementById("modal-choices");
  box.innerHTML = "";

  if (state.age >= 14) {
    JOBS.forEach((job) => {
      const estMonthly = Math.round(job.salary / 12);
      const tag = job.isPartTime ? "Part-Time" : "Full-Time";
      const btn = document.createElement("button");
      btn.className = "choice-btn";
      btn.textContent = `${job.title} [${tag}] (~${formatRupiah(estMonthly)}/bln • Min. ${job.minAge}thn & Cerdas ${job.minSmart}%)`;
      btn.onclick = () => {
        if (state.age < job.minAge || state.smart < job.minSmart) {
          addLog(`Lamaranmu sebagai ${job.title} ditolak karena belum memenuhi syarat umur/kecerdasan.`);
        } else {
          state.job = job.title;
          state.salary = job.salary;
          state.isPartTime = Boolean(job.isPartTime);
          addLog(
            `Selamat! Kamu resmi menjabat sebagai ${job.title} (${tag}).`
          );
        }
        overlay.classList.add("hidden");
        updateUI();
      };
      box.appendChild(btn);
    });
  }

  const close = document.createElement("button");
  close.className = "choice-btn close-btn";
  close.textContent = "Tutup";
  close.onclick = () => overlay.classList.add("hidden");
  box.appendChild(close);

  overlay.classList.remove("hidden");
}

function triggerDeath(reason) {
  state.alive = false;
  state.health = 0;
  state.causeOfDeath = reason;
  updateUI();
  addLog(
    `RIP ${state.name}. Berpulang pada umur ${state.age} tahun (${reason}). Saldo akhir: ${formatRupiah(state.money)}.`
  );

  setModalInput(false);
  const overlay = document.getElementById("modal-overlay");
  document.getElementById("modal-title").textContent = "🪦 Akhir Perjalanan";
  document.getElementById("modal-desc").textContent =
    `${state.name} (${state.gender}) berpulang di usia ${state.age}/${MAX_AGE} tahun.\nPenyebab: ${reason}.\nPekerjaan terakhir: ${state.job} • Saldo: ${formatRupiah(state.money)}.`;
  const box = document.getElementById("modal-choices");
  box.innerHTML = "";

  const restartBtn = document.createElement("button");
  restartBtn.className = "choice-btn";
  restartBtn.textContent = "➕ Tambah Kehidupan Baru";
  restartBtn.onclick = () => {
    overlay.classList.add("hidden");
    openNamePrompt(false);
  };
  box.appendChild(restartBtn);
  overlay.classList.remove("hidden");
}

if (loadGame()) {
  renderSavedTimeline();
  updateUI();
} else {
  saveGame();
  renderSavedTimeline();
  updateUI();
  openNamePrompt(true);
}
