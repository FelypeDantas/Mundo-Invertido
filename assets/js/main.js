// ==========================
// ELEMENTOS DO DOM
// ==========================
const btnSubscribe = document.getElementById("btnSubscribe");

const txtName = document.getElementById("txtName");
const txtEmail = document.getElementById("txtEmail");
const txtLevel = document.getElementById("txtLevel");
const txtCharacter = document.getElementById("txtCharacter");

const formSection = document.getElementById("section-form");

// ==========================
// EVENTOS
// ==========================
btnSubscribe.addEventListener("click", handleSubmit);

// ==========================
// FUNÇÕES PRINCIPAIS
// ==========================
function handleSubmit() {
  if (!validateForm()) return;

  const characterData = createCharacter();
  saveCharacter(characterData);
  renderCharacterSheet(characterData);
  clearForm();
}

// ==========================
// VALIDAÇÃO
// ==========================
function validateForm() {
  if (
    !txtName.value ||
    !txtEmail.value ||
    !txtLevel.value ||
    !txtCharacter.value
  ) {
    alert("⚠️ Todos os campos são obrigatórios!");
    return false;
  }

  if (isNaN(txtLevel.value) || txtLevel.value <= 0) {
    alert("🎲 Level inválido. Use um número positivo.");
    return false;
  }

  return true;
}

// ==========================
// CRIAÇÃO DO PERSONAGEM
// ==========================
function createCharacter() {
  const level = Number(txtLevel.value);

  return {
    name: txtName.value,
    email: txtEmail.value,
    level,
    backstory: txtCharacter.value,
    class: getClassByLevel(level),
    alignment: getAlignment(),
    createdAt: new Date().toLocaleDateString()
  };
}

function getClassByLevel(level) {
  if (level < 5) return "Aprendiz do D20";
  if (level < 10) return "Aventureiro de Hawkings";
  if (level < 20) return "Veterano do Mundo Invertido";
  return "Lenda Viva 🐉";
}

function getAlignment() {
  return document.body.classList.contains("dark-theme")
    ? "Caótico Invertido 😈"
    : "Heroico Luminoso ✨";
}

// ==========================
// STORAGE
// ==========================
function saveCharacter(character) {
  const characters = JSON.parse(localStorage.getItem("characters")) || [];
  characters.push(character);
  localStorage.setItem("characters", JSON.stringify(characters));
}

// ==========================
// RENDERIZAÇÃO DA FICHA
// ==========================
function renderCharacterSheet(character) {
  removeOldSheet();

  const sheet = document.createElement("div");
  sheet.classList.add("character-sheet");

  const title = document.createElement("h3");
  title.textContent = "📜 Ficha do Personagem";
  sheet.appendChild(title);

  // Insere os dados como texto, nunca como HTML interpretável.
  function appendField(label, value) {
    const paragraph = document.createElement("p");
    const labelElement = document.createElement("strong");

    labelElement.textContent = label;
    paragraph.append(labelElement, document.createTextNode(` ${value}`));
    sheet.appendChild(paragraph);
  }

  appendField("Nome:", character.name);
  appendField("Classe:", character.class);
  appendField("Level:", character.level);
  appendField("Alinhamento:", character.alignment);

  const story = document.createElement("div");
  story.classList.add("character-story");

  const storyLabel = document.createElement("strong");
  storyLabel.textContent = "História:";

  const storyText = document.createElement("p");
  storyText.textContent = character.backstory;

  story.append(storyLabel, storyText);
  sheet.appendChild(story);

  const date = document.createElement("span");
  date.classList.add("character-date");
  date.textContent = `Criado em: ${character.createdAt}`;
  sheet.appendChild(date);

  formSection.appendChild(sheet);
}
function removeOldSheet() {
  const oldSheet = document.querySelector(".character-sheet");
  if (oldSheet) oldSheet.remove();
}

// ==========================
// LIMPAR FORM
// ==========================
function clearForm() {
  txtName.value = "";
  txtEmail.value = "";
  txtLevel.value = "";
  txtCharacter.value = "";
}
