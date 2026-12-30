/* Owner upload dialog on the home page. No admin page needed.
   The ADD MOD button shows only for the signed-in owner (or with ?owner=1). */
(() => {
  const $ = (sel, root = document) => root.querySelector(sel);
  const esc = (s) => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

  const dialog = $('#uploadDialog');
  const navBtn = $('#navAddMod');
  if (!dialog || !navBtn) return;

  const MAX_COVER = 5 * 1024 * 1024;
  const STATES = ['upLoading', 'upSignedOut', 'upNotOwner', 'upOwner'];
  const ownerParam = new URLSearchParams(location.search).get('owner') === '1' || location.hash === '#addmod';

  let modsCache = [];
  let editingId = null;
  let editingCover = null;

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

  async function fetchMe() {
    try {
      const res = await fetch('/api/admin/me', { headers: { Accept: 'application/json' }, credentials: 'same-origin' });
      const data = await readJson(res);
      return res.ok ? data : null;
    } catch {
      return null;
    }
  }

  /* ---------- Boot ---------- */
  const themeSel = $('#themeSelect');
  const templateSel = $('#templateSelect');
  const effectSel = $('#effectSelect');
  const fxSel = $('#fxSelect');
  const cardSel = $('#cardSelect');
  function showThemeOwner(isOwner) {
    if (themeSel) themeSel.hidden = !isOwner;
    if (templateSel) templateSel.hidden = !isOwner;
    if (effectSel) effectSel.hidden = !isOwner;
    if (fxSel) fxSel.hidden = !isOwner;
    if (cardSel) cardSel.hidden = !isOwner;
  }

  async function refreshButton() {
    const me = await fetchMe();
    const allow = ownerParam || (me && (me.isOwner || me.isAdmin));
    navBtn.hidden = !allow;
    showThemeOwner(ownerParam || (me && me.isOwner));
  }

  async function bootDialog() {
    show('upLoading');
    const me = await fetchMe();
    if (!me) {
      $('#upLoading').innerHTML = '<h2>Cannot reach the server</h2><p class="adminHint">Try again in a minute.</p>';
      return;
    }
    if (me.isOwner || me.isAdmin) {
      showThemeOwner(!!me.isOwner);
      resetForm();
      show('upOwner');
      loadList();
      return;
    }
    if (!me.user) {
      show('upSignedOut');
      return;
    }
    $('#upNotOwnerWho').textContent = whoText(me.user);
    show('upNotOwner');
  }

  function openDialog() {
    if (typeof dialog.showModal === 'function') {
      if (!dialog.open) dialog.showModal();
    } else {
      dialog.setAttribute('open', '');
    }
    bootDialog();
  }
  function closeDialog() {
    if (dialog.open) dialog.close();
    else dialog.removeAttribute('open');
  }

  navBtn.addEventListener('click', openDialog);
  $('#uploadClose').addEventListener('click', closeDialog);
  dialog.addEventListener('click', (e) => {
    if (e.target === dialog) closeDialog();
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
    coverPreview.src = URL.createObjectURL(file);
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

  function syncPaidFields() {
    $('#paidFields').hidden = !$('#fPaid').checked;
  }
  $('#fPaid').addEventListener('change', syncPaidFields);

  /* ---------- Form reset / edit mode ---------- */
  function resetForm() {
    editingId = null;
    editingCover = null;
    $('#uploadForm').reset();
    $('#fHost').value = 'ShareMods';
    $('#fDate').value = todayLabel();
    $('#fPaid').checked = false;
    syncPaidFields();
    resetCover();
    $('#uploadEditBar').hidden = true;
    $('#uploadDialogTitle').innerHTML = 'ADD NEW <em>MOD.</em>';
    $('#uploadBtn').textContent = 'PUBLISH MOD';
    hideError($('#uploadError'));
  }

  const REAL_CATEGORIES = ['Bussid Buses', 'Bussid Trucks', 'ETS2 Mods'];
  function setCategory(category, platform) {
    const sel = $('#fCategory');
    if (REAL_CATEGORIES.includes(category)) {
      sel.value = category;
      return;
    }
    // Old mods may carry a removed category (Paid Mods / Map Mods). Pick a real one.
    sel.value = platform === 'ets2' ? 'ETS2 Mods' : 'Bussid Buses';
  }

  function startEdit(id) {
    const m = modsCache.find((x) => x.id === id);
    if (!m) return;
    editingId = m.id;
    editingCover = m.cover;
    $('#fTitle').value = m.title || '';
    setCategory(m.category, m.platform);
    $('#fDate').value = m.date || todayLabel();
    $('#fDesc').value = m.desc || '';
    $('#fDownload').value = m.download || '';
    $('#fHost').value = m.host || 'ShareMods';
    $('#fVideo').value = m.video || '';
    $('#fPost').value = m.post || '';
    $('#fPassword').checked = !!m.password;
    $('#fPaid').checked = !!m.paid;
    $('#fPrice').value = m.price || '';
    $('#fContact').value = m.contact || '';
    $('#fUnlockCode').value = m.unlockCode || '';
    syncPaidFields();
    coverFile = null;
    coverInput.value = '';
    coverPreview.src = m.cover;
    coverPreview.hidden = false;
    coverText.innerHTML = '<b>CHANGE COVER IMAGE</b><small>Choose a new image or keep this one</small>';
    $('#uploadEditTitle').textContent = m.title;
    $('#uploadEditBar').hidden = false;
    $('#uploadDialogTitle').innerHTML = 'EDIT <em>MOD.</em>';
    $('#uploadBtn').textContent = 'UPDATE MOD';
    hideError($('#uploadError'));
    $('#uploadOk').hidden = true;
    const panel = $('.uploadPanel');
    if (panel) panel.scrollTop = 0;
  }

  $('#uploadEditCancel').addEventListener('click', resetForm);

  /* ---------- Upload / update form ---------- */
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
    const paid = $('#fPaid').checked;
    const price = $('#fPrice').value.trim();
    const contact = $('#fContact').value.trim();
    const unlockCode = $('#fUnlockCode').value.trim();

    if (!coverFile && !editingCover) return showError(errEl, 'Choose a cover image first.');
    if (title.length < 2) return showError(errEl, 'Enter a mod title.');
    if (date.length < 2) return showError(errEl, 'Enter the release date.');
    if (desc.length < 2) return showError(errEl, 'Enter a description.');
    if (!/^https?:\/\//i.test(download)) return showError(errEl, 'Download link must start with http:// or https://.');
    if (video && !/^https?:\/\//i.test(video)) return showError(errEl, 'Video link must start with http:// or https://.');
    if (post && !/^https?:\/\//i.test(post)) return showError(errEl, 'Blog post link must start with http:// or https://.');
    if (paid && !price) return showError(errEl, 'Enter the price for the paid mod.');
    if (paid && !contact) return showError(errEl, 'Enter the payment number or UPI ID for the paid mod.');

    const btn = $('#uploadBtn');
    const isEdit = !!editingId;
    btn.disabled = true;
    btn.textContent = isEdit ? 'UPDATING MOD...' : 'PUBLISHING MOD...';
    try {
      let coverUrl = editingCover || '';
      if (coverFile) {
        btn.textContent = 'UPLOADING COVER...';
        const upRes = await fetch('/api/upload', {
          method: 'POST',
          credentials: 'same-origin',
          headers: { 'Content-Type': coverFile.type, Accept: 'application/json' },
          body: coverFile,
        });
        const upData = await readJson(upRes);
        if (!upRes.ok) throw new Error(upData.error || 'Cover upload failed.');
        coverUrl = upData.url;
      }

      btn.textContent = isEdit ? 'UPDATING MOD...' : 'PUBLISHING MOD...';
      const res = await fetch(isEdit ? '/api/mods/' + encodeURIComponent(editingId) : '/api/mods', {
        method: isEdit ? 'PUT' : 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ title, category, date, desc, download, host, video, post, password, paid, price, contact, unlockCode, cover: coverUrl }),
      });
      const data = await readJson(res);
      if (!res.ok) throw new Error(data.error || (isEdit ? 'Could not update the mod.' : 'Could not publish the mod.'));

      resetForm();
      okEl.innerHTML = `${isEdit ? 'UPDATED' : 'PUBLISHED'}: <strong>${esc(data.mod.title)}</strong> · <a href="#" data-open-mod="${esc(data.mod.id)}">VIEW ON SITE ↗</a>`;
      okEl.hidden = false;

      // Refresh the home page list so the change shows right away.
      if (typeof refreshUploadedMods === 'function') await refreshUploadedMods();
      loadList();
    } catch (err) {
      showError(errEl, err.message || 'Upload failed.');
    } finally {
      btn.disabled = false;
      btn.textContent = editingId ? 'UPDATE MOD' : 'PUBLISH MOD';
    }
  });

  // Click "VIEW ON SITE" in the success message: close dialog and show the mod.
  $('#uploadOk').addEventListener('click', (e) => {
    const link = e.target.closest('[data-open-mod]');
    if (!link) return;
    e.preventDefault();
    const id = link.dataset.openMod;
    closeDialog();
    if (typeof openMod === 'function') {
      document.getElementById('library').scrollIntoView({ behavior: 'smooth', block: 'start' });
      setTimeout(() => openMod(id, { scroll: true }), 350);
    } else {
      location.hash = '#mod-' + id;
    }
  });

  /* ---------- Uploaded mods list (edit / delete) ---------- */
  async function loadList() {
    const hint = $('#upListHint');
    const list = $('#upModList');
    hint.textContent = 'Loading...';
    hint.hidden = false;
    list.innerHTML = '';
    try {
      const res = await fetch('/api/mods', { headers: { Accept: 'application/json' }, credentials: 'same-origin' });
      const data = await readJson(res);
      if (!res.ok) throw new Error(data.error || 'Could not load mods.');
      modsCache = Array.isArray(data.mods) ? data.mods : [];
      if (!modsCache.length) {
        hint.textContent = 'No mods uploaded from this page yet. The 16 original releases stay on the site.';
        return;
      }
      hint.hidden = true;
      list.innerHTML = modsCache.map((m) => `
        <div class="adminModRow" data-id="${esc(m.id)}">
          <img src="${esc(m.cover)}" alt="" loading="lazy">
          <span class="adminModInfo">
            <b>${esc(m.title)}</b>
            <small>${esc(m.category)} · ${esc(m.date)}${m.paid ? ` · PAID ${esc(m.price || '')} · CODE ${esc(m.unlockCode || '')}` : ''}</small>
          </span>
          <button type="button" class="adminEdit" data-edit="${esc(m.id)}">EDIT</button>
          <button type="button" class="adminDelete" data-delete="${esc(m.id)}" data-title="${esc(m.title)}">DELETE</button>
        </div>`).join('');
    } catch (err) {
      hint.textContent = err.message || 'Could not load mods.';
    }
  }

  $('#upModList').addEventListener('click', async (e) => {
    const editBtn = e.target.closest('[data-edit]');
    if (editBtn) {
      startEdit(editBtn.dataset.edit);
      return;
    }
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
      if (editingId === id) resetForm();
      loadList();
      if (typeof refreshUploadedMods === 'function') refreshUploadedMods();
    } catch (err) {
      btn.disabled = false;
      btn.textContent = 'DELETE';
      window.alert(err.message || 'Delete failed.');
    }
  });

  if (ownerParam) openDialog();
  else refreshButton();
})();
