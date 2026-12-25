// ==========================
// ELEMENTOS DO DOM
// ==========================
const characterForm = document.getElementById("character-form");

const txtName = document.getElementById("txtName");
const txtEmail = document.getElementById("txtEmail");
const txtLevel = document.getElementById("txtLevel");
const txtCharacter = document.getElementById("txtCharacter");

const formSection = document.getElementById("section-form");

// ==========================
// EVENTOS
// ==========================
characterForm.addEventListener("submit", handleSubmit);

// ==========================
// FUNÇÕES PRINCIPAIS
// ==========================
function handleSubmit(event) {
  event.preventDefault();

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
  const requiredFields = [
    { field: txtName, message: "Informe seu nome." },
    { field: txtEmail, message: "Informe seu e-mail." },
    { field: txtLevel, message: "Informe um level válido." },
    { field: txtCharacter, message: "Conte um pouco sobre seu personagem." }
  ];

  for (const { field, message } of requiredFields) {
    field.setCustomValidity("");

    if (!field.value.trim()) {
      field.setCustomValidity(message);
      field.reportValidity();
      field.setCustomValidity("");
      return false;
    }
  }

  // Aproveita as validações nativas de e-mail, número, mínimo e step do HTML.
  if (!characterForm.checkValidity()) {
    characterForm.reportValidity();
    return false;
  }

  const level = Number(txtLevel.value);

  if (!Number.isFinite(level) || !Number.isInteger(level) || level <= 0) {
    txtLevel.setCustomValidity("O level deve ser um número inteiro maior que zero.");
    txtLevel.reportValidity();
    txtLevel.setCustomValidity("");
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
