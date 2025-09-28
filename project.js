const form = document.getElementById("signupForm");
const usernameEl = document.getElementById("username");
const emailEl = document.getElementById("email");
const passwordEl = document.getElementById("password");

const usernameError = document.getElementById("usernameError");
const emailError = document.getElementById("emailError");
const passwordError = document.getElementById("passwordError");
const formMessage = document.getElementById("formMessage");

const usersTableBody = document.querySelector("#usersTable tbody");

// ---- Helper functions ----
function loadUsers() {
  try {
    return JSON.parse(localStorage.getItem("users") || "[]");
  } catch (e) {
    return [];
  }
}

function saveUsers(users) {
  localStorage.setItem("users", JSON.stringify(users));
}

function escapeHtml(str) {
  return (str + "").replace(/[&<>"']/g, (c) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[c]));
}

async function sha256Hex(message) {
  const msgBuffer = new TextEncoder().encode(message);
  const hashBuffer = await crypto.subtle.digest("SHA-256", msgBuffer);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, "0")).join("");
}

function validate(username, email, password) {
  let ok = true;
  usernameError.textContent = "";
  emailError.textContent = "";
  passwordError.textContent = "";

  if (!username.trim()) {
    usernameError.textContent = "Username cannot be empty.";
    ok = false;
  }
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    emailError.textContent = "Invalid email format.";
    ok = false;
  }
  if (password.length < 6) {
    passwordError.textContent = "Password must be at least 6 characters.";
    ok = false;
  }
  return ok;
}

function renderTable() {
  const users = loadUsers();
  usersTableBody.innerHTML = "";
  users.forEach((u, idx) => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${escapeHtml(u.username)}</td>
      <td>${escapeHtml(u.email)}</td>
      <td style="word-break:break-all">${u.passwordHash}</td>
      <td><button class="del-btn" data-index="${idx}">Delete</button></td>
    `;
    usersTableBody.appendChild(tr);
  });
}

// ---- Event listeners ----
form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const username = usernameEl.value.trim();
  const email = emailEl.value.trim();
  const password = passwordEl.value;

  if (!validate(username, email, password)) return;

  const hash = await sha256Hex(password);
  const users = loadUsers();
  users.push({ username, email, passwordHash: hash });
  saveUsers(users);

  formMessage.textContent = "Signup successful!";
  form.reset();
  renderTable();
});

usersTableBody.addEventListener("click", (e) => {
  if (!e.target.classList.contains("del-btn")) return;
  const idx = Number(e.target.dataset.index);
  const users = loadUsers();
  users.splice(idx, 1);
  saveUsers(users);
  renderTable();
});

// ---- Initial render ----
renderTable();