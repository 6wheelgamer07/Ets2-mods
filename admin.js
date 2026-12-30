/* Owner upload page: sign in, claim, cover upload and mod publishing. */
const $ = (sel, root = document) => root.querySelector(sel);
const esc = (s) => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const MAX_COVER = 5 * 1024 * 1024;
const STATES = ['stateLoading', 'stateSignedOut', 'stateClaim', 'stateNotOwner', 'stateOwner'];

function show(stateId) {
  STATES.forEach((id) => ($('#' + id).hidden = id !== stateId));
}

function whoText(user) {
  if (!user) return 'Freebuff user';
  return user.name || user.email || 'Freebuff user';
}

function showError(el, message) {
  el.textContent = message;
  el.hidden = false;
}
function hideError(el) {
  el.hidden = true;
  el.textContent = '';
}

function todayLabel() {
  const months = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
  const d = new Date();
  return `${String(d.getDate()).padStart(2, '0')} ${months[d.getMonth()]} ${d.getFullYear()}`;
}

async function readJson(res) {
  try {
    return await res.json();
  } catch {
    return {};
  }
}

/* ---------- Boot: check sign in + owner ---------- */
async function boot() {
  show('stateLoading');
  let me;
  try {
    const res = await fetch('/api/admin/me', { headers: { Accept: 'application/json' }, credentials: 'same-origin' });
    me = await readJson(res);
    if (!res.ok) throw new Error(me.error || 'Server error');
  } catch (err) {
    $('#stateLoading').innerHTML = `<h2>Cannot reach the server</h2><p>${esc(err.message || 'Try again in a minute.')}</p>`;
    return;
  }
  if (!me.user) {
    show('stateSignedOut');
    return;
  }
  if (me.isOwner) {
    $('#ownerWho').textContent = whoText(me.user);
    show('stateOwner');
    loadAdminList();
    loadVisitors();
    if (!visitorTimer) visitorTimer = setInterval(() => { if (!$('#stateOwner').hidden) loadVisitors(); }, 15000);
    return;
  }
  if (!me.hasOwner) {
    $('#claimWho').textContent = whoText(me.user);
    hideError($('#claimError'));
    show('stateClaim');
    return;
  }
  $('#notOwnerWho').textContent = whoText(me.user);
  show('stateNotOwner');
}

/* ---------- Claim owner ---------- */
$('#claimForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const errEl = $('#claimError');
  hideError(errEl);
  const code = $('#claimCode').value.trim();
  if (!code) return showError(errEl, 'Enter the claim code.');
  const btn = $('#claimBtn');
  btn.disabled = true;
  btn.textContent = 'CLAIMING...';
  try {
    const res = await fetch('/api/owner/claim', {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ code }),
    });
    const data = await readJson(res);
    if (!res.ok) throw new Error(data.error || 'Claim failed.');
    await boot();
  } catch (err) {
    showError(errEl, err.message || 'Claim failed.');
  } finally {
    btn.disabled = false;
    btn.textContent = 'CLAIM OWNER';
  }
});

/* ---------- Cover picker ---------- */
let coverFile = null;
const coverInput = $('#coverFile');
const coverPreview = $('#coverPreview');
const coverText = $('#coverDropText');

coverInput.addEventListener('change', () => {
  const file = coverInput.files && coverInput.files[0];
  if (!file) return;
  hideError($('#uploadError'));
  if (!/^image\/(jpeg|png|webp)$/.test(file.type)) {
    coverFile = null;
    coverInput.value = '';
    showError($('#uploadError'), 'Use a JPG, PNG or WebP image.');
    return;
  }
  if (file.size > MAX_COVER) {
    coverFile = null;
    coverInput.value = '';
    showError($('#uploadError'), 'Image is too large. Max 5 MB.');
    return;
  }
  coverFile = file;
  const url = URL.createObjectURL(file);
  coverPreview.src = url;
  coverPreview.hidden = false;
  coverText.innerHTML = '<b>CHANGE COVER IMAGE</b><small>' + esc(file.name) + '</small>';
});

function resetCover() {
  coverFile = null;
  coverInput.value = '';
  coverPreview.hidden = true;
  coverPreview.removeAttribute('src');
  coverText.innerHTML = '<b>CHOOSE COVER IMAGE</b><small>JPG, PNG or WebP · max 5 MB</small>';
}

/* ---------- Upload form ---------- */
$('#fDate').value = todayLabel();

$('#uploadForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const errEl = $('#uploadError');
  const okEl = $('#uploadOk');
  hideError(errEl);
  okEl.hidden = true;

  const title = $('#fTitle').value.trim();
  const category = $('#fCategory').value;
  const date = $('#fDate').value.trim();
  const desc = $('#fDesc').value.trim();
  const download = $('#fDownload').value.trim();
  const host = $('#fHost').value.trim() || 'ShareMods';
  const video = $('#fVideo').value.trim();
  const post = $('#fPost').value.trim();
  const password = $('#fPassword').checked;

  if (!coverFile) return showError(errEl, 'Choose a cover image first.');
  if (title.length < 2) return showError(errEl, 'Enter a mod title.');
  if (date.length < 2) return showError(errEl, 'Enter the release date.');
  if (desc.length < 2) return showError(errEl, 'Enter a description.');
  if (!/^https?:\/\//i.test(download)) return showError(errEl, 'Download link must start with http:// or https://.');
  if (video && !/^https?:\/\//i.test(video)) return showError(errEl, 'Video link must start with http:// or https://.');
  if (post && !/^https?:\/\//i.test(post)) return showError(errEl, 'Blog post link must start with http:// or https://.');

  const btn = $('#uploadBtn');
  btn.disabled = true;
  btn.textContent = 'UPLOADING COVER...';
  try {
    const upRes = await fetch('/api/upload', {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'Content-Type': coverFile.type, Accept: 'application/json' },
      body: coverFile,
    });
    const upData = await readJson(upRes);
    if (!upRes.ok) throw new Error(upData.error || 'Cover upload failed.');

    btn.textContent = 'PUBLISHING MOD...';
    const res = await fetch('/api/mods', {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ title, category, date, desc, download, host, video, post, password, cover: upData.url }),
    });
    const data = await readJson(res);
    if (!res.ok) throw new Error(data.error || 'Could not publish the mod.');

    okEl.innerHTML = `PUBLISHED: <strong>${esc(data.mod.title)}</strong> · <a href="/#mod-${esc(data.mod.id)}" target="_blank" rel="noopener">VIEW ON SITE ↗</a>`;
    okEl.hidden = false;

    $('#uploadForm').reset();
    $('#fHost').value = 'ShareMods';
    $('#fDate').value = todayLabel();
    resetCover();
    loadAdminList();
  } catch (err) {
    showError(errEl, err.message || 'Upload failed.');
  } finally {
    btn.disabled = false;
    btn.textContent = 'PUBLISH MOD';
  }
});

/* ---------- Uploaded mods list ---------- */
async function loadAdminList() {
  const hint = $('#adminListHint');
  const list = $('#adminModList');
  hint.textContent = 'Loading...';
  hint.hidden = false;
  list.innerHTML = '';
  try {
    const res = await fetch('/api/mods', { headers: { Accept: 'application/json' }, credentials: 'same-origin' });
    const data = await readJson(res);
    if (!res.ok) throw new Error(data.error || 'Could not load mods.');
    const mods = Array.isArray(data.mods) ? data.mods : [];
    if (!mods.length) {
      hint.textContent = 'No mods uploaded from this page yet. The 16 original releases stay on the site.';
      return;
    }
    hint.hidden = true;
    list.innerHTML = mods.map((m) => `
      <div class="adminModRow" data-id="${esc(m.id)}">
        <img src="${esc(m.cover)}" alt="" loading="lazy">
        <span class="adminModInfo">
          <b>${esc(m.title)}</b>
          <small>${esc(m.category)} · ${esc(m.date)}</small>
        </span>
        <button type="button" class="adminDelete" data-delete="${esc(m.id)}" data-title="${esc(m.title)}">DELETE</button>
      </div>`).join('');
  } catch (err) {
    hint.textContent = err.message || 'Could not load mods.';
  }
}

/* ---------- Registered visitors list ---------- */
let visitorTimer = null;
function visitorTime(iso) {
  if (!iso) return 'never';
  const d = new Date(iso);
  return isNaN(d.getTime()) ? iso : d.toLocaleString();
}
async function loadVisitors() {
  const hint = $('#visitorListHint');
  const list = $('#visitorList');
  if (!list.children.length) {
    hint.textContent = 'Loading...';
    hint.hidden = false;
  }
  try {
    const res = await fetch('/api/visitors', { headers: { Accept: 'application/json' }, credentials: 'same-origin' });
    const data = await readJson(res);
    if (!res.ok) throw new Error(data.error || 'Could not load visitors.');
    const visitors = Array.isArray(data.visitors) ? data.visitors : [];
    if (!visitors.length) {
      list.innerHTML = '';
      hint.textContent = 'No registered visitors yet.';
      hint.hidden = false;
      return;
    }
    hint.hidden = true;
    list.innerHTML = visitors.map((v) => {
      const online = Number(v.active_sessions || 0) > 0;
      return `
      <div class="adminModRow" data-id="${esc(v.id)}">
        <span class="adminModInfo">
          <b>${esc(v.email)}${online ? ' <span class="visitorOnline">● ONLINE</span>' : ''}</b>
          <small>Joined ${esc(visitorTime(v.created_at))} · Last login ${esc(visitorTime(v.last_login_at))} · ${Number(v.login_count || 0)} login(s)</small>
          ${v.yt_channel ? `<small class="visitorYt"><a href="${esc(v.yt_channel)}" target="_blank" rel="noopener">${esc(v.yt_channel)}</a></small>` : ''}
        </span>
        <button type="button" class="adminDelete" data-vdelete="${esc(v.id)}" data-email="${esc(v.email)}">DELETE</button>
      </div>`;
    }).join('');
  } catch (err) {
    hint.textContent = err.message || 'Could not load visitors.';
  }
}

$('#visitorList').addEventListener('click', async (e) => {
  const btn = e.target.closest('[data-vdelete]');
  if (!btn) return;
  const id = btn.dataset.vdelete;
  const email = btn.dataset.email;
  if (!window.confirm(`Delete visitor "${email}"? They will no longer be able to sign in.`)) return;
  btn.disabled = true;
  btn.textContent = '...';
  try {
    const res = await fetch('/api/visitors/' + encodeURIComponent(id), {
      method: 'DELETE',
      credentials: 'same-origin',
      headers: { Accept: 'application/json' },
    });
    const data = await readJson(res);
    if (!res.ok) throw new Error(data.error || 'Delete failed.');
    loadVisitors();
  } catch (err) {
    btn.disabled = false;
    btn.textContent = 'DELETE';
    window.alert(err.message || 'Delete failed.');
  }
});

$('#adminModList').addEventListener('click', async (e) => {
  const btn = e.target.closest('[data-delete]');
  if (!btn) return;
  const id = btn.dataset.delete;
  const title = btn.dataset.title;
  if (!window.confirm(`Delete "${title}" from the site?`)) return;
  btn.disabled = true;
  btn.textContent = '...';
  try {
    const res = await fetch('/api/mods/' + encodeURIComponent(id), {
      method: 'DELETE',
      credentials: 'same-origin',
      headers: { Accept: 'application/json' },
    });
    const data = await readJson(res);
    if (!res.ok) throw new Error(data.error || 'Delete failed.');
    loadAdminList();
  } catch (err) {
    btn.disabled = false;
    btn.textContent = 'DELETE';
    window.alert(err.message || 'Delete failed.');
  }
});

$('#year').textContent = new Date().getFullYear();
boot();
