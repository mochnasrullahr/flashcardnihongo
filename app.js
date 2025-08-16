const flashcardEl = document.querySelector('.flashcard');
const frontSide = flashcardEl.querySelector('.front');
const backSide = flashcardEl.querySelector('.back');

const frontKanji = frontSide.querySelector('.kanji');
const frontHiragana = frontSide.querySelector('.hiragana');
const frontRomaji = frontSide.querySelector('.romaji');
const frontDefinition = frontSide.querySelector('.definition');

const backKanji = backSide.querySelector('.kanji');
const backHiragana = backSide.querySelector('.hiragana');
const backRomaji = backSide.querySelector('.romaji');
const backDefinition = backSide.querySelector('.definition');

const searchInput = document.querySelector('.search-input');
const filterSelect = document.querySelector('.filter-select');
const progressIndicator = document.querySelector('.progress-indicator');

const prevBtn = document.querySelector('.prev-btn');
const nextBtn = document.querySelector('.next-btn');
const flipBtn = document.querySelector('.flip-btn');
const shuffleBtn = document.querySelector('.shuffle-btn');

const toggleFrontEls = document.querySelectorAll('.toggle-info-front');
const toggleBackEls = document.querySelectorAll('.toggle-info-back');

let cards = [];
let filteredCards = [];
let currentIndex = 0;
let isFlipped = false;

async function loadAllData() {
  const files = [
    'data/xGmini01_verb_seeds.json',
    'data/xGmini02_simple_partikel_ekspresi_seeds.json',
    'data/xGmini03_noun_seeds.json',
    'data/xGmini04_adjective_seeds.json',
    'data/xGmini05_adverbs_seeds.json',
    'data/xGmini06_time_seeds.json',
    'data/xGmini07_numeral_seeds.json',
    'data/xGmini08_counters_seeds.json',
    'data/xGmini09_grammar_forms_seeds.json'
  ];
  let allData = [];
  for (const file of files) {
    try {
      const res = await fetch(file);
      const data = await res.json();
      allData = allData.concat(data);
    } catch {
      console.warn(`Gagal load file ${file}`);
    }
  }
  return allData;
}

function populateFilterOptions() {
  // Dapat part_of_speech unik dari semua cards
  const posSet = new Set(cards.map(c => c.part_of_speech).filter(Boolean));
  // Kosongkan dulu filter select (kecuali opsi "Semua")
  while (filterSelect.options.length > 1) {
    filterSelect.remove(1);
  }
  // Tambah option unik selain "all"
  Array.from(posSet).sort().forEach(pos => {
    const opt = document.createElement('option');
    opt.value = pos;
    opt.textContent = pos.charAt(0).toUpperCase() + pos.slice(1);
    filterSelect.appendChild(opt);
  });
}

function renderCard(index) {
  if (filteredCards.length === 0) {
    frontKanji.textContent = backKanji.textContent = '';
    frontHiragana.textContent = backHiragana.textContent = 'Tidak ada data';
    frontRomaji.textContent = backRomaji.textContent = '';
    frontDefinition.textContent = backDefinition.textContent = '';
    updateProgress();
    return;
  }
  const card = filteredCards[index];
  renderPartOfCard(card);
  updateProgress();
  flip(false);
}

function renderPartOfCard(card) {
  const showFront = {};
  toggleFrontEls.forEach(chk => {
    showFront[chk.dataset.key] = chk.checked;
  });
  const showBack = {};
  toggleBackEls.forEach(chk => {
    showBack[chk.dataset.key] = chk.checked;
  });

  // Front side update
  frontKanji.textContent = showFront.kanji ? card.kanji || '' : '';
  frontHiragana.textContent = showFront.hiragana ? card.hiragana || '' : '';
  frontRomaji.textContent = showFront.romaji ? card.romaji || '' : '';
  frontDefinition.textContent = showFront.definition ? card.definition || '' : '';

  // Back side update
  backKanji.textContent = showBack.kanji ? card.kanji || '' : '';
  backHiragana.textContent = showBack.hiragana ? card.hiragana || '' : '';
  backRomaji.textContent = showBack.romaji ? card.romaji || '' : '';
  backDefinition.textContent = showBack.definition ? card.definition || '' : '';
}

function flip(toFlip = null) {
  if (toFlip === null) isFlipped = !isFlipped;
  else isFlipped = toFlip;

  flashcardEl.setAttribute('aria-pressed', isFlipped);
  if (isFlipped) flashcardEl.classList.add('is-flipped');
  else flashcardEl.classList.remove('is-flipped');

  if (filteredCards.length > 0) renderPartOfCard(filteredCards[currentIndex]);
}

function prevCard() {
  if (filteredCards.length === 0) return;
  currentIndex = (currentIndex - 1 + filteredCards.length) % filteredCards.length;
  flip(false);
  renderCard(currentIndex);
}

function nextCard() {
  if (filteredCards.length === 0) return;
  currentIndex = (currentIndex + 1) % filteredCards.length;
  flip(false);
  renderCard(currentIndex);
}

function shuffleCards() {
  for (let i = filteredCards.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [filteredCards[i], filteredCards[j]] = [filteredCards[j], filteredCards[i]];
  }
  currentIndex = 0;
  flip(false);
  renderCard(currentIndex);
}

function filterCards() {
  const searchTerm = searchInput.value.trim().toLowerCase();
  const partOfSpeech = filterSelect.value;

  filteredCards = cards.filter(card => {
    const matchesPOS = (partOfSpeech === 'all' || card.part_of_speech === partOfSpeech);
    const matchesSearch =
      (card.kanji || '').toLowerCase().includes(searchTerm) ||
      (card.hiragana || '').toLowerCase().includes(searchTerm) ||
      (card.romaji || '').toLowerCase().includes(searchTerm) ||
      (card.definition || '').toLowerCase().includes(searchTerm);
    return matchesPOS && matchesSearch;
  });

  currentIndex = 0;
  flip(false);
  renderCard(currentIndex);
}

function updateProgress() {
  if (filteredCards.length === 0) {
    progressIndicator.textContent = "Tidak ada data";
  } else {
    progressIndicator.textContent = `Kartu ${currentIndex + 1} / ${filteredCards.length}`;
  }
}

function setupEventListeners() {
  prevBtn.addEventListener('click', prevCard);
  nextBtn.addEventListener('click', nextCard);
  flipBtn.addEventListener('click', () => flip());
  shuffleBtn.addEventListener('click', shuffleCards);

  flashcardEl.addEventListener('click', () => flip());

  searchInput.addEventListener('input', filterCards);
  filterSelect.addEventListener('change', filterCards);

  toggleFrontEls.forEach(chk => chk.addEventListener('change', () => renderCard(currentIndex)) );
  toggleBackEls.forEach(chk => chk.addEventListener('change', () => renderCard(currentIndex)) );

  document.addEventListener('keydown', e => {
    if (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT') return;
    if (e.key === 'ArrowRight') nextCard();
    else if (e.key === 'ArrowLeft') prevCard();
    else if (e.key === ' ') {
      e.preventDefault();
      flip();
    }
  });
}

async function main() {
  cards = await loadAllData();
  populateFilterOptions();
  filterCards();
  setupEventListeners();
}

main();
