const $ = document.querySelector.bind(document);

const player   = $('.player');
const heading  = $('.music-name');
const author   = $('.music-author');
const audio    = $('#audio');
const playlist = $('.song-list');
const playBtn  = $('.play-btn');
const progress = $('#progress');

const app = {
  isPlaying: false,
  currentIndex: 0,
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

  render: function () {
    const htmls = this.songs.map((song, index) => {
      const active = index === this.currentIndex;
      return `
        <div class="song ${active ? 'active' : ''}" data-index="${index}">
          <img src="${song.image}" alt="${song.name}">
          <div class="song-text">
            <h4 class="pl-song-name">${song.name}</h4>
            <div class="pl-singer">${song.singer}</div>
          </div>
          <span class="song-number">${active ? '<i class="fa-solid fa-music"></i>' : index + 1}</span>
        </div>
      `;
    });
    playlist.innerHTML = htmls.join('');
  },

  defineProperties: function () {
    Object.defineProperty(this, 'currentSong', {
      get: function () {
        return this.songs[this.currentIndex];
      },
    });
  },

  updateActiveSong: function () {
    document.querySelectorAll('.song').forEach((el, i) => {
      const active = i === this.currentIndex;
      el.classList.toggle('active', active);
      const numEl = el.querySelector('.song-number');
      if (numEl) {
        numEl.innerHTML = active ? '<i class="fa-solid fa-music"></i>' : i + 1;
      }
    });
  },

  handlerEvents: function () {
    const _this = this;

    playBtn.onclick = function () {
      if (_this.isPlaying) {
        audio.pause();
      } else {
        audio.play();
      }
    };

    audio.onplay = function () {
      _this.isPlaying = true;
      player.classList.add('playing');
    };

    audio.onpause = function () {
      _this.isPlaying = false;
      player.classList.remove('playing');
    };

    audio.ontimeupdate = function () {
      if (audio.duration) {
        const pct = Math.floor(audio.currentTime / audio.duration * 100);
        progress.value = pct;
        progress.style.background =
          `linear-gradient(to right, #43e5f7 ${pct}%, rgba(255,255,255,0.1) ${pct}%)`;

        const ctEl = document.getElementById('currentTime');
        const ttEl = document.getElementById('totalTime');
        if (ctEl) ctEl.textContent = formatTime(audio.currentTime);
        if (ttEl) ttEl.textContent = formatTime(audio.duration);
      }
    };

    progress.onchange = function (e) {
      const pct = e.target.value;
      audio.currentTime = audio.duration / 100 * pct;
      progress.style.background =
        `linear-gradient(to right, #43e5f7 ${pct}%, rgba(255,255,255,0.1) ${pct}%)`;
    };

    const volumeEl = document.getElementById('volume');
    if (volumeEl) {
      audio.volume = 0.7;
      volumeEl.style.background =
        'linear-gradient(to right, #43e5f7 70%, rgba(255,255,255,0.1) 70%)';
      volumeEl.oninput = function () {
        audio.volume = this.value / 100;
        this.style.background =
          `linear-gradient(to right, #43e5f7 ${this.value}%, rgba(255,255,255,0.1) ${this.value}%)`;
      };
    }

    const nextBtn = document.getElementById('btnNext');
    const prevBtn = document.getElementById('btnPrev');

    if (nextBtn) {
      nextBtn.onclick = function () {
        _this.currentIndex = (_this.currentIndex + 1) % _this.songs.length;
        _this.loadCurrentSong();
        audio.play();
      };
    }

    if (prevBtn) {
      prevBtn.onclick = function () {
        _this.currentIndex =
          (_this.currentIndex - 1 + _this.songs.length) % _this.songs.length;
        _this.loadCurrentSong();
        audio.play();
      };
    }

    audio.onended = function () {
      _this.currentIndex = (_this.currentIndex + 1) % _this.songs.length;
      _this.loadCurrentSong();
      audio.play();
    };

    playlist.onclick = function (e) {
      const songNode = e.target.closest('.song');
      if (songNode) {
        _this.currentIndex = parseInt(songNode.dataset.index);
        _this.loadCurrentSong();
        audio.play();
      }
    };
  },

  loadCurrentSong: function () {
    const albumImg = $('.album-img');
    if (albumImg) albumImg.src = this.currentSong.image;

    heading.textContent = this.currentSong.name;
    author.textContent  = this.currentSong.singer;
    audio.src = this.currentSong.path;

    const songNameEl = $('.song-name');
    if (songNameEl) {
      songNameEl.textContent = `Lời bài hát: ${this.currentSong.name}`;
    }
    const singerEl = $('.singer');
    if (singerEl) {
      singerEl.textContent = `Ca sĩ: ${this.currentSong.singer}`;
    }

    const ctEl = document.getElementById('currentTime');
    const ttEl = document.getElementById('totalTime');
    if (ctEl) ctEl.textContent = '0:00';
    if (ttEl) ttEl.textContent = '0:00';

    progress.value = 0;
    progress.style.background = 'rgba(255,255,255,0.1)';

    this.updateActiveSong();
  },

  start: function () {
    this.defineProperties();
    this.handlerEvents();
    this.loadCurrentSong();
    this.render();
  },
};

function formatTime(seconds) {
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return m + ':' + (s < 10 ? '0' : '') + s;
}

app.start();
