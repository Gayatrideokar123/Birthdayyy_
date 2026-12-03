// The Unlocked Surprise — all screens run inside one page.
const $ = (id) => document.getElementById(id);
const canvas = $('stars');
const ctx = canvas.getContext('2d');
let starField = [];
function resizeStars() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  starField = Array.from({ length: 110 }, () => ({
    x: Math.random() * canvas.width,
    y: Math.random() * canvas.height,
    r: Math.random() * 1.3 + 0.2,
    a: Math.random(),
    d: Math.random() * 0.008 + 0.002
  }));
}
function drawStars() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  starField.forEach((star) => {
    star.a += star.d;
    if (star.a > 1 || star.a < 0.15) star.d *= -1;
    ctx.fillStyle = `rgba(238,211,151,${star.a})`;
    ctx.beginPath();
    ctx.arc(star.x, star.y, star.r, 0, Math.PI * 2);
    ctx.fill();
  });
  requestAnimationFrame(drawStars);
}
window.addEventListener('resize', resizeStars);
resizeStars();
drawStars();


// Soft floating hearts add a little warmth without interrupting the experience.
const heartField = document.querySelector('.heartfield');
if (heartField) {
  const heartSymbols = ['♡', '♥', 'ღ'];
  for (let i = 0; i < 16; i += 1) {
    const heart = document.createElement('span');
    heart.className = 'floating-heart';
    heart.textContent = heartSymbols[i % heartSymbols.length];
    heart.style.left = `${(i * 37 + 9) % 100}%`;
    heart.style.animationDelay = `${(i % 8) * -2.1}s`;
    heart.style.animationDuration = `${13 + (i % 6) * 2}s`;
    heart.style.fontSize = `${12 + (i % 4) * 7}px`;
    heartField.appendChild(heart);
  }
}

const screens = [...document.querySelectorAll('.screen')];
function show(id) {
  screens.forEach((screen) => screen.classList.toggle('active', screen.id === id));
}

// Play the supplied birthday audio file.
const birthdayAudio = $('birthdayAudio');
let musicPlaying = false;

function updateMusicButton() {
  $('musicToggle').textContent = musicPlaying ? '♫ Pause birthday song' : '♫ Play birthday song';
  $('musicToggle').setAttribute('aria-pressed', String(musicPlaying));
}

async function startMusic() {
  if (musicPlaying) return;
  try {
    // Begin the supplied track at 1:20 every time playback is started.
    birthdayAudio.currentTime = 80;
    await birthdayAudio.play();
    musicPlaying = true;
    updateMusicButton();
  } catch (error) {
    // Playback can be blocked by browser settings; the user can try the button again.
    musicPlaying = false;
    updateMusicButton();
    console.warn('Birthday audio could not start:', error);
  }
}

function stopMusic() {
  birthdayAudio.pause();
  musicPlaying = false;
  updateMusicButton();
}

birthdayAudio.addEventListener('play', () => {
  musicPlaying = true;
  updateMusicButton();
});
birthdayAudio.addEventListener('pause', () => {
  musicPlaying = false;
  updateMusicButton();
});

$('musicToggle').addEventListener('click', () => musicPlaying ? stopMusic() : startMusic());

$('open').addEventListener('click', () => { show('letter'); startMusic(); });
$('begin').addEventListener('click', () => show('intro'));
$('start').addEventListener('click', () => { index = 0; renderQuestion(); show('quiz'); });

const questions = [
  {
    chapter: 'CARE',
    question: "When I am upset but don't tell you, what should you do?",
    answers: [
      'Give me some space and ignore me',
      "Understand me, ask me what's wrong and stay with me",
      'Wait until I tell you myself'
    ],
    correct: 1,
    wrong: "A little part of me hoped you'd choose to understand without me having to explain everything. Sometimes, I just need you to notice and stay. 🥺❤️",
    right: "That's what I need. You don't have to fix everything; just understanding me and staying beside me means more than you know. ❤️"
  },
  {
    chapter: 'BOND',
    question: "If we don't talk for a few days, what does it mean?",
    answers: [
      'Our friendship is getting weaker',
      'Nothing changes; our bond is still the same',
      'We are slowly becoming strangers'
    ],
    correct: 1,
    wrong: "Nooo... 🥺 I hope you never measure our friendship by how often we talk. Even in silence, you'll always matter to me. ❤️",
    right: "Exactly! Distance, busy days or silence can't change a bond that genuinely matters. Some friendships just stay close, no matter what. 🫶"
  },
  {
    chapter: 'TRUST',
    question: "What is one thing I never want to lose?",
    answers: [
      'Our daily conversations',
      'Our friendship and trust',
      'Our silly arguments'
    ],
    correct: 1,
    wrong: "That answer hurt a tiny bit. 🥺 More than conversations or anything else, I never want us to lose the friendship and trust we've built. ❤️",
    right: "You got it. Our friendship and trust are precious to me. I hope we protect this bond through every chapter of life. ❤️"
  }
];
let index = 0;
let unlocked = false;
function renderQuestion() {
  const item = questions[index];
  unlocked = false;
  $('chapter').textContent = `CHAPTER 0${index + 1} / ${item.chapter}`;
  $('fill').style.width = `${((index + 1) / questions.length) * 100}%`;
  $('question').textContent = item.question;
  $('answers').innerHTML = '';
  $('feedback').textContent = '';
  $('feedback').className = 'feedback';
  $('next').classList.add('hidden');
  item.answers.forEach((answer, answerIndex) => {
    const button = document.createElement('button');
    button.className = 'answer';
    button.textContent = answer;
    button.addEventListener('click', () => {
      if (answerIndex === item.correct) {
        unlocked = true;
        [...$('answers').children].forEach((choice) => { choice.disabled = true; });
        button.classList.add('correct');
        $('feedback').textContent = item.right;
        $('feedback').classList.add('good');
        $('next').classList.remove('hidden');
      } else {
        button.classList.add('wrong');
        button.disabled = true;
        $('feedback').textContent = item.wrong;
      }
    });
    $('answers').appendChild(button);
  });
}
$('next').addEventListener('click', () => {
  if (!unlocked) return;
  if (index < questions.length - 1) { index += 1; renderQuestion(); }
  else show('reasons');
});

const revealedReasons = new Set();
document.querySelectorAll('.reason-card').forEach((card, cardIndex) => {
  card.addEventListener('click', () => {
    if (revealedReasons.has(cardIndex)) return;
    revealedReasons.add(cardIndex);
    card.classList.add('opened');
    card.querySelector('.reason-reveal').textContent = card.dataset.reason;
    card.querySelector('small').textContent = 'a note from me';
    card.disabled = true;
    $('reasonProgress').textContent = `${revealedReasons.size} of 3 little notes revealed`;
    if (revealedReasons.size === 3) $('reasonContinue').classList.remove('hidden');
  });
});
$('reasonContinue').addEventListener('click', () => show('notes'));

document.querySelectorAll('.emoji-picks button').forEach((button) => {
  button.addEventListener('click', () => {
    document.querySelectorAll('.emoji-picks button').forEach((item) => item.classList.remove('selected'));
    button.classList.add('selected');
    $('note').innerHTML = `<strong>${button.dataset.title}</strong><span>${button.dataset.note}</span>`;
  });
});
$('finalGo').addEventListener('click', () => show('openwhen'));

const openedLetters = new Set();
document.querySelectorAll('.mini-letter').forEach((letter, letterIndex) => {
  letter.addEventListener('click', () => {
    if (openedLetters.has(letterIndex)) return;
    openedLetters.add(letterIndex);
    letter.classList.add('opened');
    letter.querySelector('small').textContent = 'a little reminder from me';
    letter.querySelector('.letter-content').textContent = letter.dataset.message;
    $('letterProgress').textContent = `${openedLetters.size} of 3 letters opened`;
    if (openedLetters.size === 3) $('lettersContinue').classList.remove('hidden');
  });
});
$('lettersContinue').addEventListener('click', () => {
  show('count');
  let count = 3;
  $('number').textContent = count;
  const timer = window.setInterval(() => {
    count -= 1;
    if (count > 0) $('number').textContent = count;
    else {
      window.clearInterval(timer);
      show('final');
      createConfetti();
    }
  }, 900);
});
function createConfetti() {
  const layer = $('confetti');
  layer.innerHTML = '';
  for (let i = 0; i < 55; i += 1) {
    const piece = document.createElement('i');
    piece.className = 'piece';
    piece.style.left = `${Math.random() * 100}%`;
    piece.style.animationDelay = `${Math.random()}s`;
    layer.appendChild(piece);
  }
}
$('secret').addEventListener('click', () => $('secretText').classList.remove('hidden'));
$('replay').addEventListener('click', () => {
  index = 0;
  $('secretText').classList.add('hidden');
  $('note').innerHTML = '<strong>Pick any emoji above</strong><span>Your personal message will appear here…</span>';
  document.querySelectorAll('.emoji-picks button').forEach((button) => button.classList.remove('selected'));
  revealedReasons.clear();
  document.querySelectorAll('.reason-card').forEach((card) => { card.classList.remove('opened'); card.disabled = false; card.querySelector('.reason-reveal').textContent = ''; card.querySelector('small').textContent = 'tap to reveal'; });
  $('reasonProgress').textContent = '0 of 3 little notes revealed';
  $('reasonContinue').classList.add('hidden');
  openedLetters.clear();
  document.querySelectorAll('.mini-letter').forEach((letter) => { letter.classList.remove('opened'); letter.disabled = false; letter.querySelector('small').textContent = 'open this letter'; letter.querySelector('.letter-content').textContent = ''; });
  $('letterProgress').textContent = '0 of 3 letters opened';
  $('lettersContinue').classList.add('hidden');
  $('confetti').innerHTML = '';
  show('home');
});
