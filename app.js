// FinSight AI - ATF Warmup To-Do List
// Stack: HTML + CSS + JS + Supabase Auth + Supabase Postgres
// Security: passwords are handled by Supabase Auth, never stored in plain text here.
// Data isolation: Supabase Row Level Security ensures a user only sees their own lists and items.

var supabaseClient = null;
var currentUser = null;
var currentList = null;
var currentFilter = "all";
var authMode = "login";

function el(id) { return document.getElementById(id); }
function showError(id, msg) { el(id).textContent = msg || ""; }
function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, function (c) {
    return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
  });
}
function isConfigured() {
  return window.SUPABASE_URL && window.SUPABASE_URL.indexOf("YOUR-PROJECT") === -1 &&
    window.SUPABASE_ANON_KEY && window.SUPABASE_ANON_KEY.indexOf("YOUR-ANON") === -1;
}

el("darkBtn").addEventListener("click", function () {
  document.body.classList.toggle("dark");
});

el("toggleAuth").addEventListener("click", function () {
  authMode = authMode === "login" ? "signup" : "login";
  el("authTitle").textContent = authMode === "login" ? "Log in" : "Sign up";
  el("authBtn").textContent = authMode === "login" ? "Log in" : "Sign up";
  el("toggleAuth").textContent = authMode === "login" ? "No account? Sign up" : "Have an account? Log in";
  showError("authError", "");
});

el("authBtn").addEventListener("click", async function () {
  var email = el("email").value.trim();
  var pw = el("password").value;
  if (!email || !pw) { showError("authError", "Please enter email and password."); return; }
  if (pw.length < 6) { showError("authError", "Password must be at least 6 characters."); return; }
  if (!supabaseClient) { showError("authError", "Setup needed. Set Supabase URL and anon key in config.js."); return; }
  el("authBtn").disabled = true;
  var res;
  if (authMode === "login") {
    res = await supabaseClient.auth.signInWithPassword({ email: email, password: pw });
  } else {
    res = await supabaseClient.auth.signUp({ email: email, password: pw });
  }
  el("authBtn").disabled = false;
  if (res.error) { showError("authError", res.error.message); return; }
  showError("authError", "");
  await checkSession();
});

el("logoutBtn").addEventListener("click", async function () {
  if (supabaseClient) await supabaseClient.auth.signOut();
  currentUser = null;
  currentList = null;
  showAuth();
});

async function checkSession() {
  var result = await supabaseClient.auth.getSession();
  if (result.data && result.data.session) {
    currentUser = result.data.session.user;
    showApp();
  } else {
    showAuth();
  }
}
function showAuth() {
  el("authCard").style.display = "block";
  el("appCard").style.display = "none";
  el("logoutBtn").style.display = "none";
}
function showApp() {
  el("authCard").style.display = "none";
  el("appCard").style.display = "block";
  el("logoutBtn").style.display = "inline-block";
  el("userEmail").textContent = currentUser.email;
  loadLists();
}

el("addListBtn").addEventListener("click", async function () {
  var name = el("newListName").value.trim();
  if (!name) { showError("listError", "Please enter a list name."); return; }
  var res = await supabaseClient.from("lists").insert({ user_id: currentUser.id, name: name });
  if (res.error) { showError("listError", res.error.message); return; }
  el("newListName").value = "";
  showError("listError", "");
  loadLists();
});

async function loadLists() {
  var res = await supabaseClient.from("lists").select("*, items(id,done)").order("created_at", { ascending: false });
  if (res.error) { showError("listError", res.error.message); return; }
  var box = el("lists");
  box.innerHTML = "";
  if (!res.data || res.data.length === 0) {
    box.innerHTML = '<p class="muted">No lists yet. Create your first list above.</p>';
    return;
  }
  res.data.forEach(function (list) {
    var openCount = (list.items || []).filter(function (i) { return !i.done; }).length;
    var div = document.createElement("div");
    div.className = "list-row";
    var left = document.createElement("span");
    left.innerHTML = "<b>" + escapeHtml(list.name) + "</b><br><span class='muted'>" + openCount + " open</span>";
    var actions = document.createElement("span");
    actions.className = "actions";
    var openBtn = document.createElement("button");
    openBtn.className = "btn"; openBtn.type = "button"; openBtn.textContent = "Open";
    openBtn.addEventListener("click", function () { openList(list); });
    var renameBtn = document.createElement("button");
    renameBtn.className = "btn"; renameBtn.type = "button"; renameBtn.textContent = "Rename";
    renameBtn.addEventListener("click", async function () {
      var n = prompt("Rename list", list.name);
      if (n && n.trim()) {
        await supabaseClient.from("lists").update({ name: n.trim() }).eq("id", list.id);
        loadLists();
      }
    });
    var delBtn = document.createElement("button");
    delBtn.className = "btn"; delBtn.type = "button"; delBtn.textContent = "Delete";
    delBtn.addEventListener("click", async function () {
      if (confirm("Delete this list and all its items?")) {
        await supabaseClient.from("lists").delete().eq("id", list.id);
        if (currentList && currentList.id === list.id) { currentList = null; el("itemsSection").style.display = "none"; }
        loadLists();
      }
    });
    actions.appendChild(openBtn); actions.appendChild(renameBtn); actions.appendChild(delBtn);
    div.appendChild(left); div.appendChild(actions);
    box.appendChild(div);
  });
}

function openList(list) {
  currentList = list;
  el("itemsSection").style.display = "block";
  el("currentListName").textContent = list.name;
  loadItems();
}
el("backBtn").addEventListener("click", function () {
  el("itemsSection").style.display = "none";
  currentList = null;
  loadLists();
});
el("filter").addEventListener("change", function (e) {
  currentFilter = e.target.value;
  loadItems();
});

el("addItemBtn").addEventListener("click", async function () {
  if (!currentList) return;
  var text = el("newItemText").value.trim();
  var due = el("newItemDue").value || null;
  if (!text) { showError("itemError", "Please enter item text."); return; }
  var res = await supabaseClient.from("items").insert({ list_id: currentList.id, user_id: currentUser.id, text: text, due_date: due, done: false });
  if (res.error) { showError("itemError", res.error.message); return; }
  el("newItemText").value = ""; el("newItemDue").value = "";
  showError("itemError", "");
  loadItems(); loadLists();
});

el("clearBtn").addEventListener("click", async function () {
  if (!currentList) return;
  await supabaseClient.from("items").delete().eq("list_id", currentList.id).eq("done", true);
  loadItems(); loadLists();
});

async function loadItems() {
  if (!currentList) return;
  var res = await supabaseClient.from("items").select("*").eq("list_id", currentList.id).order("created_at", { ascending: true });
  if (res.error) { showError("itemError", res.error.message); return; }
  var all = res.data || [];
  var openCount = all.filter(function (r) { return !r.done; }).length;
  el("openCount").textContent = openCount + " open";
  var rows = all;
  if (currentFilter === "open") rows = all.filter(function (r) { return !r.done; });
  if (currentFilter === "done") rows = all.filter(function (r) { return r.done; });
  if (currentFilter === "all") {
    rows = all.slice().sort(function (a, b) { return Number(a.done) - Number(b.done); });
  }
  var box = el("items");
  box.innerHTML = "";
  if (rows.length === 0) { box.innerHTML = "<li>No items in this filter.</li>"; return; }
  var today = new Date(); today.setHours(0, 0, 0, 0);
  rows.forEach(function (item) {
    var li = document.createElement("li");
    var check = document.createElement("input");
    check.type = "checkbox"; check.checked = !!item.done;
    check.addEventListener("change", async function () {
      await supabaseClient.from("items").update({ done: check.checked }).eq("id", item.id);
      loadItems(); loadLists();
    });
    var span = document.createElement("span");
    span.className = "item-text" + (item.done ? " done" : "");
    span.textContent = item.text;
    var dateSpan = document.createElement("span");
    dateSpan.className = "muted";
    dateSpan.textContent = item.due_date || "";
    li.appendChild(check); li.appendChild(span); li.appendChild(dateSpan);
    if (item.due_date && !item.done) {
      var dueDate = new Date(item.due_date + "T00:00:00");
      if (dueDate < today) {
        var over = document.createElement("span");
        over.className = "overdue"; over.textContent = "Overdue";
        li.appendChild(over);
      }
    }
    var editBtn = document.createElement("button");
    editBtn.className = "btn"; editBtn.type = "button"; editBtn.textContent = "Edit";
    editBtn.addEventListener("click", async function () {
      var n = prompt("Edit item", item.text);
      if (n && n.trim()) {
        await supabaseClient.from("items").update({ text: n.trim() }).eq("id", item.id);
        loadItems();
      }
    });
    var delBtn = document.createElement("button");
    delBtn.className = "btn"; delBtn.type = "button"; delBtn.textContent = "Delete";
    delBtn.addEventListener("click", async function () {
      if (confirm("Delete this item?")) {
        await supabaseClient.from("items").delete().eq("id", item.id);
        loadItems(); loadLists();
      }
    });
    li.appendChild(editBtn); li.appendChild(delBtn);
    box.appendChild(li);
  });
}

// Start
if (!isConfigured()) {
  el("setupBox").style.display = "block";
} else {
  supabaseClient = window.supabase.createClient(window.SUPABASE_URL, window.SUPABASE_ANON_KEY);
  checkSession();
  supabaseClient.auth.onAuthStateChange(function (_event, session) {
    if (session && session.user) { currentUser = session.user; showApp(); }
    else if (!session) { currentUser = null; showAuth(); }
  });
}