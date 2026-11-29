const STORAGE_KEY_MULTI = "lifesim_id_multi_lives_v1";
const STORAGE_KEY_LEGACY = "lifesim_id_save_v1";

const MALE_NAMES = ["Raka Pratama", "Dimas Saputra", "Bagas Wijaya", "Fajar Ramadhan", "Ardiansyah"];
const FEMALE_NAMES = ["Nadia Putri", "Alya Rahma", "Salsa Maharani", "Kirana Dewi", "Zahra Amalia"];
const DAD_NAMES = ["Budi Santoso", "Hendra Wijaya", "Agus Pratama", "Dedi Kurniawan", "Irwan Gunawan"];
const MOM_NAMES = ["Siti Rahmawati", "Ratna Sari", "Wulan Anggraini", "Dewi Lestari", "Yanti Kusuma"];

const MAX_AGE = 150;
const MIN_MONEY_BOND = 65;

const JAKARTA_UMR_MONTHLY = 5396761;
const PART_TIME_RATIO = 0.4;

// Acuan take home pay bulanan Anggota DPR RI setelah evaluasi & pemangkasan tunjangan
const DPR_TAKE_HOME_MONTHLY = 65595730;

const KONGLOMERAT_MIN_ASK = 11750000;
const KONGLOMERAT_MAX_ASK = 32999999;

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
    } else if (state.
