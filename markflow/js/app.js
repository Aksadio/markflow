// MarkFlow — AI Markdown Notes App
// ====================================

const STORAGE_KEY = 'markflow_notes';
const API_KEY_STORAGE = 'markflow_api_key';

// --- State ---
let notes = [];
let activeNoteId = null;
let saveTimer = null;
let isPreviewing = false;

// --- DOM ---
const notesList      = document.getElementById('notesList');
const editor         = document.getElementById('editor');
const preview        = document.getElementById('preview');
const titleInput     = document.getElementById('titleInput');
const searchInput    = document.getElementById('searchInput');
const noteCount      = document.getElementById('noteCount');
const emptyState     = document.getElementById('emptyState');
const aiPanel        = document.getElementById('aiPanel');
const aiContent      = document.getElementById('aiContent');
const aiLoading      = document.getElementById('aiLoading');
const aiText         = document.getElementById('aiText');
const toast          = document.getElementById('toast');
const apiModal       = document.getElementById('apiModal');
const apiKeyInput    = document.getElementById('apiKeyInput');
const togglePreviewBtn = document.getElementById('togglePreviewBtn');

// ============================
// STORAGE
// ============================
function loadNotes() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    notes = raw ? JSON.parse(raw) : [];
  } catch { notes = []; }
}

function saveNotes() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
}

function getApiKey() { return localStorage.getItem(API_KEY_STORAGE) || ''; }
function setApiKey(k) { localStorage.setItem(API_KEY_STORAGE, k); }

// ============================
// NOTE HELPERS
// ============================
function makeNote() {
  return {
    id: Date.now().toString(),
    title: 'Untitled',
    body: '',
    created: new Date().toISOString(),
    updated: new Date().toISOString(),
  };
}

function findNote(id) { return notes.find(n => n.id === id); }

function activeNote() { return findNote(activeNoteId); }

function formatDate(iso) {
  const d = new Date(iso);
  const now = new Date();
  const diff = now - d;
  if (diff < 60000) return 'Just now';
  if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`;
  if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`;
  return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

function noteSnippet(body) {
  const plain = body.replace(/[#*`>\-_\[\]()!]+/g, '').trim();
  return plain.substring(0, 60) || 'Empty note';
}

// ============================
// RENDER
// ============================
function renderSidebar(filter = '') {
  const filtered = notes.filter(n =>
    n.title.toLowerCase().includes(filter) ||
    n.body.toLowerCase().includes(filter)
  ).sort((a, b) => new Date(b.updated) - new Date(a.updated));

  notesList.innerHTML = '';
  filtered.forEach(n => {
    const item = document.createElement('div');
    item.className = 'note-item' + (n.id === activeNoteId ? ' active' : '');
    item.dataset.id = n.id;
    item.innerHTML = `
      <div class="note-item-title">${escapeHtml(n.title)}</div>
      <div class="note-item-meta">${formatDate(n.updated)} · ${noteSnippet(n.body)}</div>
    `;
    item.addEventListener('click', () => selectNote(n.id));
    notesList.appendChild(item);
  });

  noteCount.textContent = `${notes.length} note${notes.length !== 1 ? 's' : ''}`;
}

function renderEditor() {
  const note = activeNote();
  if (!note) {
    emptyState.classList.remove('hidden');
    editor.classList.add('hidden');
    preview.classList.add('hidden');
    titleInput.value = '';
    editor.value = '';
    aiPanel.classList.add('hidden');
    return;
  }

  emptyState.classList.add('hidden');
  titleInput.value = note.title;
  editor.value = note.body;

  if (isPreviewing) {
    editor.classList.add('hidden');
    preview.classList.remove('hidden');
    renderPreview(note.body);
  } else {
    editor.classList.remove('hidden');
    preview.classList.add('hidden');
  }
}

function renderPreview(md) {
  if (typeof marked !== 'undefined') {
    preview.innerHTML = marked.parse(md || '');
  } else {
    preview.innerHTML = `<pre>${escapeHtml(md)}</pre>`;
  }
}

function escapeHtml(str) {
  return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

// ============================
// ACTIONS
// ============================
function newNote() {
  const note = makeNote();
  notes.unshift(note);
  saveNotes();
  selectNote(note.id);
  renderSidebar(searchInput.value.toLowerCase());
  setTimeout(() => titleInput.focus(), 50);
}

function selectNote(id) {
  activeNoteId = id;
  aiPanel.classList.add('hidden');
  renderEditor();
  renderSidebar(searchInput.value.toLowerCase());
}

function deleteNote() {
  if (!activeNoteId) return;
  if (!confirm('Delete this note?')) return;
  notes = notes.filter(n => n.id !== activeNoteId);
  saveNotes();
  activeNoteId = notes.length ? notes[0].id : null;
  renderSidebar();
  renderEditor();
  showToast('Note deleted');
}

function scheduleSave() {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    const note = activeNote();
    if (!note) return;
    note.updated = new Date().toISOString();
    saveNotes();
    renderSidebar(searchInput.value.toLowerCase());
  }, 500);
}

// ============================
// EVENTS
// ============================
document.getElementById('newNoteBtn').addEventListener('click', newNote);
document.getElementById('newNoteBtnLg').addEventListener('click', newNote);
document.getElementById('deleteNoteBtn').addEventListener('click', deleteNote);

titleInput.addEventListener('input', () => {
  const note = activeNote();
  if (!note) return;
  note.title = titleInput.value || 'Untitled';
  scheduleSave();
});

editor.addEventListener('input', () => {
  const note = activeNote();
  if (!note) return;
  note.body = editor.value;
  scheduleSave();
});

// Tab support in editor
editor.addEventListener('keydown', e => {
  if (e.key === 'Tab') {
    e.preventDefault();
    const start = editor.selectionStart;
    const end = editor.selectionEnd;
    editor.value = editor.value.substring(0, start) + '  ' + editor.value.substring(end);
    editor.selectionStart = editor.selectionEnd = start + 2;
    const note = activeNote();
    if (note) { note.body = editor.value; scheduleSave(); }
  }
});

searchInput.addEventListener('input', () => {
  renderSidebar(searchInput.value.toLowerCase());
});

togglePreviewBtn.addEventListener('click', () => {
  isPreviewing = !isPreviewing;
  togglePreviewBtn.innerHTML = isPreviewing
    ? `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z"/></svg> Edit`
    : `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg> Preview`;
  renderEditor();
});

document.getElementById('closeAiBtn').addEventListener('click', () => {
  aiPanel.classList.add('hidden');
});

// ============================
// AI SUMMARY
// ============================
document.getElementById('summarizeBtn').addEventListener('click', async () => {
  const note = activeNote();
  if (!note || !note.body.trim()) {
    showToast('Write something first!');
    return;
  }

  let apiKey = getApiKey();
  if (!apiKey) {
    showApiModal();
    return;
  }

  aiPanel.classList.remove('hidden');
  aiLoading.classList.remove('hidden');
  aiText.textContent = '';

  try {
    const res = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
        'anthropic-dangerous-direct-browser-access': 'true',
      },
      body: JSON.stringify({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 400,
        messages: [{
          role: 'user',
          content: `Summarize the following Markdown note in 3-4 concise sentences. Focus on key ideas and any action items. Do not use markdown formatting in your response.\n\n---\nTitle: ${note.title}\n\n${note.body}`
        }]
      })
    });

    const data = await res.json();

    if (!res.ok) {
      const msg = data?.error?.message || 'API error';
      if (msg.includes('api_key') || res.status === 401) {
        localStorage.removeItem(API_KEY_STORAGE);
        showToast('Invalid API key — please re-enter it');
        aiPanel.classList.add('hidden');
        showApiModal();
        return;
      }
      throw new Error(msg);
    }

    const text = data.content?.[0]?.text || 'No summary returned.';
    aiLoading.classList.add('hidden');
    aiText.textContent = text;
  } catch (err) {
    aiLoading.classList.add('hidden');
    aiText.textContent = `Error: ${err.message}`;
  }
});

// ============================
// API KEY MODAL
// ============================
function showApiModal() {
  apiKeyInput.value = getApiKey();
  apiModal.classList.remove('hidden');
  setTimeout(() => apiKeyInput.focus(), 50);
}

document.getElementById('modalSave').addEventListener('click', () => {
  const key = apiKeyInput.value.trim();
  if (!key.startsWith('sk-ant')) {
    showToast('Key should start with sk-ant…');
    return;
  }
  setApiKey(key);
  apiModal.classList.add('hidden');
  showToast('API key saved ✓');
});

document.getElementById('modalCancel').addEventListener('click', () => {
  apiModal.classList.add('hidden');
});

apiModal.addEventListener('click', e => {
  if (e.target === apiModal) apiModal.classList.add('hidden');
});

apiKeyInput.addEventListener('keydown', e => {
  if (e.key === 'Enter') document.getElementById('modalSave').click();
});

// ============================
// TOAST
// ============================
let toastTimer;
function showToast(msg) {
  toast.textContent = msg;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 2500);
}

// ============================
// KEYBOARD SHORTCUTS
// ============================
document.addEventListener('keydown', e => {
  if ((e.ctrlKey || e.metaKey) && e.key === 'n') { e.preventDefault(); newNote(); }
  if ((e.ctrlKey || e.metaKey) && e.key === 'p') { e.preventDefault(); togglePreviewBtn.click(); }
  if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); document.getElementById('summarizeBtn').click(); }
  if ((e.ctrlKey || e.metaKey) && e.key === 's') { e.preventDefault(); showToast('Auto-saved ✓'); }
});

// ============================
// LOAD MARKED.JS DYNAMICALLY
// ============================
function loadMarked() {
  return new Promise((res) => {
    if (typeof marked !== 'undefined') return res();
    const s = document.createElement('script');
    s.src = 'https://cdn.jsdelivr.net/npm/marked/marked.min.js';
    s.onload = res;
    document.head.appendChild(s);
  });
}

// ============================
// INIT
// ============================
async function init() {
  await loadMarked();
  loadNotes();

  if (notes.length === 0) {
    // Seed a welcome note
    const welcome = makeNote();
    welcome.title = 'Welcome to MarkFlow ✦';
    welcome.body = `# Welcome to MarkFlow ✦

A minimal, AI-powered Markdown notes app.

## Features
- **Write** in Markdown with live syntax
- **Preview** rendered output anytime (Ctrl+P)
- **AI Summary** — hit the ⚡ button to summarize any note with Claude (Ctrl+Enter)
- **Search** notes instantly from the sidebar
- **Auto-saves** as you type — no manual save needed

## Shortcuts
| Action | Shortcut |
|---|---|
| New note | Ctrl+N |
| Toggle preview | Ctrl+P |
| AI Summary | Ctrl+Enter |

## Markdown Quick Reference

> Blockquotes look like this

\`\`\`
code blocks too
\`\`\`

Happy writing! ✦
`;
    notes.push(welcome);
    saveNotes();
    activeNoteId = welcome.id;
  } else {
    activeNoteId = notes.sort((a, b) => new Date(b.updated) - new Date(a.updated))[0]?.id || null;
  }

  renderSidebar();
  renderEditor();
}

init();
