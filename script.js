const inputText = document.getElementById("inputText");
const searchBtn = document.getElementById("searchBtn");
const result = document.getElementById("result");

/* Search Events */
searchBtn.addEventListener("click", searchInput);
inputText.addEventListener("keypress", (e) => {
    if (e.key === "Enter") searchInput();
});

function searchInput() {
    const text = inputText.value.trim();

    if (text === "") {
        alert("Please enter a word or sentence");
        return;
    }

    if (text.includes(" ")) {
        translateSentence(text);
    } else {
        searchWord(text);
    }
}

/* WORD SEARCH */
function searchWord(word) {
    result.innerHTML = "Loading...";

    fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${word}`)
        .then(res => {
            if (!res.ok) throw new Error();
            return res.json();
        })
        .then(data => displayWord(data))
        .catch(() => {
            result.innerHTML =
                `<p class="error">Word not found. Please try another word.</p>`;
        });
}

function displayWord(data) {
    const w = data[0];
    const meaning = w.meanings[0];
    const def = meaning.definitions[0];

    const phoneticObj = w.phonetics.find(p => p.audio) || {};
    const phonetic = phoneticObj.text || "Not available";
    const audio = phoneticObj.audio || "";

    const example = def.example || "Example not available";

    result.innerHTML = `
        <p class="word">${w.word}</p>
        <p><strong>Phonetic:</strong> ${phonetic}</p>
        <p><strong>Part of Speech:</strong> ${meaning.partOfSpeech}</p>
        <p><strong>Meaning (English):</strong> ${def.definition}</p>
        <p><strong>Example:</strong> ${example}</p>
        ${audio ? `<button onclick="playAudio('${audio}')">🔊 Play Audio</button>` : `<p>Audio not available</p>`}
        <hr>
        <p><strong>Meaning (Hindi):</strong> <span id="hindi">Loading...</span></p>
    `;

    translateToHindi(w.word);
}

/* Hindi Translation */
function translateToHindi(text) {
    fetch(`https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=hi&dt=t&q=${encodeURIComponent(text)}`)
        .then(res => res.json())
        .then(data => {
            document.getElementById("hindi").innerText = data[0][0][0];
        })
        .catch(() => {
            document.getElementById("hindi").innerText = "Hindi meaning not available";
        });
}

/* Sentence Translation */
function translateSentence(sentence) {
    result.innerHTML = "Translating...";

    fetch(`https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=hi&dt=t&q=${encodeURIComponent(sentence)}`)
        .then(res => res.json())
        .then(data => {
            result.innerHTML = `
                <p class="word">Sentence Search</p>
                <p><strong>English:</strong> ${sentence}</p>
                <p><strong>Hindi:</strong> ${data[0][0][0]}</p>
            `;
        })
        .catch(() => {
            result.innerHTML = `<p class="error">Translation failed</p>`;
        });
}

function playAudio(url) {
    new Audio(url).play();
}

/* PARTICLE BACKGROUND */
const canvas = document.getElementById("particles");
const ctx = canvas.getContext("2d");

canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

let particlesArray = [];

class Particle {
    constructor() {
        this.x = Math.random() * canvas.width;
        this.y = Math.random() * canvas.height;
        this.size = Math.random() * 2 + 1;
        this.speedX = Math.random() * 0.5 - 0.25;
        this.speedY = Math.random() * 0.5 - 0.25;
    }
    update() {
        this.x += this.speedX;
        this.y += this.speedY;

        if (this.x < 0 || this.x > canvas.width) this.speedX *= -1;
        if (this.y < 0 || this.y > canvas.height) this.speedY *= -1;
    }
    draw() {
        ctx.fillStyle = "rgba(255,255,255,0.6)";
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();
    }
}

function initParticles() {
    particlesArray = [];
    for (let i = 0; i < 80; i++) {
        particlesArray.push(new Particle());
    }
}

function animateParticles() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    particlesArray.forEach(p => {
        p.update();
        p.draw();
    });
    requestAnimationFrame(animateParticles);
}

window.addEventListener("resize", () => {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    initParticles();
});

initParticles();
animateParticles();
