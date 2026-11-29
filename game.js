const NAMES = ["Raka Pratama", "Nadia Putri", "Dimas Saputra", "Alya Rahma", "Bagas Wijaya"];
const DAD_NAMES = ["Budi Santoso", "Hendra Wijaya", "Agus Pratama", "Dedi Kurniawan", "Irwan Gunawan"];
const MOM_NAMES = ["Siti Rahmawati", "Ratna Sari", "Wulan Anggraini", "Dewi Lestari", "Yanti Kusuma"];
const MAX_AGE = 150;
const MIN_MONEY_BOND = 65;

const WEALTH_TIERS = [
  {
    key: "pas-pasan",
    label: "Pas-pasan",
    allowanceBase: 250000,
    dadJob: "Sopir & Pekerja Lepas",
    momJob: "Pedagang Rumahan",
    chanceWeight: 35
  },
  {
    key: "menengah",
    label: "Menengah",
    allowanceBase: 1000000,
    dadJob: "Karyawan Swasta",
    momJob: "Guru / Pegawai Kantoran",
    chanceWeight: 45
  },
  {
    key: "kaya",
    label: "Orang Kaya",
    allowanceBase: 5000000,
    dadJob: "Pengusaha / Direktur",
    momJob: "Investor / Pemilik Bisnis",
    chanceWeight: 20
  }
];

let state = {
  name: "",
  age: 0,
  money: 0,
  job: "Bayi",
  salary: 0,
  health: 85,
  happy: 80,
  smart: 55,
  looks: 65,
  alive: true,
  causeOfDeath: "",
  logs: [],
  family: {
    wealthKey: "menengah",
    wealthLabel: "Menengah",
    allowanceBase: 1000000,
    father: {
      name: "",
      role: "Ayah",
      job: "",
      bond: 70,
      alive: true,
      askedThisYear: false
    },
    mother: {
      name: "",
      role: "Ibu",
      job: "",
      bond: 75,
      alive: true,
      askedThisYear: false
    }
  }
};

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
  { title: "Barista Paruh Waktu", minAge: 17, minSmart: 30, salary: 36000000 },
  { title: "Admin Online Shop", minAge: 18, minSmart: 45, salary: 54000000 },
  { title: "Staff IT / Web Developer", minAge: 21, minSmart: 70, salary: 108000000 },
  { title: "Manajer Proyek", minAge: 25, minSmart: 85, salary: 180000000 }
];

function formatRupiah(num) {
  return "Rp " + Math.max(0, Math.floor(num)).toLocaleString("id-ID");
}

function clamp(val) {
  return Math.max(0, Math.min(100, val));
}

function pickRandom(list) {
  return list[Math.floor(Math.random() * list.length)];
}

function pickWealthTier() {
  const roll = Math.random() * 100;
  let cumulative = 0;
  for (const tier of WEALTH_TIERS) {
    cumulative += tier.chanceWeight;
    if (roll <= cumulative) return tier;
  }
  return WEALTH_TIERS[1];
}

function setModalInput(visible, placeholder = "Ketik nama karaktermu...") {
  const wrap = document.getElementById("modal-input-wrap");
  const input = document.getElementById("custom-name-input");
  if (!wrap || !input) return;
  wrap.style.display = visible ? "block" : "none";
  input.value = "";
  input.placeholder = placeholder;
}

function startNewLife(customName = "") {
  const cleanName = customName.trim();
  const chosenName = cleanName || pickRandom(NAMES);
  const tier = pickWealthTier();
  const dadName = pickRandom(DAD_NAMES);
  const momName = pickRandom(MOM_NAMES);

  const initialBondDad = Math.floor(Math.random() * 26) + 55; // 55-80%
  const initialBondMom = Math.floor(Math.random() * 26) + 60; // 60-85%

  state = {
    name: chosenName,
    age: 0,
    money: 0,
    job: "Bayi",
    salary: 0,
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
      allowanceBase: tier.allowanceBase,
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

  document.getElementById("timeline").innerHTML = "";
  addLog(
    `Kamu lahir sebagai ${state.name} dari keluarga ${tier.label}. Ayahmu ${dadName} (${tier.dadJob}) dan Ibumu ${momName} (${tier.momJob}).`
  );
  updateUI();
}

function openNamePrompt(isFirstStart = false) {
  const overlay = document.getElementById("modal-overlay");
  document.getElementById("modal-title").textContent = isFirstStart
    ? "✨ Mulai Kehidupan Baru"
    : "🔄 Kehidupan Baru — Custom Nama";
  document.getElementById("modal-desc").textContent =
    "Bebas ketik nama karaktermu sendiri! Latar belakang keluarga & orang tua akan diacak otomatis saat lahir.";
  setModalInput(true, "Contoh: warga62, Nala, Kucing Oren...");

  const box = document.getElementById("modal-choices");
  box.innerHTML = "";

  const startBtn = document.createElement("button");
  startBtn.className = "choice-btn";
  startBtn.textContent = "🚀 Mulai Hidup Sekarang";
  startBtn.onclick = () => {
    const val = document.getElementById("custom-name-input").value;
    setModalInput(false);
    overlay.classList.add("hidden");
    startNewLife(val);
  };
  box.appendChild(startBtn);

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
}

function getAvatar() {
  if (!state.alive) return "🪦";
  if (state.age < 5) return "👶";
  if (state.age < 13) return "🧒";
  if (state.age < 20) return "🧑";
  if (state.age < 60) return "💼";
  if (state.age < 100) return "🧓";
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
}

function ageUp() {
  if (!state.alive) {
    openNamePrompt(false);
    return;
  }

  state.age += 1;
  state.family.father.askedThisYear = false;
  state.family.mother.askedThisYear = false;

  // Perubahan fase pendidikan & pensiun otomatis
  if (state.age === 6 && state.salary === 0) state.job = "Pelajar SD";
  if (state.age === 12 && state.salary === 0) state.job = "Pelajar SMP";
  if (state.age === 15 && state.salary === 0) state.job = "Pelajar SMA";
  if (state.age === 18 && state.salary === 0) state.job = "Pengangguran / Mahasiswa";
  if (state.age === 65 && state.salary > 0) {
    state.job = "Pensiunan";
    state.salary = 0;
    addLog("Kamu memasuki masa pensiun dan menikmati hari tua.");
  }

  // Gaji & biaya hidup tahunan
  if (state.salary > 0) {
    const netIncome = Math.floor(state.salary * 0.7);
    state.money += netIncome;
    addLog(`Kamu menerima gaji bersih tahunan sebesar ${formatRupiah(netIncome)} sebagai ${state.job}.`);
  } else if (state.age >= 18) {
    state.money -= 6000000;
    addLog("Biaya hidup tahunan menguras tabunganmu sebesar Rp 6.000.000.");
  } else {
    addLog("Kamu tumbuh setahun lebih dewasa bersama keluarga.");
  }

  // Peluang orang tua menua / berpulang saat usia sangat lanjut
  if (state.age >= 65) {
    [state.family.father, state.family.mother].forEach((parent) => {
      if (parent.alive && Math.random() < 0.06) {
        parent.alive = false;
        state.happy -= 15;
        addLog(`${parent.role}mu, ${parent.name}, telah berpulang di usia lanjut.`);
      }
    });
  }

  // Efek gaya hidup & penuaan bertahap hingga batas maksimal 150 tahun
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

  // Cek kondisi meninggal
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

  // Peluang muncul Random Event (68%)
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
  const father = f.father;
  const mother = f.mother;

  const overlay = document.getElementById("modal-overlay");
  document.getElementById("modal-title").textContent = `👨‍👩‍👧 Keluarga (${f.wealthLabel})`;
  document.getElementById("modal-desc").textContent =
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

      const multiplier = 0.7 + Math.random() * 0.6; // 0.7x - 1.3x dari basis ekonomi keluarga
      const amount = Math.round((f.allowanceBase * multiplier) / 1000) * 1000;
      p.askedThisYear = true;
      p.bond = clamp(p.bond - 3);
      state.money += amount;
      state.happy = clamp(state.happy + 5);

      addLog(
        `${p.role} (${p.name}) memberi uang sebesar ${formatRupiah(amount)} karena kedekatan kalian ${p.bond + 3}%.`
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
  document.getElementById("modal-title").textContent = "💼 Lowongan Pekerjaan";
  document.getElementById("modal-desc").textContent =
    state.age < 17
      ? "Kamu masih t
