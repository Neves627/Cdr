const introScreen = document.querySelector("#intro-screen");
const mission = document.querySelector("#mission");
const progressFill = document.querySelector("#progress-fill");
const progressLabel = document.querySelector("#progress-label");
const soundToggle = document.querySelector(".sound-toggle");

let currentStep = 1;
let soundEnabled = false;
let audioContext;

function playTone(frequency = 540, duration = 0.09) {
  if (!soundEnabled) return;
  audioContext ??= new AudioContext();
  const oscillator = audioContext.createOscillator();
  const gain = audioContext.createGain();
  oscillator.type = "sine";
  oscillator.frequency.value = frequency;
  gain.gain.setValueAtTime(0.055, audioContext.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, audioContext.currentTime + duration);
  oscillator.connect(gain);
  gain.connect(audioContext.destination);
  oscillator.start();
  oscillator.stop(audioContext.currentTime + duration);
}

function updateStep(step) {
  currentStep = step;
  document.querySelectorAll(".step-panel").forEach((panel) => {
    panel.classList.toggle("hidden", Number(panel.dataset.panel) !== step);
  });
  document.querySelectorAll(".step-item").forEach((item) => {
    const itemStep = Number(item.dataset.stepItem);
    item.classList.toggle("active", itemStep === step);
    item.classList.toggle("done", itemStep < step);
  });
  progressFill.style.width = `${step * 20}%`;
  progressLabel.textContent = `passo ${step} de 5`;
  playTone(480 + step * 70);
}

document.querySelector(".start-button").addEventListener("click", () => {
  introScreen.classList.add("hidden");
  mission.classList.remove("hidden");
  updateStep(1);
});

document.querySelectorAll(".next-button").forEach((button) => {
  button.addEventListener("click", () => updateStep(Number(button.dataset.next)));
});

document.querySelectorAll(".answer-button").forEach((button) => {
  button.addEventListener("click", () => {
    const isCorrect = button.dataset.answer === "correct";
    document.querySelectorAll(".answer-button").forEach((answer) => {
      answer.classList.remove("selected-correct", "selected-wrong");
    });
    button.classList.add(isCorrect ? "selected-correct" : "selected-wrong");
    document.querySelector("#answer-feedback").textContent = isCorrect
      ? "Exato. 94% é praticamente o Spotify a dizer: “escolham um filme e vão vê-lo juntos”."
      : "Conclusão possível, mas a gata ainda não tem conta Premium. Tenta outra vez!";
    document.querySelector("#quiz-next").classList.toggle("hidden", !isCorrect);
    playTone(isCorrect ? 720 : 250);
  });
});

document.querySelectorAll(".beauty-choice").forEach((button) => {
  button.addEventListener("click", () => {
    const isCorrect = button.dataset.beauty === "him";
    document.querySelectorAll(".beauty-choice").forEach((choice) => {
      choice.classList.remove("selected-beauty");
      choice.setAttribute("aria-pressed", "false");
    });
    button.classList.add("selected-beauty");
    button.setAttribute("aria-pressed", "true");
    document.querySelector("#beauty-feedback").textContent = isCorrect
      ? ""
      : "Boa escolha também — mas acho que já sabes qual era a resposta combinada. 😌";
    document.querySelector("#handsome-reveal").classList.toggle("hidden", !isCorrect);
    document.querySelector("#beauty-next").classList.toggle("hidden", !isCorrect);
    playTone(isCorrect ? 780 : 300);
  });
});

const favoriteQuestion = document.querySelector("#favorite-question");
const escapeRoomContent = document.querySelector("#escape-room-content");
const favoriteFeedback = document.querySelector("#favorite-feedback");

document.querySelectorAll(".favorite-image-choice").forEach((button) => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".favorite-image-choice").forEach((choice) => {
      choice.classList.remove("selected-wrong");
      choice.setAttribute("aria-pressed", "false");
    });
    button.classList.add("selected-wrong");
    button.setAttribute("aria-pressed", "true");
    favoriteFeedback.textContent = button.dataset.feedback;
    playTone(270);
  });
});

document.querySelector("#all-favorites-choice").addEventListener("click", () => {
  favoriteQuestion.classList.add("hidden");
  escapeRoomContent.classList.remove("hidden");
  escapeRoomContent.scrollIntoView({
    behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
    block: "start",
  });
  playTone(820);
});

const foundRoomClues = new Set();
const safePanel = document.querySelector("#safe-panel");
const codeInput = document.querySelector("#escape-code");
const unlockSafeButton = document.querySelector("#unlock-safe");

document.querySelectorAll(".room-object").forEach((button) => {
  button.addEventListener("click", () => {
    const clue = button.dataset.roomClue;
    foundRoomClues.add(clue);
    button.classList.add("investigated");
    button.setAttribute("aria-pressed", "true");
    document.querySelector(`[data-clue-result="${clue}"]`).classList.remove("hidden");
    document.querySelector("#clue-progress").textContent = foundRoomClues.size === 3
      ? "Todas as pistas reunidas. A Tita deixou um código para o cofre."
      : `Pista encontrada! Ainda faltam ${3 - foundRoomClues.size}.`;
    if (foundRoomClues.size === 3) {
      safePanel.classList.remove("hidden");
      codeInput.focus();
    }
    playTone(620 + foundRoomClues.size * 40);
  });
});

codeInput.addEventListener("input", () => {
  codeInput.value = codeInput.value.replace(/\D/g, "").slice(0, 3);
  unlockSafeButton.disabled = codeInput.value.length !== 3;
});

unlockSafeButton.addEventListener("click", () => {
  if (codeInput.value === "327") {
    document.querySelector("#escape-feedback").textContent = "";
    document.querySelector("#key-reveal").classList.remove("hidden");
    document.querySelector("#escape-next").classList.remove("hidden");
    codeInput.disabled = true;
    unlockSafeButton.disabled = true;
    playTone(880, 0.2);
    return;
  }

  document.querySelector("#escape-feedback").textContent = "O cofre faz “miauuu” e não abre. Revê as pistas, detetive.";
  codeInput.select();
  playTone(240);
});

soundToggle.addEventListener("click", () => {
  soundEnabled = !soundEnabled;
  soundToggle.setAttribute("aria-pressed", String(soundEnabled));
  soundToggle.querySelector(".sound-label").textContent = soundEnabled ? "som ligado" : "som desligado";
  playTone(660);
});

const noButton = document.querySelector("#no-button");
const yesButton = document.querySelector("#yes-button");
let lastNoDodgeAt = 0;

noButton.addEventListener("pointerenter", (event) => {
  if (event.pointerType !== "mouse") return;
  const now = Date.now();
  if (now - lastNoDodgeAt < 1200) return;
  lastNoDodgeAt = now;
  noButton.classList.add("dodging");
  const margin = 20;
  const maxX = Math.max(margin, window.innerWidth - noButton.offsetWidth - margin);
  const maxY = Math.max(margin, window.innerHeight - noButton.offsetHeight - margin);
  noButton.style.left = `${margin + Math.random() * (maxX - margin)}px`;
  noButton.style.top = `${margin + Math.random() * (maxY - margin)}px`;
});

noButton.addEventListener("click", () => {
  document.querySelector("#final-feedback").textContent = "Tudo bem — obrigado por responderes com sinceridade. Continuamos amigos e está tudo certo. ♡";
  noButton.classList.remove("dodging");
  noButton.style.left = "";
  noButton.style.top = "";
  playTone(350);
});

yesButton.addEventListener("click", () => {
  document.querySelector("#invitation-actions").classList.add("hidden");
  document.querySelector("#final-feedback").classList.add("hidden");
  document.querySelector("#celebration").classList.remove("hidden");
  launchConfetti();
  playTone(880, 0.2);
});

function launchConfetti() {
  const layer = document.querySelector("#confetti-layer");
  const colors = ["#bd735a", "#d3bb88", "#84937a", "#c58b6e", "#8e9b87"];
  for (let index = 0; index < 48; index += 1) {
    const piece = document.createElement("span");
    piece.className = "confetti-piece";
    piece.style.left = `${Math.random() * 100}%`;
    piece.style.backgroundColor = colors[index % colors.length];
    piece.style.animationDelay = `${Math.random() * 0.8}s`;
    piece.style.setProperty("--drift", `${Math.random() * 180 - 90}px`);
    layer.append(piece);
    piece.addEventListener("animationend", () => piece.remove(), { once: true });
  }
}
