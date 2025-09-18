// ========== Data ==========
const songs = [
  {
    title: "Jugular Jugular",
    artist: "Lawrence Oyor ft Gaise Baba",
    src: "assets/songs/Lawrence_Oyor_-_Jugular_Jugular_CeeNaija.com_.mp3",
    cover: "assets/cover/jugular.jpeg",
    duration: 0
  },
  {
    title: "No turning Back",
    artist: "Gaise Baba ft Lawrence Oyor",
    src: "assets/songs/no turning back.crdownload",
    cover: "assets/cover/download (2).jpeg",
    duration: 0
  },
  {
    title: "Judah",
    artist: "Dunsin Oyekan",
    src: "assets/songs/Dunsin_Oyekan_-_Judah_CeeNaija.com_.mp3",
    cover: "assets/cover/download (3).jpeg",
    duration: 0
  },
  {
    title: "Omo Baba",
    artist: "SOP",
    src: "assets/songs/Spirit_Of_Prophecy_-_Omo_Baba_Lemi_Se_Gospelhome.com.ng.mp3",
    cover: "assets/cover/download (4).jpeg",
    duration: 0
  },
  {
    title: "Alignment Chant",
    artist: "Lawrence Oyor",
    src: "assets/songs/Lawrence-Oyor-Alignment-Chant-EP-(CeeNaija.com).mp3",
    cover: "assets/cover/download (8).jpeg",
    duration: 0
  },
  {
    title: "Praise the Lord",
    artist: "Elevation Worship",
    src: "assets/songs/Elevation-Worship-Praise-audio.mp3",
    cover: "assets/cover/download (7).jpeg",
    duration: 0
  },
  {
    title: "Isi Gini",
    artist: "Bidemi Olaoba",
    src: "assets/songs/mi o gbo pa.mp3",
    cover: "assets/cover/images (2).jpeg",
    duration: 0
  },
  {
    title: "We will  be Many",
    artist: "Sound of Salem",
    src: "assets/songs/Sound-Of-Salem-We-Will-Be-Many-feat-Lawrence-Oyor-Moses-Akoh-(Vistanaij.com).mp3",
    cover: "assets/cover/download (6).jpeg",
    duration: 0
  },
  {
    title: "Dance Anyhow",
    artist: "Judikay",
    src: "assets/songs/Judikay - Dance Anyhow (Audio Only).mp3",
    cover: "assets/cover/images (1).jpeg",
    duration: 0
  },
  {
    title: "Agalio",
    artist: "Pasror Emmanuel Iren",
    src: "assets/songs/agalio.mp3",
    cover: "assets/cover/download (5).jpeg",
    duration: 0
  }
];

// ========== Elements ==========
const audio = document.getElementById("audio");
const cover = document.getElementById("cover");
const titleEl = document.getElementById("title");
const artistEl = document.getElementById("artist");

const playBtn = document.getElementById("playBtn");
const prevBtn = document.getElementById("prevBtn");
const nextBtn = document.getElementById("nextBtn");

const progress = document.getElementById("progress");
const currentTimeEl = document.getElementById("currentTime");
const durationEl = document.getElementById("duration");

const volume = document.getElementById("volume");
const muteBtn = document.getElementById("muteBtn");

const playlistEl = document.getElementById("playlist");
const autoplayToggle = document.getElementById("autoplayToggle");

// ========== State ==========
let index = 0;
let isPlaying = false;
let wasMutedVolume = 1;

// ========== Utils ==========
function fmtTime(sec) {
  if (!isFinite(sec)) return "0:00";
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s.toString().padStart(2, "0")}`;
}

function setButtonIcon() {
  playBtn.textContent = isPlaying ? "⏸️" : "▶️";
}

// ========== Player Core ==========
function loadTrack(i) {
  index = (i + songs.length) % songs.length;
  const track = songs[index];
  audio.src = track.src;
  cover.src = track.cover;
  titleEl.textContent = track.title;
  artistEl.textContent = track.artist;

  // update playlist active state
  [...playlistEl.children].forEach((child, idx) => {
    child.classList.toggle("active", idx === index);
  });

  audio.load();
}

function play() { audio.play().then(() => { isPlaying = true; setButtonIcon(); }).catch(() => { }); }
function pause() { audio.pause(); isPlaying = false; setButtonIcon(); }

function playToggle() { isPlaying ? pause() : play(); }
function next() { loadTrack(index + 1); play(); }
function prev() { loadTrack(index - 1); play(); }

// ========== Progress / Volume ==========
audio.addEventListener("timeupdate", () => {
  const { currentTime, duration } = audio;
  progress.value = duration ? (currentTime / duration) * 100 : 0;
  currentTimeEl.textContent = fmtTime(currentTime);
});

audio.addEventListener("loadedmetadata", () => {
  durationEl.textContent = fmtTime(audio.duration);
});

progress.addEventListener("input", () => {
  if (isFinite(audio.duration)) {
    audio.currentTime = (progress.value / 100) * audio.duration;
  }
});

volume.addEventListener("input", () => {
  audio.volume = Number(volume.value);
  audio.muted = audio.volume === 0;
  muteBtn.textContent = audio.muted ? "🔇" : "🔊";
});

muteBtn.addEventListener("click", () => {
  if (audio.muted || audio.volume === 0) {
    audio.muted = false;
    audio.volume = wasMutedVolume || 1;
    volume.value = audio.volume;
    muteBtn.textContent = "🔊";
  } else {
    wasMutedVolume = audio.volume;
    audio.muted = true;
    audio.volume = 0;
    volume.value = 0;
    muteBtn.textContent = "🔇";
  }
});

// ========== Autoplay & End ==========
audio.addEventListener("ended", () => {
  if (autoplayToggle.checked) {
    next();
  } else {
    isPlaying = false;
    setButtonIcon();
  }
});

// ========== Playlist Rendering ==========
function renderPlaylist() {
  playlistEl.innerHTML = "";
  songs.forEach((s, i) => {
    const row = document.createElement("div");
    row.className = "track";
    row.innerHTML = `
      <img class="cover-sm" src="${s.cover}" alt="Cover of ${s.title}"/>
      <div class="info">
        <p class="name">${i + 1}. ${s.title}</p>
        <p class="by">${s.artist}</p>
      </div>
      <div class="dur" id="dur-${i}">--:--</div>
    `;
    row.addEventListener("click", () => { loadTrack(i); play(); });
    playlistEl.appendChild(row);

    // Preload metadata to show duration in list (optional, light fetch)
    const probe = new Audio();
    probe.src = s.src;
    probe.preload = "metadata";
    probe.addEventListener("loadedmetadata", () => {
      const d = fmtTime(probe.duration);
      const cell = document.getElementById(`dur-${i}`);
      if (cell) cell.textContent = d;
      songs[i].duration = probe.duration;
    }, { once: true });
  });
}

// ========== Keyboard Shortcuts ==========
document.addEventListener("keydown", (e) => {
  // avoid when typing in inputs
  if (["INPUT", "TEXTAREA"].includes(document.activeElement.tagName)) return;
  if (e.code === "Space") { e.preventDefault(); playToggle(); }
  if (e.key === "ArrowRight") { audio.currentTime = Math.min(audio.currentTime + 5, audio.duration || Infinity); }
  if (e.key === "ArrowLeft") { audio.currentTime = Math.max(audio.currentTime - 5, 0); }
  if (e.key === "ArrowUp") { audio.volume = Math.min(1, audio.volume + 0.05); volume.value = audio.volume; }
  if (e.key === "ArrowDown") { audio.volume = Math.max(0, audio.volume - 0.05); volume.value = audio.volume; }
  if (e.key.toLowerCase() === "n") { next(); }
  if (e.key.toLowerCase() === "p") { prev(); }
});

// ========== Wire up buttons ==========
playBtn.addEventListener("click", playToggle);
nextBtn.addEventListener("click", next);
prevBtn.addEventListener("click", prev);

// ========== Boot ==========
renderPlaylist();
loadTrack(0);
setButtonIcon();
