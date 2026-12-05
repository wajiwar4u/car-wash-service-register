const brandInput = document.getElementById("brand");
const registrationInput = document.getElementById("registration");
const photoInput = document.getElementById("photo");
const preview = document.getElementById("photo-preview");
const photoArea = document.getElementById("photo-area");
const statusText = document.getElementById("status");
const saveButton = document.getElementById("save-button");
const printButton = document.getElementById("print-button");
const recordsBody = document.getElementById("records-body");
const recordsTable = document.getElementById("records-table");
const emptyState = document.getElementById("empty-state");
const recordCount = document.getElementById("record-count");

let acceptedPhoto = null;
let savedRecords = loadRecords();

function loadRecords() {
  try {
    const records = JSON.parse(localStorage.getItem("carWashRecords") || "[]");
    return Array.isArray(records) ? records : [];
  } catch {
    return [];
  }
}

function setStatus(message, kind = "") {
  statusText.textContent = message;
  statusText.className = `status ${kind}`;
}

function makeSmallPhoto(image) {
  const maxSide = 1200;
  const scale = Math.min(1, maxSide / Math.max(image.naturalWidth, image.naturalHeight));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(image.naturalWidth * scale);
  canvas.height = Math.round(image.naturalHeight * scale);
  const context = canvas.getContext("2d");
  context.drawImage(image, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL("image/jpeg", 0.82);
}

photoInput.addEventListener("change", () => {
  acceptedPhoto = null;
  saveButton.disabled = true;
  photoArea.hidden = true;
  const file = photoInput.files[0];

  if (!file) {
    setStatus("Choose a picture to add to this record.");
    return;
  }
  if (!file.type.startsWith("image/")) {
    setStatus("Please choose an image file.", "error");
    return;
  }

  const objectUrl = URL.createObjectURL(file);
  preview.onload = () => {
    photoArea.hidden = false;
    try {
      acceptedPhoto = makeSmallPhoto(preview);
      setStatus("Picture ready. You can save this record.", "success");
      saveButton.disabled = false;
    } catch (error) {
      setStatus("This picture could not be prepared. Please choose another image.", "error");
    } finally {
      URL.revokeObjectURL(objectUrl);
    }
  };
  preview.onerror = () => {
    URL.revokeObjectURL(objectUrl);
    setStatus("This photo could not be opened. Please choose another image.", "error");
  };
  preview.src = objectUrl;
});

function addCell(row, value) {
  const cell = document.createElement("td");
  cell.textContent = value;
  row.appendChild(cell);
  return cell;
}

function renderRecords() {
  recordsBody.replaceChildren();
  emptyState.hidden = savedRecords.length > 0;
  recordsTable.hidden = savedRecords.length === 0;
  recordCount.textContent = `${savedRecords.length} ${savedRecords.length === 1 ? "car" : "cars"}`;

  for (const record of savedRecords) {
    const row = document.createElement("tr");
    addCell(row, String(record.serial));
    addCell(row, record.brand);
    addCell(row, record.registration || "—");

    const pictureCell = document.createElement("td");
    const image = document.createElement("img");
    image.className = "record-photo";
    image.src = record.photo;
    image.alt = `${record.brand} car`;
    pictureCell.appendChild(image);
    row.appendChild(pictureCell);

    addCell(row, record.dateTime);
    recordsBody.appendChild(row);
  }
}

saveButton.addEventListener("click", () => {
  const brand = brandInput.value.trim();
  const registration = registrationInput.value.trim().toUpperCase();
  if (!brand) {
    setStatus("Enter the car brand before saving.", "error");
    brandInput.focus();
    return;
  }
  if (!registration) {
    setStatus("Enter the registration number before saving.", "error");
    registrationInput.focus();
    return;
  }
  if (!acceptedPhoto) {
    setStatus("Choose a picture before saving.", "error");
    return;
  }

  const nextSerial = savedRecords.reduce((highest, record) => Math.max(highest, record.serial), 0) + 1;
  savedRecords.push({
    serial: nextSerial,
    brand,
    registration,
    photo: acceptedPhoto,
    dateTime: new Date().toLocaleString(),
  });

  try {
    localStorage.setItem("carWashRecords", JSON.stringify(savedRecords));
  } catch {
    savedRecords.pop();
    setStatus("Phone storage is full. Remove some saved browser data or choose a smaller photo.", "error");
    return;
  }

  renderRecords();
  brandInput.value = "";
  registrationInput.value = "";
  photoInput.value = "";
  preview.removeAttribute("src");
  photoArea.hidden = true;
  acceptedPhoto = null;
  saveButton.disabled = true;
  setStatus("Car record saved on this phone.", "success");
});

printButton.addEventListener("click", () => window.print());

renderRecords();

if ("serviceWorker" in navigator && window.location.protocol.startsWith("http")) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("service-worker.js").catch(() => {
      // The app still works if offline installation is unavailable.
    });
  });
}
