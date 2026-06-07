const $ = document.querySelector.bind(document);
const $$ = document.querySelectorAll.bind(document);

const player    = $('.player');
const heading   = $('.music-name');
const author    = $('.music-author');
const audio     = $('#audio');
const playlist  = $('.song-list');
const progress  = $('#progress');
const timeCur   = $('#time-current');
const timeTotal = $('#time-total');

const app = {
  isPlaying:   false,
  currentIndex: 0,
  isShuffle:   false,
  isRepeat:    false,

  songs: [
    {
      name:   'Chúng ta bấy lâu nay là',
      singer: 'Phạm Quỳnh Anh',
      path:   './assets/music/ChungTaBayLauNayLaLiveSession-PhamQuynhAnhTrungQuanIdol-9422553.mp3',
      image:  './assets/img/ctabaylaunayla.jpg',
    },
    {
      name:   'Vẫn nhớ',
      singer: 'Tuấn Hưng',
      path:   './assets/music/VanNho-TuanHung-4044663.mp3',
      image:  './assets/img/vannho.jpg',
    },
    {
      name:   'Mưa Hồng',
      singer: 'Lê Hiếu',
      path:   './assets/music/MuaHong-LeHieu_8e.mp3',
      image:  './assets/img/muahong.jpg',
    },
    {
      name:   'Em của quá khứ',
      singer: 'Nguyễn Đình Vũ',
      path:   './assets/music/EmCuaQuaKhu-NguyenDinhVu-3803580.mp3',
      image:  './assets/img/emcuaquakhu.jpg',
    },
    {
      name:   'Chúng ta là anh em',
      singer: 'Ngọc Tùng',
      path:   './assets/music/ChungTaLaAnhEm-NgocTurbo-5353358.mp3',
      image:  './assets/img/ctalaanhem.jpg',
    },
  ],

  formatTime(secs) {
    if (isNaN(secs)) return '0:00';
    const m = Math.floor(secs / 60);
    const s = Math.floor(secs % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  },

  render() {
    const html = this.songs.map((song, index) => `
      <div class="song${index === this.currentIndex ? ' active-song' : ''}" data-index="${index}" role="listitem">
        <span class="song-num">${index + 1}</span>
        <i class="song-playing-icon fa-solid fa-music"></i>
        <img src="${song.image}" alt="${song.name}">
        <div class="song-text">
          <h4 class="pl-song-name">${song.name}</h4>
          <div class="pl-singer">${song.singer}</div>
        </div>
        <div class="song-wave" aria-hidden="true">
          <div class="wave-bar"></div>
          <div class="wave-bar"></div>
          <div class="wave-bar"></div>
        </div>
      </div>
    `).join('');
    playlist.innerHTML = html;
  },

  defineProperties() {
    Object.defineProperty(this, 'currentSong', {
      get: () => this.songs[this.currentIndex],
    });
  },

  loadCurrentSong() {
    const img = $('.album-art');
    img.src           = this.currentSong.image;
    heading.textContent = this.currentSong.name;
    author.textContent  = this.currentSong.singer;
    audio.src           = this.currentSong.path;

    // Update active state in playlist
    $$('.song').forEach((el, i) => {
      el.classList.toggle('active-song', i === this.currentIndex);
    });

    // Scroll active song into view
    const activeSong = $('.song.active-song');
    if (activeSong) activeSong.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  },

  nextSong() {
    if (this.isShuffle) {
      let idx;
      do { idx = Math.floor(Math.random() * this.songs.length); }
      while (idx === this.currentIndex && this.songs.length > 1);
      this.currentIndex = idx;
    } else {
      this.currentIndex = (this.currentIndex + 1) % this.songs.length;
    }
  },

  prevSong() {
    this.currentIndex = (this.currentIndex - 1 + this.songs.length) % this.songs.length;
  },

  handlerEvents() {
    const btnPlay   = $('#btn-play');
    const btnPrev   = $('#btn-prev');
    const btnNext   = $('#btn-next');
    const btnShuffle = $('#btn-shuffle');
    const btnRepeat  = $('#btn-repeat');

    btnPlay.onclick = () => {
      this.isPlaying ? audio.pause() : audio.play();
    };

    btnPrev.onclick = () => {
      this.prevSong();
      this.loadCurrentSong();
      this.render();
      audio.play();
    };

    btnNext.onclick = () => {
      this.nextSong();
      this.loadCurrentSong();
      this.render();
      audio.play();
    };

    btnShuffle.onclick = () => {
      this.isShuffle = !this.isShuffle;
      btnShuffle.style.color = this.isShuffle
        ? 'var(--accent-cyan)'
        : '';
    };

    btnRepeat.onclick = () => {
      this.isRepeat = !this.isRepeat;
      btnRepeat.style.color = this.isRepeat
        ? 'var(--accent-cyan)'
        : '';
    };

    audio.onplay = () => {
      this.isPlaying = true;
      player.classList.add('playing');
    };
    audio.onpause = () => {
      this.isPlaying = false;
      player.classList.remove('playing');
    };

    audio.onended = () => {
      if (this.isRepeat) {
        audio.play();
      } else {
        this.nextSong();
        this.loadCurrentSong();
        this.render();
        audio.play();
      }
    };

    audio.ontimeupdate = () => {
      if (!audio.duration) return;
      const pct = Math.floor(audio.currentTime / audio.duration * 100);
      progress.value = pct;
      progress.style.setProperty('--pct', pct + '%');
      timeCur.textContent = this.formatTime(audio.currentTime);
    };

    audio.onloadedmetadata = () => {
      timeTotal.textContent = this.formatTime(audio.duration);
    };

    progress.oninput = (e) => {
      const seek = audio.duration / 100 * e.target.value;
      audio.currentTime = seek;
      progress.style.setProperty('--pct', e.target.value + '%');
    };

    playlist.onclick = (e) => {
      const songNode = e.target.closest('.song');
      if (!songNode) return;
      const idx = parseInt(songNode.dataset.index, 10);
      if (idx === this.currentIndex) {
        this.isPlaying ? audio.pause() : audio.play();
      } else {
        this.currentIndex = idx;
        this.loadCurrentSong();
        this.render();
        audio.play();
      }
    };
  },

  start() {
    this.defineProperties();
    this.handlerEvents();
    this.loadCurrentSong();
    this.render();
  },
};

app.start();
