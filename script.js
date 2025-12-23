// Get elements
const startBtn = document.getElementById("startBtn");
const stopBtn = document.getElementById("stopBtn");
const saveBtn = document.getElementById("saveBtn");
const exportBtn = document.getElementById("exportBtn");
const clearBtn = document.getElementById("clearBtn");
const noteText = document.getElementById("noteText");
const notesList = document.getElementById("notesList");
const searchInput = document.getElementById("searchInput");

// Speech Recognition setup
const SpeechRecognition =
  window.SpeechRecognition || window.webkitSpeechRecognition;

const recognition = new SpeechRecognition();
recognition.continuous = true;
recognition.interimResults = true;

// UX initial state
stopBtn.disabled = true;

// Start recording
startBtn.addEventListener("click", () => {
  recognition.start();
  startBtn.disabled = true;
  stopBtn.disabled = false;
});

// Stop recording
stopBtn.addEventListener("click", () => {
  recognition.stop();
  startBtn.disabled = false;
  stopBtn.disabled = true;
});

// Capture speech result
recognition.onresult = (event) => {
  let transcript = "";

  for (let i = event.resultIndex; i < event.results.length; i++) {
    transcript += event.results[i][0].transcript;
  }

  noteText.value = transcript;
};

// Save note
saveBtn.addEventListener("click", () => {
  if (noteText.value.trim() === "") {
    alert("Note is empty!");
    return;
  }

  let notes = JSON.parse(localStorage.getItem("notes")) || [];

  notes.push({
    text: noteText.value,
    time: new Date().toLocaleString()
  });

  localStorage.setItem("notes", JSON.stringify(notes));
  noteText.value = "";

  displayNotes();
});

// Display notes with search
function displayNotes() {
  notesList.innerHTML = "";

  let notes = JSON.parse(localStorage.getItem("notes")) || [];
  let searchText = searchInput.value.toLowerCase();

  notes.forEach((note, index) => {
    if (!note.text.toLowerCase().includes(searchText)) return;

    const noteDiv = document.createElement("div");
    noteDiv.innerHTML = `
      <p>${note.text}</p>
      <small>${note.time}</small><br>
      <button onclick="deleteNote(${index})">Delete</button>
      <hr>
    `;
    notesList.appendChild(noteDiv);
  });
}

// Delete single note
function deleteNote(index) {
  let notes = JSON.parse(localStorage.getItem("notes")) || [];
  notes.splice(index, 1);
  localStorage.setItem("notes", JSON.stringify(notes));
  displayNotes();
}

// Export notes as TXT
exportBtn.addEventListener("click", () => {
  let notes = JSON.parse(localStorage.getItem("notes")) || [];

  if (notes.length === 0) {
    alert("No notes to export!");
    return;
  }

  let content = "";
  notes.forEach((note, i) => {
    content += `Note ${i + 1}\n${note.text}\n(${note.time})\n\n`;
  });

  const blob = new Blob([content], { type: "text/plain" });
  const url = URL.createObjectURL(blob);

  const a = document.createElement("a");
  a.href = url;
  a.download = "voice_notes.txt";
  a.click();

  URL.revokeObjectURL(url);
});

// Clear all notes
clearBtn.addEventListener("click", () => {
  if (confirm("Are you sure you want to delete all notes?")) {
    localStorage.removeItem("notes");
    displayNotes();
  }
});

// Search listener
searchInput.addEventListener("input", displayNotes);

// Load notes on page load
displayNotes();
const themeBtn = document.getElementById("themeBtn");

// Load saved theme
if (localStorage.getItem("theme") === "dark") {
  document.body.classList.add("dark-mode");
  themeBtn.innerText = "☀️ Light Mode";
}

themeBtn.addEventListener("click", () => {
  document.body.classList.toggle("dark-mode");

  if (document.body.classList.contains("dark-mode")) {
    localStorage.setItem("theme", "dark");
    themeBtn.innerText = "☀️ Light Mode";
  } else {
    localStorage.setItem("theme", "light");
    themeBtn.innerText = "🌙 Dark Mode";
  }
});
const summaryBtn = document.getElementById("summaryBtn");

// AI-style summarization
summaryBtn.addEventListener("click", () => {
  let text = noteText.value.trim();

  if (text === "") {
    alert("No text to summarize!");
    return;
  }

  let sentences = text.split(/[.?!]/);

  // Remove very short sentences
  sentences = sentences.filter(s => s.trim().length > 20);

  if (sentences.length === 0) {
    alert("Text too short to summarize.");
    return;
  }

  // Take top 2–3 important sentences
  let summary = sentences.slice(0, 3).join(". ") + ".";

  noteText.value = "🧠 AI Summary:\n" + summary;
});
