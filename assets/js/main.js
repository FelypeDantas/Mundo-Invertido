// ==========================
// ELEMENTOS DO DOM
// ==========================
const characterForm = document.getElementById("character-form");

const txtName = document.getElementById("txtName");
const txtEmail = document.getElementById("txtEmail");
const txtLevel = document.getElementById("txtLevel");
const txtCharacter = document.getElementById("txtCharacter");

const formSection = document.getElementById("section-form");
const submitButton = document.getElementById("btnSubscribe");
const cancelEditButton = document.getElementById("cancel-edit-button");

let editingCharacterIndex = null;

// ==========================
// EVENTOS
// ==========================
characterForm.addEventListener("submit", handleSubmit);
cancelEditButton.addEventListener("click", cancelEdit);
restoreCharacters();

// ==========================
// FUNÇÕES PRINCIPAIS
// ==========================
function handleSubmit(event) {
  event.preventDefault();

  if (!validateForm()) return;

  const existingCharacter = editingCharacterIndex === null
    ? null
    : getStoredCharacter(editingCharacterIndex);

  if (editingCharacterIndex !== null && !existingCharacter) {
    alert("Não foi possível localizar a ficha que está sendo editada. Atualize a página e tente novamente.");
    cancelEdit();
    return;
  }

  const characterData = createCharacter(existingCharacter);
  const wasSaved = editingCharacterIndex === null
    ? saveCharacter(characterData)
    : updateCharacter(editingCharacterIndex, characterData);

  if (!wasSaved) {
    if (editingCharacterIndex === null) {
      renderCharacterSheet(characterData, null);
      clearForm();
      alert("A ficha foi criada nesta página, mas não foi possível salvá-la no navegador. Mantenha esta página aberta para não perder a ficha.");
    } else {
      alert("Não foi possível salvar as alterações. A ficha original foi preservada.");
    }
    return;
  }

  cancelEdit();
  restoreCharacters();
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
function createCharacter(existingCharacter = null) {
  const level = Number(txtLevel.value);

  return {
    name: txtName.value.trim(),
    email: txtEmail.value.trim(),
    level,
    backstory: txtCharacter.value.trim(),
    class: getClassByLevel(level),
    alignment: existingCharacter ? existingCharacter.alignment : getAlignment(),
    createdAt: existingCharacter ? existingCharacter.createdAt : new Date().toLocaleDateString()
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

function getStoredCharacter(index) {
  try {
    const storedData = localStorage.getItem("characters");
    const characters = storedData ? JSON.parse(storedData) : [];

    if (!Array.isArray(characters) || !isValidCharacter(characters[index])) {
      return null;
    }

    return characters[index];
  } catch (error) {
    console.error("Não foi possível acessar a ficha selecionada.", error);
    return null;
  }
}

function updateCharacter(index, updatedCharacter) {
  try {
    const storedData = localStorage.getItem("characters");
    const characters = storedData ? JSON.parse(storedData) : [];

    if (!Array.isArray(characters) || !isValidCharacter(characters[index])) {
      return false;
    }

    characters[index] = updatedCharacter;
    localStorage.setItem("characters", JSON.stringify(characters));
    return true;
  } catch (error) {
    console.error("Não foi possível atualizar a ficha.", error);
    return false;
  }
}

function startEditingCharacter(index) {
  const character = getStoredCharacter(index);

  if (!character) {
    alert("Não foi possível localizar esta ficha. Atualize a página e tente novamente.");
    restoreCharacters();
    return;
  }

  editingCharacterIndex = index;
  txtName.value = character.name;
  txtEmail.value = character.email || "";
  txtLevel.value = character.level;
  txtCharacter.value = character.backstory;

  submitButton.textContent = "Salvar alterações";
  cancelEditButton.hidden = false;
  characterForm.scrollIntoView({ behavior: "smooth", block: "center" });
  txtName.focus();
}

function cancelEdit() {
  editingCharacterIndex = null;
  clearForm();
  submitButton.textContent = "Me inscrever";
  cancelEditButton.hidden = true;
}

// Recupera todas as fichas válidas após atualizar ou reabrir a página.
function restoreCharacters() {
  try {
    const storedData = localStorage.getItem("characters");
    if (storedData === null) {
      renderCharacterList([]);
      return;
    }

    const characters = JSON.parse(storedData);
    if (!Array.isArray(characters)) {
      console.error("Não foi possível restaurar as fichas: o formato salvo é inválido.");
      return;
    }

    const validCharacters = characters
      .map((character, index) => ({ character, index }))
      .filter(({ character }) => isValidCharacter(character));

    renderCharacterList(validCharacters);
  } catch (error) {
    console.error("Não foi possível recuperar as fichas salvas.", error);
  }
}

function renderCharacterList(characters) {
  const characterList = getCharacterListElement();
  characterList.replaceChildren();

  const listTitle = document.createElement("h3");
  listTitle.textContent = "📚 Fichas de aventureiros";
  characterList.appendChild(listTitle);

  characters.forEach(({ character, index }) => {
    renderCharacterSheet(character, index);
  });
}

function getCharacterListElement() {
  let characterList = formSection.querySelector(".character-list");

  if (!characterList) {
    characterList = document.createElement("div");
    characterList.classList.add("character-list");
    formSection.appendChild(characterList);
  }

  return characterList;
}

function deleteCharacter(index) {
  if (!Number.isInteger(index) || index < 0) {
    alert("Esta ficha não está salva no navegador e não pode ser excluída daqui.");
    return;
  }

  const confirmed = confirm("Tem certeza de que deseja excluir esta ficha? Essa ação não pode ser desfeita.");
  if (!confirmed) return;

  // A exclusão pode deslocar os índices. Encerra a edição para evitar alterar outra ficha.
  if (editingCharacterIndex !== null) {
    cancelEdit();
  }

  try {
    const storedData = localStorage.getItem("characters");
    const characters = storedData ? JSON.parse(storedData) : [];

    if (!Array.isArray(characters) || index >= characters.length) {
      alert("Não foi possível localizar esta ficha. Atualize a página e tente novamente.");
      return;
    }

    characters.splice(index, 1);
    localStorage.setItem("characters", JSON.stringify(characters));
    restoreCharacters();
  } catch (error) {
    console.error("Não foi possível excluir a ficha.", error);
    alert("Não foi possível excluir a ficha. O armazenamento do navegador pode estar indisponível.");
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
function renderCharacterSheet(character, storageIndex = null) {
  const characterList = getCharacterListElement();
  const sheet = document.createElement("article");
  sheet.classList.add("character-sheet");

  const title = document.createElement("h3");
  title.textContent = character.name;
  sheet.appendChild(title);

  // Insere os dados como texto, nunca como HTML interpretável.
  function appendField(label, value) {
    const paragraph = document.createElement("p");
    const labelElement = document.createElement("strong");

    labelElement.textContent = label;
    paragraph.append(labelElement, document.createTextNode(` ${value}`));
    sheet.appendChild(paragraph);
  }

  appendField("Classe:", character.class);
  appendField("Level:", character.level);
  appendField("Alinhamento:", character.alignment);

  const details = document.createElement("details");
  details.classList.add("character-details");

  const summary = document.createElement("summary");
  summary.textContent = "Ver detalhes";
  details.appendChild(summary);

  const story = document.createElement("div");
  story.classList.add("character-story");

  const storyLabel = document.createElement("strong");
  storyLabel.textContent = "História:";

  const storyText = document.createElement("p");
  storyText.textContent = character.backstory;

  story.append(storyLabel, storyText);
  details.appendChild(story);

  const date = document.createElement("span");
  date.classList.add("character-date");
  date.textContent = `Criado em: ${character.createdAt}`;
  details.appendChild(date);

  sheet.appendChild(details);

  const actions = document.createElement("div");
  actions.classList.add("character-actions");

  const editButton = document.createElement("button");
  editButton.type = "button";
  editButton.classList.add("edit-character-button");
  editButton.textContent = "Editar ficha";
  editButton.disabled = !Number.isInteger(storageIndex);
  editButton.addEventListener("click", () => startEditingCharacter(storageIndex));
  actions.appendChild(editButton);

  const deleteButton = document.createElement("button");
  deleteButton.type = "button";
  deleteButton.classList.add("delete-character-button");
  deleteButton.textContent = "Excluir ficha";
  deleteButton.disabled = !Number.isInteger(storageIndex);
  deleteButton.addEventListener("click", () => deleteCharacter(storageIndex));
  actions.appendChild(deleteButton);

  sheet.appendChild(actions);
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
