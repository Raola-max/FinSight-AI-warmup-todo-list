// FinSight AI - ATF Warmup To-Do List
// Stack: HTML, CSS, JavaScript, Supabase Auth + Supabase Database

const setupBox = document.getElementById('setupBox');
const authSection = document.getElementById('authSection');
const appSection = document.getElementById('appSection');
const emailInput = document.getElementById('email');
const passwordInput = document.getElementById('password');
const togglePasswordBtn = document.getElementById('togglePassword');
const authError = document.getElementById('authError');
const tabLogin = document.getElementById('tabLogin');
const tabSignup = document.getElementById('tabSignup');
const authTitle = document.getElementById('authTitle');
const authHint = document.getElementById('authHint');
const confirmWrap = document.getElementById('confirmWrap');
const confirmPasswordInput = document.getElementById('confirmPassword');
const toggleConfirmPasswordBtn = document.getElementById('toggleConfirmPassword');
const authSubmitBtn = document.getElementById('authSubmitBtn');
const authSwitchLink = document.getElementById('authSwitchLink');
const authModeNote = document.getElementById('authModeNote');
let authMode = 'login';
const logoutBtn = document.getElementById('logoutBtn');
const listNameInput = document.getElementById('listName');
const createListBtn = document.getElementById('createListBtn');
const listsError = document.getElementById('listsError');
const listsUl = document.getElementById('lists');
const listTitle = document.getElementById('listTitle');
const renameListBtn = document.getElementById('renameListBtn');
const deleteListBtn = document.getElementById('deleteListBtn');
const itemTextInput = document.getElementById('itemText');
const addItemBtn = document.getElementById('addItemBtn');
const itemError = document.getElementById('itemError');
const itemsUl = document.getElementById('items');
const emptyFilterMsg = document.getElementById('emptyFilterMsg');
const clearBtn = document.getElementById('clearBtn');
const filterAllBtn = document.getElementById('filterAll');
const filterOpenBtn = document.getElementById('filterOpen');
const filterDoneBtn = document.getElementById('filterDone');

let supabaseClient = null;
function hideSplash() {
  const splash = document.getElementById('splash');
  if (splash) splash.classList.add('hide');
}
setTimeout(hideSplash, 600);
let currentUser = null;
let currentListId = null;
let currentListName = '';
let currentFilter = 'all';
let allItems = [];
let rateLimitTimer = null;

// Password toggle
if (togglePasswordBtn && passwordInput) {
  togglePasswordBtn.addEventListener('click', () => {
    const isHidden = passwordInput.type === 'password';
    passwordInput.type = isHidden ? 'text' : 'password';
    togglePasswordBtn.textContent = isHidden ? 'Hide' : 'Show';
    togglePasswordBtn.setAttribute('aria-label', isHidden ? 'Hide password' : 'Show password');
    passwordInput.focus();
  });
}

if (toggleConfirmPasswordBtn && confirmPasswordInput) {
  toggleConfirmPasswordBtn.addEventListener('click', () => {
    const isHidden = confirmPasswordInput.type === 'password';
    confirmPasswordInput.type = isHidden ? 'text' : 'password';
    toggleConfirmPasswordBtn.textContent = isHidden ? 'Hide' : 'Show';
    toggleConfirmPasswordBtn.setAttribute('aria-label', isHidden ? 'Hide confirm password' : 'Show confirm password');
    confirmPasswordInput.focus();
  });
}

// Config check
const SUPABASE_URL = window.SUPABASE_URL;
const SUPABASE_ANON_KEY = window.SUPABASE_ANON_KEY;

if (!SUPABASE_URL || !SUPABASE_ANON_KEY || SUPABASE_URL.includes('YOUR-PROJECT')) {
  setupBox.classList.remove('hidden');
  authSection.classList.add('hidden');
} else {
  supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
  checkSession();
}

async function checkSession() {
  const { data } = await supabaseClient.auth.getSession();
  if (data.session && data.session.user) {
    currentUser = data.session.user;
    showApp();
  } else {
    showAuth();
  }
}

function showAuth() {
  authSection.classList.remove('hidden');
  appSection.classList.add('hidden');
}

function showApp() {
  authSection.classList.add('hidden');
  appSection.classList.remove('hidden');
  loadLists();
}

function showAuthError(message) {
  authError.textContent = message;
}

function showRateLimitNotice(seconds) {
  if (rateLimitTimer) clearInterval(rateLimitTimer);
  let left = seconds;
  authError.textContent = 'Too many tries. Please wait ' + left + ' seconds, then try again.';
  rateLimitTimer = setInterval(() => {
    left = left - 1;
    if (left <= 0) {
      clearInterval(rateLimitTimer);
      authError.textContent = 'You can try again now.';
      return;
    }
    authError.textContent = 'Too many tries. Please wait ' + left + ' seconds, then try again.';
  }, 1000);
}

function handleAuthError(error) {
  if (!error) return;
  const msg = (error.message || '').toLowerCase();
  if (msg.includes('too many') || msg.includes('rate') || msg.includes('rate limit')) {
    showRateLimitNotice(30);
  } else {
    showAuthError(error.message);
  }
}

function cleanError(el) { if (el) el.textContent = ''; }

function setAuthMode(mode) {
  authMode = mode;
  const isSignup = mode === 'signup';
  tabLogin.classList.toggle('active', !isSignup);
  tabSignup.classList.toggle('active', isSignup);
  tabLogin.setAttribute('aria-selected', String(!isSignup));
  tabSignup.setAttribute('aria-selected', String(isSignup));
  authTitle.textContent = isSignup ? 'Create your account' : 'Welcome back';
  authHint.textContent = isSignup ? 'Join FinSight AI to create your first list.' : 'Log in to see your lists.';
  confirmWrap.classList.toggle('hidden', !isSignup);
  authSubmitBtn.textContent = isSignup ? 'Create account' : 'Log In';
  authSubmitBtn.classList.toggle('primary', !isSignup);
  authSubmitBtn.classList.toggle('navy', isSignup);
  authSwitchLink.textContent = isSignup ? 'Already have an account? Log in' : 'New here? Create an account';
  authModeNote.textContent = isSignup ? 'You are on Create Account.' : 'You are on Log In.';
  passwordInput.setAttribute('autocomplete', isSignup ? 'new-password' : 'current-password');
  cleanError(authError);
}

tabLogin.addEventListener('click', () => setAuthMode('login'));
tabSignup.addEventListener('click', () => setAuthMode('signup'));
authSwitchLink.addEventListener('click', () => setAuthMode(authMode === 'login' ? 'signup' : 'login'));

authSubmitBtn.addEventListener('click', async () => {
  cleanError(authError);
  const email = emailInput.value.trim();
  const password = passwordInput.value;
  if (!email || !password) { showAuthError('Please enter email and password.'); return; }
  if (authMode === 'signup') {
    if (password.length < 6) { showAuthError('Password must be at least 6 characters.'); return; }
    if (confirmPasswordInput.value !== password) { showAuthError('Passwords do not match. Please type the same password twice.'); return; }
    const { data, error } = await supabaseClient.auth.signUp({ email, password });
    if (error) { handleAuthError(error); return; }
    if (data.user) {
      currentUser = data.user;
      showApp();
    } else {
      showAuthError('Check your email to confirm your account, then log in.');
      setAuthMode('login');
    }
    return;
  }
  const { data, error } = await supabaseClient.auth.signInWithPassword({ email, password });
  if (error) { handleAuthError(error); return; }
  currentUser = data.user;
  showApp();
});

logoutBtn.addEventListener('click', async () => {
  await supabaseClient.auth.signOut();
  currentUser = null;
  currentListId = null;
  showAuth();
});

// Lists
async function loadLists() {
  cleanError(listsError);
  const { data, error } = await supabaseClient
    .from('lists')
    .select('id, name, created_at')
    .eq('user_id', currentUser.id)
    .order('created_at', { ascending: true });
  if (error) { listsError.textContent = error.message; return; }
  listsUl.innerHTML = '';
  if (!data || data.length === 0) {
    listsUl.innerHTML = '<li>No lists yet. Create your first list above.</li>';
    listTitle.textContent = 'Select a list';
    itemsUl.innerHTML = '';
    emptyFilterMsg.textContent = '';
    return;
  }
  for (const list of data) {
    const { data: items } = await supabaseClient
      .from('items')
      .select('id, is_done')
      .eq('list_id', list.id)
      .eq('user_id', currentUser.id);
    const openCount = items ? items.filter(i => !i.is_done).length : 0;
    const li = document.createElement('li');
    if (list.id === currentListId) li.classList.add('active');
    const btn = document.createElement('button');
    btn.className = 'list-name';
    btn.type = 'button';
    btn.textContent = list.name + ' (' + openCount + ' open)';
    btn.addEventListener('click', () => { currentListId = list.id; currentListName = list.name; loadLists(); loadItems(); });
    li.appendChild(btn);
    listsUl.appendChild(li);
  }
  if (!currentListId && data.length > 0) {
    currentListId = data[0].id;
    currentListName = data[0].name;
  }
  loadItems();
}

createListBtn.addEventListener('click', async () => {
  cleanError(listsError);
  const name = listNameInput.value.trim();
  if (!name) { listsError.textContent = 'Please enter a list name.'; return; }
  const { data, error } = await supabaseClient
    .from('lists')
    .insert({ user_id: currentUser.id, name: name })
    .select()
    .single();
  if (error) { listsError.textContent = error.message; return; }
  listNameInput.value = '';
  currentListId = data.id;
  currentListName = data.name;
  loadLists();
});

renameListBtn.addEventListener('click', async () => {
  if (!currentListId) { listsError.textContent = 'Please select a list first.'; return; }
  const newName = prompt('Rename list', currentListName);
  if (!newName) return;
  const cleanName = newName.trim();
  if (!cleanName) return;
  const { error } = await supabaseClient
    .from('lists')
    .update({ name: cleanName })
    .eq('id', currentListId)
    .eq('user_id', currentUser.id);
  if (error) { listsError.textContent = error.message; return; }
  currentListName = cleanName;
  loadLists();
});

deleteListBtn.addEventListener('click', async () => {
  if (!currentListId) { listsError.textContent = 'Please select a list first.'; return; }
  const ok = confirm('Delete list "' + currentListName + '" and all its items? This cannot be undone.');
  if (!ok) return;
  const { error } = await supabaseClient
    .from('lists')
    .delete()
    .eq('id', currentListId)
    .eq('user_id', currentUser.id);
  if (error) { listsError.textContent = error.message; return; }
  currentListId = null;
  currentListName = '';
  loadLists();
});

// Items
async function loadItems() {
  cleanError(itemError);
  if (!currentListId) {
    itemsUl.innerHTML = '';
    emptyFilterMsg.textContent = 'Select a list to see its items.';
    listTitle.textContent = 'Select a list';
    return;
  }
  listTitle.textContent = currentListName;
  const { data, error } = await supabaseClient
    .from('items')
    .select('id, list_id, text, is_done, created_at')
    .eq('list_id', currentListId)
    .eq('user_id', currentUser.id)
    .order('created_at', { ascending: true });
  if (error) { itemError.textContent = error.message; return; }
  allItems = data || [];
  renderItems();
}

function renderItems() {
  let filtered = allItems;
  if (currentFilter === 'open') filtered = allItems.filter(i => !i.is_done);
  if (currentFilter === 'done') filtered = allItems.filter(i => i.is_done);
  itemsUl.innerHTML = '';
  if (!filtered || filtered.length === 0) {
    if (currentFilter === 'open') emptyFilterMsg.textContent = 'No open tasks right now. Nice work, you are all caught up.';
    else if (currentFilter === 'done') emptyFilterMsg.textContent = 'No completed tasks yet. Tick an item done and it will show here.';
    else emptyFilterMsg.textContent = 'No tasks yet. Add your first task above.';
    return;
  }
  emptyFilterMsg.textContent = '';
  for (const item of filtered) {
    const li = document.createElement('li');
    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.checked = !!item.is_done;
    checkbox.setAttribute('aria-label', 'Mark ' + item.text + ' as done');
    checkbox.addEventListener('change', async () => {
      await supabaseClient.from('items').update({ is_done: checkbox.checked }).eq('id', item.id).eq('user_id', currentUser.id);
      loadItems();
      loadLists();
    });
    const span = document.createElement('span');
    span.className = 'item-text' + (item.is_done ? ' done' : '');
    span.textContent = item.text;
    const editBtn = document.createElement('button');
    editBtn.className = 'small-btn';
    editBtn.type = 'button';
    editBtn.textContent = 'Edit';
    editBtn.addEventListener('click', async () => {
      const newText = prompt('Edit item', item.text);
      if (!newText) return;
      const clean = newText.trim();
      if (!clean) return;
      await supabaseClient.from('items').update({ text: clean }).eq('id', item.id).eq('user_id', currentUser.id);
      loadItems();
    });
    const delBtn = document.createElement('button');
    delBtn.className = 'small-btn';
    delBtn.type = 'button';
    delBtn.textContent = 'Delete';
    delBtn.addEventListener('click', async () => {
      const ok = confirm('Delete this item?');
      if (!ok) return;
      await supabaseClient.from('items').delete().eq('id', item.id).eq('user_id', currentUser.id);
      loadItems();
      loadLists();
    });
    li.appendChild(checkbox);
    li.appendChild(span);
    li.appendChild(editBtn);
    li.appendChild(delBtn);
    itemsUl.appendChild(li);
  }
}

addItemBtn.addEventListener('click', async () => {
  cleanError(itemError);
  if (!currentListId) { itemError.textContent = 'Please select a list first.'; return; }
  const text = itemTextInput.value.trim();
  if (!text) { itemError.textContent = 'Please enter an item.'; return; }
  const { error } = await supabaseClient
    .from('items')
    .insert({ list_id: currentListId, user_id: currentUser.id, text: text, is_done: false });
  if (error) { itemError.textContent = error.message; return; }
  itemTextInput.value = '';
  loadItems();
  loadLists();
});

itemTextInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') addItemBtn.click();
});

function setFilter(filter) {
  currentFilter = filter;
  filterAllBtn.classList.toggle('active', filter === 'all');
  filterOpenBtn.classList.toggle('active', filter === 'open');
  filterDoneBtn.classList.toggle('active', filter === 'done');
  renderItems();
}

filterAllBtn.addEventListener('click', () => setFilter('all'));
filterOpenBtn.addEventListener('click', () => setFilter('open'));
filterDoneBtn.addEventListener('click', () => setFilter('done'));

clearBtn.addEventListener('click', async () => {
  if (!currentListId) return;
  const doneItems = allItems.filter(i => i.is_done);
  if (doneItems.length === 0) { itemError.textContent = 'No completed items to clear.'; return; }
  const ok = confirm('Clear ' + doneItems.length + ' completed item(s)?');
  if (!ok) return;
  const { error } = await supabaseClient
    .from('items')
    .delete()
    .eq('list_id', currentListId)
    .eq('user_id', currentUser.id)
    .eq('is_done', true);
  if (error) { itemError.textContent = error.message; return; }
  loadItems();
  loadLists();
});