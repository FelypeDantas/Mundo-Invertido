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
restoreCharacters();

// ==========================
// FUNÇÕES PRINCIPAIS
// ==========================
function handleSubmit(event) {
  event.preventDefault();

  if (!validateForm()) return;

  const characterData = createCharacter();
  const wasSaved = saveCharacter(characterData);

  renderCharacterSheet(characterData);
  clearForm();

  if (!wasSaved) {
    alert(
      "A ficha foi criada nesta página, mas não foi possível salvá-la no navegador. " +
      "Mantenha esta página aberta para não perder a ficha."
    );
  }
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
  try {
    const storedData = localStorage.getItem("characters");
    let characters = [];

    if (storedData !== null) {
      try {
        characters = JSON.parse(storedData);
      } catch (error) {
        console.error("Os dados salvos dos personagens estão corrompidos.", error);
        return false;
      }

      if (!Array.isArray(characters)) {
        console.error("O formato dos dados salvos dos personagens é inválido.");
        return false;
      }
    }

    characters.push(character);
    localStorage.setItem("characters", JSON.stringify(characters));
    return true;
  } catch (error) {
    console.error("Não foi possível acessar ou atualizar o armazenamento local.", error);
    return false;
  }
}

// Recupera todas as fichas válidas após atualizar ou reabrir a página.
function restoreCharacters() {
  try {
    const storedData = localStorage.getItem("characters");
    if (!storedData) return;

    const characters = JSON.parse(storedData);
    if (!Array.isArray(characters)) {
      console.error("Não foi possível restaurar as fichas: o formato salvo é inválido.");
      return;
    }

    characters.filter(isValidCharacter).forEach(renderCharacterSheet);
  } catch (error) {
    console.error("Não foi possível recuperar as fichas salvas.", error);
  }
}

function isValidCharacter(character) {
  return Boolean(
    character &&
    typeof character.name === "string" &&
    typeof character.class === "string" &&
    Number.isFinite(character.level) &&
    typeof character.alignment === "string" &&
    typeof character.backstory === "string" &&
    typeof character.createdAt === "string"
  );
}

// ==========================
// RENDERIZAÇÃO DA FICHA
// ==========================
function renderCharacterSheet(character) {
  let characterList = formSection.querySelector(".character-list");

  if (!characterList) {
    characterList = document.createElement("div");
    characterList.classList.add("character-list");

    const listTitle = document.createElement("h3");
    listTitle.textContent = "📚 Fichas de aventureiros";
    characterList.appendChild(listTitle);
    formSection.appendChild(characterList);
  }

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

  characterList.appendChild(sheet);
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
