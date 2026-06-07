const $ = document.querySelector.bind(document);
const $$ = document.querySelectorAll.bind(document);

const player = $('#player');
const musicName = $('#musicName');
const musicAuthor = $('#musicAuthor');
const albumImg = $('#albumImg');
const audio = $('#audio');
const playlist = $('#songList');
const playBtn = $('#playBtn');
const playIcon = $('#playIcon');
const pauseIcon = $('#pauseIcon');
const prevBtn = $('#prevBtn');
const nextBtn = $('#nextBtn');
const progress = $('#progress');
const volume = $('#volume');
const currentTimeEl = $('#currentTime');
const totalTimeEl = $('#totalTime');

const app = {
  isPlaying: false,
  currentIndex: 0,
  songs: [
    {
      name: "Chúng ta bấy lâu nay là",
      singer: "Phạm Quỳnh Anh",
      path: "./assets/music/ChungTaBayLauNayLaLiveSession-PhamQuynhAnhTrungQuanIdol-9422553.mp3",
      image: "./assets/img/ctabaylaunayla.jpg",
    },
    {
      name: "Vẫn nhớ",
      singer: "Tuấn Hưng",
      path: "./assets/music/VanNho-TuanHung-4044663.mp3",
      image: "./assets/img/vannho.jpg",
    },
    {
      name: "Mưa Hồng",
      singer: "Lê Hiếu",
      path: "./assets/music/MuaHong-LeHieu_8e.mp3",
      image: "./assets/img/muahong.jpg",
    },
    {
      name: "Em của quá khứ",
      singer: "Nguyễn Đình Vũ",
      path: "./assets/music/EmCuaQuaKhu-NguyenDinhVu-3803580.mp3",
      image: "./assets/img/emcuaquakhu.jpg",
    },
    {
      name: "Chúng ta là anh em",
      singer: "Ngọc Tùng",
      path: "./assets/music/ChungTaLaAnhEm-NgocTurbo-5353358.mp3",
      image: "./assets/img/ctalaanhem.jpg",
    },
  ],

  render: function () {
    const htmls = this.songs.map((song, index) => `
      <div class="song${index === this.currentIndex ? ' active' : ''}" data-index="${index}">
        <div class="song-thumb">
          <img src="${song.image}" alt="${song.name}">
          <div class="song-play-indicator">
            <i class="fa-solid fa-${index === this.currentIndex && this.isPlaying ? 'pause' : 'play'}"></i>
          </div>
        </div>
        <div class="song-details">
          <h4 class="pl-song-name">${song.name}</h4>
          <div class="pl-singer">${song.singer}</div>
        </div>
        <div class="eq-bars">
          <span></span><span></span><span></span><span></span>
        </div>
        <div class="song-idx">${index + 1}</div>
      </div>
    `);
    playlist.innerHTML = htmls.join('');
    this.highlightActive();
  },

  highlightActive: function () {
    const songs = $$('.song');
    songs.forEach((el, i) => {
      el.classList.toggle('active', i === this.currentIndex);
      el.classList.toggle('playing', i === this.currentIndex && this.isPlaying);
      const icon = el.querySelector('.song-play-indicator i');
      if (icon) {
        icon.className = `fa-solid fa-${i === this.currentIndex && this.isPlaying ? 'pause' : 'play'}`;
      }
    });
    // Scroll active song into view
    const activeEl = playlist.querySelector('.song.active');
    if (activeEl) activeEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  },

  defineProperties: function () {
    Object.defineProperty(this, 'currentSong', {
      get: () => this.songs[this.currentIndex],
    });
  },

  formatTime: function (seconds) {
    if (isNaN(seconds)) return '0:00';
    const m = Math.floor(seconds / 60);
    const s = Math.floor(seconds % 60);
    return `${m}:${s.toString().padStart(2, '0')}`;
  },

  loadCurrentSong: function () {
    musicName.textContent = this.currentSong.name;
    musicAuthor.textContent = this.currentSong.singer;
    albumImg.src = this.currentSong.image;
    audio.src = this.currentSong.path;
    audio.volume = volume.value / 100;
    currentTimeEl.textContent = '0:00';
    totalTimeEl.textContent = '0:00';
    progress.value = 0;
    this.highlightActive();
  },

  handlerEvents: function () {
    // Play/Pause
    playBtn.onclick = () => {
      if (this.isPlaying) audio.pause();
      else audio.play();
    };

    audio.onplay = () => {
      this.isPlaying = true;
      player.classList.add('playing');
      playIcon.style.display = 'none';
      pauseIcon.style.display = '';
      this.highlightActive();
    };

    audio.onpause = () => {
      this.isPlaying = false;
      player.classList.remove('playing');
      playIcon.style.display = '';
      pauseIcon.style.display = 'none';
      this.highlightActive();
    };

    audio.onended = () => {
      this.currentIndex = (this.currentIndex + 1) % this.songs.length;
      this.loadCurrentSong();
      audio.play();
    };

    audio.ontimeupdate = () => {
      if (audio.duration) {
        const pct = (audio.currentTime / audio.duration) * 100;
        progress.value = pct;
        currentTimeEl.textContent = this.formatTime(audio.currentTime);
      }
    };

    audio.onloadedmetadata = () => {
      totalTimeEl.textContent = this.formatTime(audio.duration);
    };

    progress.oninput = (e) => {
      audio.currentTime = (audio.duration / 100) * e.target.value;
    };

    volume.oninput = (e) => {
      audio.volume = e.target.value / 100;
    };

    // Previous
    prevBtn.onclick = () => {
      this.currentIndex = (this.currentIndex - 1 + this.songs.length) % this.songs.length;
      this.loadCurrentSong();
      if (this.isPlaying) audio.play();
    };

    // Next
    nextBtn.onclick = () => {
      this.currentIndex = (this.currentIndex + 1) % this.songs.length;
      this.loadCurrentSong();
      if (this.isPlaying) audio.play();
    };

    // Click song in playlist
    playlist.onclick = (e) => {
      const songNode = e.target.closest('.song');
      if (!songNode) return;
      const idx = parseInt(songNode.dataset.index);
      if (idx === this.currentIndex) {
        if (this.isPlaying) audio.pause();
        else audio.play();
      } else {
        this.currentIndex = idx;
        this.loadCurrentSong();
        audio.play();
      }
    };
  },

  start: function () {
    this.defineProperties();
    this.handlerEvents();
    this.loadCurrentSong();
    this.render();
  },
};

app.start();
