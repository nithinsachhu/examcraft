const STORAGE_KEY = 'examcraft_papers_v1';
const USER_KEY = 'examcraft_user_v1';
const SKIN_KEY = 'examcraft_skin_v1';

let state = {
  id: 'paper_' + Date.now(),
  meta: {
    schoolName: "ST. MARY'S HIGHER SECONDARY SCHOOL",
    schoolSub: "Kozhikode, Kerala • Affiliated to Kerala State Board",
    examTitle: "FIRST TERMINAL EXAMINATION - 2026",
    examClass: "Class X",
    examSubject: "Basic Science (Physics)",
    examTime: "1½ Hours",
    examDate: "15 Dec 2026",
    instructions: "1. First 15 minutes is given as cool-off time.\n2. Answer all questions. Marks are indicated against each question."
  },
  items: [
    {
      id: 'sec_1',
      type: 'section',
      title: 'SECTION A - OBJECTIVE TYPE QUESTIONS',
      subtitle: 'Choose the correct answer from the brackets. Each carries 1 mark.'
    },
    {
      id: 'q_1',
      type: 'question',
      text: "Which organelle is known as the 'Powerhouse of the Cell'?\n(കോശത്തിന്റെ പവർഹൗസ് എന്നറിയപ്പെടുന്ന കോശാംഗം ഏതാണ്?)",
      marks: 1,
      hasOptions: true,
      options: ['Ribosome', 'Mitochondria', 'Golgi Apparatus', 'Lysosome'],
      image: '',
      imageSize: 'medium'
    },
    {
      id: 'q_2',
      type: 'question',
      text: 'The SI unit of Force is __________.',
      marks: 1,
      hasOptions: true,
      options: ['Joule', 'Pascal', 'Newton', 'Watt'],
      image: '',
      imageSize: 'medium'
    },
    {
      id: 'sec_2',
      type: 'section',
      title: 'SECTION B - SHORT ANSWER QUESTIONS',
      subtitle: 'Answer any 2 questions in two or three sentences. Each carries 2 marks.'
    },
    {
      id: 'q_3',
      type: 'question',
      text: 'Write two differences between speed and velocity.\n(വേഗതയും പ്രവേഗവും തമ്മിലുള്ള രണ്ട് വ്യത്യാസങ്ങൾ എഴുതുക.)',
      marks: 2,
      hasOptions: false,
      options: ['', '', '', ''],
      image: '',
      imageSize: 'medium'
    },
    {
      id: 'sec_3',
      type: 'section',
      title: 'SECTION C - ESSAY QUESTION',
      subtitle: 'Answer in detail. Carries 4 marks.'
    },
    {
      id: 'q_4',
      type: 'question',
      text: "Explain Newton's Second Law of Motion and derive F = ma. Calculate the force required to accelerate a 1000 kg car at 2 m/s².",
      marks: 4,
      hasOptions: false,
      options: ['', '', '', ''],
      image: '',
      imageSize: 'medium'
    }
  ]
};

function init() {
  const savedSkin = localStorage.getItem(SKIN_KEY) || 'indigo';
  setSkin(savedSkin, false);

  seedSampleHistory();
  setMobileMode('edit');

  setTimeout(() => dismissSplash(), 1650);
  checkAuthOnBoot();
  syncMetaInputs();
  renderAll();
}

function dismissSplash() {
  const splash = document.getElementById('splash-screen');
  if (splash) splash.classList.add('hidden');
}

function checkAuthOnBoot() {
  const user = JSON.parse(localStorage.getItem(USER_KEY) || 'null');
  if (!user) {
    document.getElementById('login-screen').classList.remove('hidden');
  } else {
    document.getElementById('login-screen').classList.add('hidden');
    applyUserToProfile(user);
  }
}

function openGooglePicker() {
  document.getElementById('google-modal').classList.remove('hidden');
}
function closeGooglePicker() {
  document.getElementById('google-modal').classList.add('hidden');
}

function selectGoogleAccount(name, email, school) {
  closeGooglePicker();
  const user = { name, email, defaultSchool: school, defaultSub: 'Kerala, India', provider: 'google' };
  localStorage.setItem(USER_KEY, JSON.stringify(user));
  applyUserToProfile(user);
  document.getElementById('login-screen').classList.add('hidden');
}

function handleEmailLogin(e) {
  e.preventDefault();
  const name = document.getElementById('login-name').value.trim();
  const email = document.getElementById('login-email').value.trim();
  const school = document.getElementById('login-school').value.trim();
  const user = { name, email, defaultSchool: school, defaultSub: '', provider: 'email' };
  localStorage.setItem(USER_KEY, JSON.stringify(user));
  applyUserToProfile(user);
  document.getElementById('login-screen').classList.add('hidden');
}

function demoLogin() {
  selectGoogleAccount('Anjali Menon', 'anjali.menon@school.edu.in', "ST. MARY'S HIGHER SECONDARY SCHOOL");
}

function skipLogin() {
  const guest = { name: 'Guest Teacher', email: 'Offline Local Mode', defaultSchool: '', defaultSub: '', provider: 'guest' };
  localStorage.setItem(USER_KEY, JSON.stringify(guest));
  applyUserToProfile(guest);
  document.getElementById('login-screen').classList.add('hidden');
}

function signOutUser() {
  localStorage.removeItem(USER_KEY);
  document.getElementById('login-screen').classList.remove('hidden');
}

function applyUserToProfile(user) {
  document.getElementById('profile-name').textContent = user.name || 'Teacher';
  document.getElementById('profile-email').textContent = user.email || '';
  const initials = (user.name || 'EC').split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase();
  document.getElementById('profile-avatar').textContent = initials;
  document.getElementById('profile-default-school').value = user.defaultSchool || '';
  document.getElementById('profile-default-sub').value = user.defaultSub || '';

  const badge = document.getElementById('sso-badge');
  if (user.provider === 'google') badge.classList.remove('hidden');
  else badge.classList.add('hidden');

  if (user.defaultSchool) {
    state.meta.schoolName = user.defaultSchool.toUpperCase();
    syncMetaInputs();
    renderPreview();
  }
}

function saveProfileDefaults() {
  const user = JSON.parse(localStorage.getItem(USER_KEY) || '{}');
  user.defaultSchool = document.getElementById('profile-default-school').value.trim();
  user.defaultSub = document.getElementById('profile-default-sub').value.trim();
  localStorage.setItem(USER_KEY, JSON.stringify(user));
  alert('Profile school defaults saved!');
}

function openSkinModal() {
  document.getElementById('skin-modal').classList.remove('hidden');
}
function closeSkinModal() {
  document.getElementById('skin-modal').classList.add('hidden');
}
function setSkin(skinName, closeModal = true) {
  document.documentElement.setAttribute('data-skin', skinName);
  localStorage.setItem(SKIN_KEY, skinName);
  if (closeModal) closeSkinModal();
}

function switchView(view) {
  document.querySelectorAll('.nav-pill').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.view === view);
  });
  document.getElementById('builder-view').classList.toggle('hidden', view !== 'builder');
  document.getElementById('history-view').classList.toggle('hidden', view !== 'history');
  document.getElementById('profile-view').classList.toggle('hidden', view !== 'profile');
  document.getElementById('mobile-bottom-tabs').style.display = view === 'builder' ? '' : 'none';

  if (view === 'history') renderHistory();
  if (view === 'profile') updateProfileStats();
}

function setMobileMode(mode) {
  const layout = document.getElementById('builder-view');
  layout.classList.remove('mode-edit', 'mode-preview');
  layout.classList.add('mode-' + mode);
  document.getElementById('tab-edit').classList.toggle('active', mode === 'edit');
  document.getElementById('tab-preview').classList.toggle('active', mode === 'preview');
  if (mode === 'preview') renderPreview();
}

function syncMetaInputs() {
  document.getElementById('school-name').value = state.meta.schoolName;
  document.getElementById('school-sub').value = state.meta.schoolSub;
  document.getElementById('exam-title').value = state.meta.examTitle;
  document.getElementById('exam-class').value = state.meta.examClass;
  document.getElementById('exam-subject').value = state.meta.examSubject;
  document.getElementById('exam-time').value = state.meta.examTime;
  document.getElementById('exam-date').value = state.meta.examDate;
  document.getElementById('exam-instructions').value = state.meta.instructions;
}

function updateMeta(key, val) {
  state.meta[key] = val;
  renderPreview();
}

function addQuestion() {
  state.items.push({
    id: 'q_' + Date.now(),
    type: 'question',
    text: '',
    marks: 2,
    hasOptions: false,
    options: ['', '', '', ''],
    image: '',
    imageSize: 'medium'
  });
  renderAll();
}

function addSection() {
  state.items.push({
    id: 'sec_' + Date.now(),
    type: 'section',
    title: 'SECTION D - NEW SECTION',
    subtitle: 'Answer the following questions.'
  });
  renderAll();
}

function removeItem(idx) {
  state.items.splice(idx, 1);
  renderAll();
}

function moveItem(idx, dir) {
  const target = idx + dir;
  if (target < 0 || target >= state.items.length) return;
  const temp = state.items[idx];
  state.items[idx] = state.items[target];
  state.items[target] = temp;
  renderAll();
}

function updateItem(idx, field, value) {
  state.items[idx][field] = value;
  renderPreview();
  updateTotalMarks();
}

function updateOption(idx, optIdx, value) {
  state.items[idx].options[optIdx] = value;
  renderPreview();
}

function handleImageUpload(idx, input) {
  const file = input.files && input.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = (e) => {
    state.items[idx].image = e.target.result;
    renderAll();
  };
  reader.readAsDataURL(file);
}

function getTotalMarks() {
  return state.items
    .filter(i => i.type === 'question')
    .reduce((sum, q) => sum + (Number(q.marks) || 0), 0);
}

function updateTotalMarks() {
  document.getElementById('total-marks-pill').textContent = `Total: ${getTotalMarks()} Marks`;
}

function renderAll() {
  updateTotalMarks();
  renderEditor();
  renderPreview();
}

function renderEditor() {
  const container = document.getElementById('items-editor-list');
  container.innerHTML = '';
  let qCounter = 0;

  state.items.forEach((item, idx) => {
    const card = document.createElement('div');
    card.className = 'item-card' + (item.type === 'section' ? ' section-card' : '');

    if (item.type === 'section') {
      card.innerHTML = `
        <div class="item-top">
          <span class="item-badge">📁 SECTION HEADER</span>
          <div class="item-controls">
            <button class="mini-btn" onclick="moveItem(${idx}, -1)">↑</button>
            <button class="mini-btn" onclick="moveItem(${idx}, 1)">↓</button>
            <button class="mini-btn" onclick="removeItem(${idx})">✕</button>
          </div>
        </div>
        <div class="field-group">
          <input type="text" value="${escapeAttr(item.title)}" placeholder="Section Title" oninput="updateItem(${idx}, 'title', this.value)" />
        </div>
        <div class="field-group">
          <input type="text" value="${escapeAttr(item.subtitle)}" placeholder="Section Instructions" oninput="updateItem(${idx}, 'subtitle', this.value)" />
        </div>
      `;
    } else {
      qCounter++;
      card.innerHTML = `
        <div class="item-top">
          <span class="item-badge">Question ${qCounter}</span>
          <div class="item-controls">
            <button class="mini-btn" onclick="moveItem(${idx}, -1)">↑</button>
            <button class="mini-btn" onclick="moveItem(${idx}, 1)">↓</button>
            <button class="mini-btn" onclick="removeItem(${idx})">✕</button>
          </div>
        </div>
        <textarea rows="2" placeholder="Type question in English or Malayalam..." oninput="updateItem(${idx}, 'text', this.value)">${escapeHtml(item.text)}</textarea>
        <div class="q-meta-row">
          <input type="number" min="0" step="0.5" value="${item.marks}" title="Marks" oninput="updateItem(${idx}, 'marks', Number(this.value))" />
          <div style="display:flex; gap:6px; align-items:center; flex-wrap:wrap;">
            <label class="mini-btn" style="cursor:pointer;">
              🖼️ Image <input type="file" accept="image/*" hidden onchange="handleImageUpload(${idx}, this)" />
            </label>
            ${item.image ? `
              <select style="width:auto; padding:3px 6px; font-size:0.75rem;" onchange="updateItem(${idx}, 'imageSize', this.value)">
                <option value="small" ${item.imageSize === 'small' ? 'selected' : ''}>Small</option>
                <option value="medium" ${item.imageSize === 'medium' ? 'selected' : ''}>Medium</option>
                <option value="large" ${item.imageSize === 'large' ? 'selected' : ''}>Large</option>
              </select>
              <button class="mini-btn" onclick="updateItem(${idx}, 'image', ''); renderAll();">Remove Img</button>
            ` : ''}
            <label style="font-size:0.78rem; display:flex; align-items:center; gap:4px; cursor:pointer;">
              <input type="checkbox" style="width:auto;" ${item.hasOptions ? 'checked' : ''} onchange="updateItem(${idx}, 'hasOptions', this.checked); renderAll();" /> MCQ
            </label>
          </div>
        </div>
        ${item.hasOptions ? `
          <div class="mcq-grid">
            ${['A', 'B', 'C', 'D'].map((lbl, oIdx) => `
              <input type="text" placeholder="Option ${lbl}" value="${escapeAttr(item.options[oIdx] || '')}" oninput="updateOption(${idx}, ${oIdx}, this.value)" />
            `).join('')}
          </div>
        ` : ''}
      `;
    }
    container.appendChild(card);
  });
}

/* True Multi-Page A4 Pagination Engine */
function renderPreview() {
  const pagesContainer = document.getElementById('a4-pages-container');
  const sandbox = document.getElementById('a4-measure-sandbox');
  pagesContainer.innerHTML = '';

  const totalMarks = getTotalMarks();
  const headerHtml = `
    <div class="paper-header">
      <div class="paper-school">${escapeHtml(state.meta.schoolName)}</div>
      ${state.meta.schoolSub ? `<div class="paper-sub">${escapeHtml(state.meta.schoolSub)}</div>` : ''}
      <div class="paper-exam">${escapeHtml(state.meta.examTitle)}</div>
      <div class="paper-meta-bar">
        <span>Class: ${escapeHtml(state.meta.examClass)}</span>
        <span>Subject: ${escapeHtml(state.meta.examSubject)}</span>
        <span>Time: ${escapeHtml(state.meta.examTime)}</span>
        <span>Max Marks: ${totalMarks}</span>
      </div>
    </div>
    ${state.meta.instructions ? `<div class="paper-instructions">${escapeHtml(state.meta.instructions)}</div>` : ''}
  `;

  // Build HTML blocks for each item
  let qNum = 0;
  const blocks = state.items.map(item => {
    if (item.type === 'section') {
      return {
        type: 'section',
        html: `
          <div class="paper-section">
            <div class="paper-section-title">${escapeHtml(item.title)}</div>
            ${item.subtitle ? `<div class="paper-section-sub">${escapeHtml(item.subtitle)}</div>` : ''}
          </div>
        `
      };
    } else {
      qNum++;
      const optsHtml = item.hasOptions ? `
        <div class="pq-options">
          ${['A', 'B', 'C', 'D'].map((lbl, i) => `<div><strong>(${lbl})</strong> ${escapeHtml(item.options[i] || '')}</div>`).join('')}
        </div>
      ` : '';
      const imgHtml = item.image ? `
        <div class="pq-image ${item.imageSize || 'medium'}">
          <img src="${item.image}" alt="Question diagram" />
        </div>
      ` : '';
      return {
        type: 'question',
        html: `
          <div class="paper-question">
            <div class="pq-row">
              <span class="pq-num">${qNum}.</span>
              <div class="pq-text">${escapeHtml(item.text || '(Question text)')}</div>
              <span class="pq-marks">(${item.marks})</span>
            </div>
            ${imgHtml}
            ${optsHtml}
          </div>
        `
      };
    }
  });

  blocks.push({
    type: 'end',
    html: `<div class="paper-end">*** END OF QUESTION PAPER ***</div>`
  });

  // Measure heights accurately in hidden A4 width sandbox
  sandbox.innerHTML = headerHtml;
  const headerHeight = sandbox.offsetHeight;

  const runningHeaderHtml = `
    <div class="running-header">
      <span>${escapeHtml(state.meta.schoolName)} — ${escapeHtml(state.meta.examSubject)}</span>
      <span>${escapeHtml(state.meta.examClass)} | ${escapeHtml(state.meta.examDate)}</span>
    </div>
  `;
  sandbox.innerHTML = runningHeaderHtml;
  const runningHeaderHeight = sandbox.offsetHeight;

  const measuredBlocks = blocks.map(b => {
    sandbox.innerHTML = b.html;
    return { ...b, height: sandbox.offsetHeight + 8 };
  });

  // 297mm ≈ 1122px at 96dpi; subtract top/bottom padding & footer (~135px)
  const PAGE_CONTENT_LIMIT = 965;
  const pages = [];
  let currentPage = { isFirst: true, blocks: [], usedHeight: headerHeight };

  for (let i = 0; i < measuredBlocks.length; i++) {
    const blk = measuredBlocks[i];
    const nextBlk = measuredBlocks[i + 1];
    // Prevent orphan section header at the very bottom of a page
    const neededHeight = blk.type === 'section' && nextBlk ? blk.height + nextBlk.height : blk.height;

    if (currentPage.usedHeight + neededHeight > PAGE_CONTENT_LIMIT && currentPage.blocks.length > 0) {
      pages.push(currentPage);
      currentPage = { isFirst: false, blocks: [], usedHeight: runningHeaderHeight };
    }
    currentPage.blocks.push(blk.html);
    currentPage.usedHeight += blk.height;
  }
  pages.push(currentPage);

  document.getElementById('page-count-badge').textContent = `${pages.length} A4 Page${pages.length > 1 ? 's' : ''}`;

  pages.forEach((pg, idx) => {
    const pageEl = document.createElement('div');
    pageEl.className = 'a4-page';
    pageEl.innerHTML = `
      <div class="a4-page-body">
        ${pg.isFirst ? headerHtml : runningHeaderHtml}
        ${pg.blocks.join('')}
      </div>
      <div class="a4-page-footer">
        <span>Page ${idx + 1} of ${pages.length}</span>
        <span class="watermark">Created by ExamCraft</span>
      </div>
    `;
    pagesContainer.appendChild(pageEl);
  });
}

function printQuestionPaper() {
  window.print();
}

/* History & Storage */
function getSavedPapers() {
  return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
}

function saveCurrentPaper() {
  const papers = getSavedPapers();
  const payload = {
    ...JSON.parse(JSON.stringify(state)),
    updatedAt: new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }),
    totalMarks: getTotalMarks()
  };
  const existingIdx = papers.findIndex(p => p.id === payload.id);
  if (existingIdx >= 0) papers[existingIdx] = payload;
  else papers.unshift(payload);

  localStorage.setItem(STORAGE_KEY, JSON.stringify(papers));
  alert('Question paper saved to History!');
}

function createNewPaper() {
  const user = JSON.parse(localStorage.getItem(USER_KEY) || '{}');
  state = {
    id: 'paper_' + Date.now(),
    meta: {
      schoolName: (user.defaultSchool || "ST. MARY'S HIGHER SECONDARY SCHOOL").toUpperCase(),
      schoolSub: user.defaultSub || "Kerala, India",
      examTitle: "UNIT TEST - 2026",
      examClass: "Class IX",
      examSubject: "Subject Name",
      examTime: "1 Hour",
      examDate: new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }),
      instructions: "1. Answer all questions.\n2. Marks are indicated on the right."
    },
    items: [
      { id: 'q_' + Date.now(), type: 'question', text: '', marks: 2, hasOptions: false, options: ['', '', '', ''], image: '', imageSize: 'medium' }
    ]
  };
  syncMetaInputs();
  renderAll();
}

function seedSampleHistory() {
  if (getSavedPapers().length > 0) return;
  const samples = [
    {
      ...JSON.parse(JSON.stringify(state)),
      id: 'sample_1',
      updatedAt: '14 Dec 2026',
      totalMarks: 10
    },
    {
      id: 'sample_2',
      updatedAt: '10 Dec 2026',
      totalMarks: 25,
      meta: {
        schoolName: "GOVERNMENT MODEL HSS, KOZHIKODE",
        schoolSub: "Department of General Education, Kerala",
        examTitle: "MID-TERM EVALUATION - 2026",
        examClass: "Class VIII",
        examSubject: "Mathematics",
        examTime: "1½ Hours",
        examDate: "10 Dec 2026",
        instructions: "1. Read all questions carefully before answering."
      },
      items: [
        { id: 'm1', type: 'question', text: 'Find the value of x if 3x + 7 = 22.', marks: 2, hasOptions: false, options: [], image: '', imageSize: 'medium' },
        { id: 'm2', type: 'question', text: 'The sum of interior angles of a quadrilateral is _______.', marks: 1, hasOptions: true, options: ['180°', '270°', '360°', '540°'], image: '', imageSize: 'medium' }
      ]
    }
  ];
  localStorage.setItem(STORAGE_KEY, JSON.stringify(samples));
}

function renderHistory() {
  const query = (document.getElementById('history-search').value || '').toLowerCase();
  const grid = document.getElementById('history-grid');
  const papers = getSavedPapers().filter(p =>
    (p.meta.examSubject + ' ' + p.meta.examTitle + ' ' + p.meta.schoolName + ' ' + p.meta.examClass).toLowerCase().includes(query)
  );

  grid.innerHTML = papers.map(p => `
    <div class="history-card">
      <div>
        <span class="marks-pill">${escapeHtml(p.meta.examClass)} • ${p.totalMarks || 0} Marks</span>
        <h3 style="margin-top:8px;">${escapeHtml(p.meta.examSubject)}</h3>
        <p style="font-size:0.85rem; color:var(--muted);">${escapeHtml(p.meta.examTitle)}</p>
        <p style="font-size:0.78rem; color:var(--muted); margin-top:4px;">${escapeHtml(p.meta.schoolName)} • ${p.updatedAt || ''}</p>
      </div>
      <div class="history-actions">
        <button class="primary-btn" onclick="loadPaper('${p.id}')">Open & Edit</button>
        <button class="secondary-btn" onclick="duplicatePaper('${p.id}')">Duplicate</button>
        <button class="danger-btn" onclick="deletePaper('${p.id}')">Delete</button>
      </div>
    </div>
  `).join('') || '<p>No saved question papers found.</p>';
}

function loadPaper(id) {
  const found = getSavedPapers().find(p => p.id === id);
  if (!found) return;
  state = JSON.parse(JSON.stringify(found));
  syncMetaInputs();
  renderAll();
  switchView('builder');
}

function duplicatePaper(id) {
  const papers = getSavedPapers();
  const found = papers.find(p => p.id === id);
  if (!found) return;
  const copy = JSON.parse(JSON.stringify(found));
  copy.id = 'paper_' + Date.now();
  copy.meta.examTitle += ' (Copy)';
  papers.unshift(copy);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(papers));
  renderHistory();
}

function deletePaper(id) {
  const filtered = getSavedPapers().filter(p => p.id !== id);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(filtered));
  renderHistory();
}

function updateProfileStats() {
  const papers = getSavedPapers();
  let qCount = 0;
  let mCount = 0;
  papers.forEach(p => {
    (p.items || []).forEach(i => {
      if (i.type === 'question') {
        qCount++;
        mCount += Number(i.marks) || 0;
      }
    });
  });
  document.getElementById('stat-papers').textContent = papers.length;
  document.getElementById('stat-questions').textContent = qCount;
  document.getElementById('stat-marks').textContent = mCount;
}

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function escapeAttr(str) {
  return escapeHtml(str).replace(/"/g, '&quot;');
}

window.addEventListener('DOMContentLoaded', init);
