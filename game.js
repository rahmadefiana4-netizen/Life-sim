const NAMES = ["Raka Pratama", "Nadia Putri", "Dimas Saputra", "Alya Rahma", "Bagas Wijaya"];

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
  logs: []
};

const RANDOM_EVENTS = [
  {
    minAge: 5,
    maxAge: 12,
    title: "Jajan Depan Sekolah",
    desc: "Abang cilok depan SD jualan saus warna merah menyala mencurigakan. Teman-temanmu pada beli.",
    choices: [
      {
        text: "Beli 1 bungkus (Rp 5.000)",
        effect: (s) => {
          s.money -= 5000;
          s.happy += 8;
          s.health -= 6;
          return "Kamu jajan cilok saus merah. Enak banget, tapi malamnya agak mules.";
        }
      },
      {
        text: "Tahan godaan, pulang makan di rumah",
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
        effect: (s) => {
          s.happy += 12;
          s.smart -= 8;
          return "Kamu mabar sampai sore. Seru sih, tapi ketahuan guru BK dan orang tua dipanggil.";
        }
      },
      {
        text: "Tolak, tetap ikut kelas",
        effect: (s) => {
          s.smart += 7;
          s.happy -= 3;
          return "Kamu tetap di kelas dan paham materi ujian minggu depan.";
        }
      }
    ]
  },
  {
    minAge: 18,
    maxAge: 65,
    title: "Tawaran Investasi Kripto Aneh",
    desc: "Kenalan lama tiba-tiba nge-chat nawarin 'proyek cuan 300% seminggu' modal sejuta.",
    choices: [
      {
        text: "Transfer Rp 1.000.000 sekarang!",
        effect: (s) => {
          if (s.money < 1000000) {
            s.happy -= 5;
            return "Saldomu ternyata nggak cukup. Untung nggak jadi ketipu!";
          }
          s.money -= 1000000;
          s.happy -= 20;
          s.smart -= 5;
          return "Besoknya nomor dia langsung centang satu. Uangmu raib dibawa kabur.";
        }
      },
      {
        text: "Blokir nomornya",
        effect: (s) => {
          s.smart += 5;
          return "Kamu langsung blokir dan lanjut kerja seperti biasa. Aman!";
        }
      }
    ]
  },
  {
    minAge: 17,
    maxAge: 70,
    title: "Kena Hujan Deras Pulang Aktivitas",
    desc: "Langit mendadak gelap gulita dan hujan deras turun pas kamu lagi di jalan.",
    choices: [
      {
        text: "Terobos hujan biar cepat sampai",
        effect: (s) => {
          s.health -= 12;
          return "Kamu nekat nerobos hujan dan langsung meriang keesokan harinya.";
        }
      },
      {
        text: "Berteduh sambil ngopi hangat (Rp 15.000)",
        effect: (s) => {
          s.money -= 15000;
          s.happy += 6;
          return "Kamu berteduh dengan tenang sambil nunggu hujan reda.";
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
  return "Rp " + num.toLocaleString("id-ID");
}

function clamp(val) {
  return Math.max(0, Math.min(100, val));
}

function initGame() {
  state = {
    name: NAMES[Math.floor(Math.random() * NAMES.length)],
    age: 0,
    money: 0,
    job: "Bayi",
    salary: 0,
    health: Math.floor(Math.random() * 25) + 75,
    happy: Math.floor(Math.random() * 25) + 75,
    smart: Math.floor(Math.random() * 45) + 40,
    looks: Math.floor(Math.random() * 45) + 45,
    alive: true,
    logs: []
  };
  addLog(`Kamu lahir di Jakarta dengan nama ${state.name}. Perjalanan hidupmu dimulai!`);
  updateUI();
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
  if (state.age < 55) return "💼";
  return "🧓";
}

function updateUI() {
  state.health = clamp(state.health);
  state.happy = clamp(state.happy);
  state.smart = clamp(state.smart);
  state.looks = clamp(state.looks);

  document.getElementById("avatar").textContent = getAvatar();
  document.getElementById("char-name").textContent = state.name;
  document.getElementById("char-job").textContent = `${state.job} • Umur ${state.age} Tahun`;
  document.getElementById("char-money").textContent = formatRupiah(state.money);

  ["health", "happy", "smart", "looks"].forEach((stat) => {
    document.getElementById(`val-${stat}`).textContent = `${state[stat]}%`;
    document.getElementById(`bar-${stat}`).style.width = `${state[stat]}%`;
  });
}

function ageUp() {
  if (!state.alive) {
    initGame();
    document.getElementById("timeline").innerHTML = "";
    addLog(`Kehidupan baru dimulai sebagai ${state.name}!`);
    return;
  }

  state.age += 1;

  // Perubahan fase pendidikan otomatis
  if (state.age === 6 && state.salary === 0) state.job = "Pelajar SD";
  if (state.age === 12 && state.salary === 0) state.job = "Pelajar SMP";
  if (state.age === 15 && state.salary === 0) state.job = "Pelajar SMA";
  if (state.age === 18 && state.salary === 0) state.job = "Pengangguran / Mahasiswa";

  // Gaji & biaya hidup tahunan
  if (state.salary > 0) {
    const netIncome = Math.floor(state.salary * 0.7); // 30% biaya hidup
    state.money += netIncome;
    addLog(`Kamu menerima gaji bersih tahunan sebesar ${formatRupiah(netIncome)} sebagai ${state.job}.`);
  } else if (state.age >= 18) {
    state.money -= 6000000;
    addLog("Biaya hidup tahunan menguras tabunganmu sebesar Rp 6.000.000.");
  } else {
    addLog("Kamu tumbuh setahun lebih dewasa bersama keluarga.");
  }

  // Penurunan alami saat menua
  if (state.age > 45) state.health -= Math.floor(Math.random() * 4) + 1;
  if (state.age > 65) state.health -= Math.floor(Math.random() * 6) + 2;

  // Cek kematian
  if (state.health <= 0 || state.age >= 95) {
    triggerDeath();
    return;
  }

  // Peluang muncul Random Event (65%)
  const eligible = RANDOM_EVENTS.filter((e) => state.age >= e.minAge && state.age <= e.maxAge);
  if (eligible.length > 0 && Math.random() < 0.65) {
    const chosenEvent = eligible[Math.floor(Math.random() * eligible.length)];
    showEventModal(chosenEvent);
  }

  updateUI();
}

function showEventModal(ev) {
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
        triggerDeath();
      } else {
        updateUI();
      }
    };
    box.appendChild(btn);
  });

  overlay.classList.remove("hidden");
}

function openActivityModal() {
  if (!state.alive) return;
  const overlay = document.getElementById("modal-overlay");
  document.getElementById("modal-title").textContent = "⚡ Aktivitas";
  document.getElementById("modal-desc").textContent = "Pilih kegiatan untuk meningkatkan statusmu:";
  const box = document.getElementById("modal-choices");
  box.innerHTML = "";

  const activities = [
    {
      label: "🏃 Jogging & Olahraga (Gratis • +Kesehatan)",
      run: () => {
        state.health += 7;
        state.looks += 3;
        addLog("Kamu rutin olahraga pagi. Badan terasa jauh lebih bugar!");
      }
    },
    {
      label: "📚 Baca Buku & Belajar Coding (Gratis • +Kecerdasan)",
      run: () => {
        state.smart += 8;
        state.happy -= 2;
        addLog("Kamu menghabiskan waktu belajar skill baru.");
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
  const overlay = document.getElementById("modal-overlay");
  document.getElementById("modal-title").textContent = "💼 Lowongan Pekerjaan";
  document.getElementById("modal-desc").textContent =
    state.age < 17
      ? "Kamu masih terlalu muda untuk bekerja formal (minimal umur 17 tahun)."
      : "Pilih pekerjaan yang sesuai dengan umur dan kecerdasanmu:";
  const box = document.getElementById("modal-choices");
  box.innerHTML = "";

  if (state.age >= 17) {
    JOBS.forEach((job) => {
      const btn = document.createElement("button");
      btn.className = "choice-btn";
      btn.textContent = `${job.title} (${formatRupiah(job.salary)}/thn • Min. Cerdas ${job.minSmart}%)`;
      btn.onclick = () => {
        if (state.age < job.minAge || state.smart < job.minSmart) {
          addLog(`Lamaranmu sebagai ${job.title} ditolak karena belum memenuhi syarat.`);
        } else {
          state.job = job.title;
          state.salary = job.salary;
          addLog(`Selamat! Kamu diterima bekerja sebagai ${job.title}!`);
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

function triggerDeath() {
  state.alive = false;
  state.health = 0;
  updateUI();
  addLog(`RIP ${state.name}. Kamu tutup usia pada umur ${state.age} tahun dengan sisa kekayaan ${formatRupiah(state.money)}.`);

  const overlay = document.getElementById("modal-overlay");
  document.getElementById("modal-title").textContent = "🪦 Akhir Perjalanan";
  document.getElementById("modal-desc").textContent = `${state.name} meninggal dunia di usia ${state.age} tahun. Pekerjaan terakhir: ${state.job}. Total harta: ${formatRupiah(state.money)}.`;
  const box = document.getElementById("modal-choices");
  box.innerHTML = "";

  const restartBtn = document.createElement("button");
  restartBtn.className = "choice-btn";
  restartBtn.textContent = "🔄 Mulai Kehidupan Baru";
  restartBtn.onclick = () => {
    overlay.classList.add("hidden");
    document.getElementById("timeline").innerHTML = "";
    initGame();
  };
  box.appendChild(restartBtn);
  overlay.classList.remove("hidden");
}

initGame();
