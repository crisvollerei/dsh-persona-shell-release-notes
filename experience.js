'use strict';
(() => {
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const html = (text) => String(text).replace(/[&<>"']/g, (char) => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'}[char]));
  const icon = (name) => `<i data-lucide="${name}" aria-hidden="true"></i>`;
  const refreshIcons = () => window.lucide?.createIcons({attrs: {'aria-hidden': 'true', 'stroke-width': 1.6}});
  const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  let motionPaused = motionQuery.matches;
  const canAnimate = () => Boolean(window.gsap) && !motionPaused;
  let toastTimer;
  function toast(message) {
    clearTimeout(toastTimer);
    $('#toast').textContent = message;
    $('#toast').classList.add('is-visible');
    toastTimer = setTimeout(() => $('#toast').classList.remove('is-visible'), 3400);
  }

  // The small illustrations use local SVG and the repository's original avatars.
  const landscape = `<svg viewBox="0 0 180 120" aria-hidden="true"><rect width="180" height="120" fill="#e9dcff"/><circle cx="135" cy="30" r="16" fill="#ffcd86"/><path d="m0 100 58-58 45 43 22-19 55 54H0Z" fill="#a18bcc"/><path d="m0 120 77-52 53 52Z" fill="#7653aa"/></svg>`;
  const portraits = ['dafeiyu', 'claude', 'gemini'].map(name => `<img class="${name === 'gemini' ? 'gemini-avatar' : ''}" src="assets/avatars/${name}.webp" alt="">`).join('');
  const chapters = {
    '0.5.0': {label: '一起聊聊', title: '从一份汇报，<br>到一个热闹的房间。', summary: '独立聊天室登场。房间固定工作参考，支持换人、按序主讲；工作会话还可以单独选人格，安排下一份汇报接力。', visual: `<div class="visual-chat-row"><img src="assets/avatars/dafeiyu.webp" alt=""><p>这回，我们可以一起聊啦。</p></div><div class="visual-chat-row"><img src="assets/avatars/claude.webp" alt=""><p>原始报告也会好好保留。</p></div>`, foot: '房间来源固定 / 原文保留', stamp: '独立聊天，不写回工作流'},
    '0.5.1': {label: '慢慢读懂', title: '报告很长，<br>读起来可以更从容。', summary: '独立报告阅读页、重点展开、逐段顺畅阅读。多人格也有了统一调度，引用回复和工作参考的归属更清楚。', visual: '<div class="visual-book"><b>一份报告，两种阅读节奏。</b><i></i><i></i><i></i><em>原文导览 → 重点展开 → 顺畅阅读</em></div>', foot: '阅读位置恢复 / 就地核对', stamp: '完整原文，随时看'},
    '0.5.2': {label: '更懂个性', title: '聊天的你，<br>与汇报的你，各有个性。', summary: '人格生成支持多轮示例与独立聊天语气，预览里可调整聊天性别。报告校验加强，技术字面与步骤顺序都有核对入口。', visual: `<div class="visual-personas">${portraits}</div><div class="visual-form-line">聊天语气 <span></span> ${icon('check')}</div><div class="visual-form-line">汇报材料 <span></span> ${icon('check')}</div>`, foot: '独立表达材料 / 生成预览', stamp: '先核对，再保存'},
    '0.5.3': {label: '看见更多', title: '不只读文字，<br>也接住你的画面。', summary: '选图、粘贴、拖进来。聊天室开始接住图片，也能按需调查资料、深入推演；每一项辅助都可以停止。', visual: `<div class="visual-image-row"><div class="visual-image-tile">${landscape}</div><div class="visual-placeholder">+</div><div class="visual-placeholder">+</div></div>`, foot: '每条最多 3 张 / 总计 8 MiB', stamp: '图片有范围，辅助可停止'},
    '0.5.4': {label: '有据可查', title: '接话有序，<br>引用有据。', summary: '上一轮还没说完，新消息先排队。勾选「整理工作参考」后，下一条消息用到的引句会标明来源与轮次，可以按段回看原文。', visual: `<div class="visual-book"><b>整理工作参考</b><i></i><i></i><em>原文段落 → 引句 → 来源与轮次</em></div>`, foot: '只对下一条生效 / 引句可核对', stamp: '回到原文，看看依据'},
    '0.5.5': {label: '记住原话', title: '再聊到团子时，<br>鲸鲸记得它是谁。', summary: '你可以把「我家猫叫团子」这句原话记给鲸鲸。下回聊到团子，鲸鲸可以想起它；展开回复下的记忆，还能找到当时那句话。', visual: `<div class="visual-form-line">${icon('bookmark')} 只记给鲸鲸</div><div class="visual-book"><b>「我家猫叫团子。」</b></div><div class="visual-chat-row"><img src="assets/avatars/dafeiyu.webp" alt=""><p>团子今天又把什么推下桌啦？</p></div>`, foot: '示例对话 / 参考了 1 条记忆', stamp: '查看依据原话'},
    '0.5.6': {
      label: '换房也记得',
      title: '换了个房间，<br>「照旧」还是那杯冰茶。',
      summary: '把「我平常喝冰茶」记给鲸鲸，换个私聊还可以沿用。后来改喝常温茶，进「她记得的事」看一眼原话、确认更正，下次点单就按新的习惯来。',
      visual: `<div class="visual-form-line">${icon('bookmark')} 鲸鲸的私聊记忆</div><div class="visual-book"><b>「我平常喝冰茶。」</b></div><div class="visual-chat-row"><img src="assets/avatars/dafeiyu.webp" alt=""><p>喝的照旧？那就帮你点杯冰茶。</p></div>`,
      foot: '示例对话 / 新开的私聊',
      stamp: '她记得的事'
    },
    '0.5.7': {
      label: '通俗解释',
      title: '测试都过了，<br>旧存档就能用吗？',
      summary: '在「阅读报告」里点这段旁边的问号，问问旧存档。通俗解释会把测过的部分和还没试的部分分开讲。点开「原文依据」，就能核对这句话。',
      visual: `<div class="visual-form-line">${icon('book-open')} 报告原文</div><div class="visual-book"><b>12 项单元测试通过，尚未验证旧存档兼容性。</b></div><div class="visual-chat-row"><p>代码里的小测试都过了。旧存档能不能读，还没试过。</p></div>`,
      foot: '示例 / 本段解释',
      stamp: '查看原文依据'
    },
    '0.5.8': {
      label: '思考翻译',
      title: '思考看译文，<br>汇报听鲸鲸。',
      summary: '在 DSH 0.3 打开「思考过程机器翻译」，展开思考行就能读译文。最终汇报交给你选的人格。想知道旧存档到底试没试过，还能接着问。',
      visual: `<div class="visual-form-line">${icon('languages')} 思考译文 · 查看原文</div><div class="visual-book"><b>还需要检查旧存档的兼容性。</b></div><div class="visual-chat-row"><img src="assets/avatars/dafeiyu.webp" alt=""><p>鲸鲸打包好啦，旧存档还没试过哦。</p></div>`,
      foot: '示例 / 思考行与最终汇报',
      stamp: '阅读报告'
    }
  };
  const latestRelease = releases.at(-1);
  let selectedRelease = latestRelease.version;
  const chapterHash = version => `#release-${version.replaceAll('.', '-')}`;
  const recordHash = version => `#release-${version.replaceAll('.', '')}`;
  const linkedChapter = () => releases.find(release => chapterHash(release.version) === location.hash);
  const linkedRecord = () => releases.find(release => recordHash(release.version) === location.hash);
  function selectChapter(version, animate = true) {
    const chapter = chapters[version];
    if (!chapter) return;
    selectedRelease = version;
    $$('.milestone').forEach(button => {
      const active = button.dataset.release === version;
      button.classList.toggle('is-selected', active);
      button.setAttribute('aria-selected', String(active));
      button.tabIndex = active ? 0 : -1;
    });
    $('#journeyPanel').setAttribute('aria-labelledby', `tab-${version.replaceAll('.', '')}`);
    $('#journeyPill').textContent = `${version} / ${chapter.label}`;
    $('#journeyTitle').innerHTML = chapter.title;
    $('#journeySummary').textContent = chapter.summary;
    $('#journeyDetail').href = recordHash(version);
    $('#journeyVisual').innerHTML = `<span class="visual-ring"></span><span class="visual-star">✳</span><div class="visual-window"><div class="visual-window-bar"><b></b><b></b><b></b><span>PERSONA SHELL / ${version}</span></div>${chapter.visual}<div class="visual-caption"><span>${chapter.foot}</span><span>✓</span></div></div><span class="visual-stamp">${chapter.stamp}</span>`;
    refreshIcons();
    window.dispatchEvent(new CustomEvent('persona:chapter-change', {detail: {version, interactive: animate}}));
    if (animate && canAnimate()) {
      gsap.fromTo('.journey-panel-copy', {opacity: .3, y: 12}, {opacity: 1, y: 0, duration: .5, ease: 'power2.out', overwrite: true});
      gsap.fromTo('.visual-window', {opacity: 0, y: 16, rotation: -9}, {opacity: 1, y: 0, rotation: -5, duration: .65, ease: 'back.out(1.4)', overwrite: true});
      gsap.fromTo('.visual-stamp', {scale: .7, opacity: 0}, {scale: 1, opacity: 1, duration: .4, delay: .1, ease: 'back.out(2)', overwrite: true});
    }
  }
  function browseChapter(version) {
    selectChapter(version);
    if (location.hash !== chapterHash(version)) history.replaceState(history.state, '', chapterHash(version));
  }
  $$('.milestone').forEach(button => {
    button.addEventListener('click', () => browseChapter(button.dataset.release));
    button.addEventListener('keydown', event => {
      const buttons = $$('.milestone');
      let next = buttons.indexOf(button);
      if (event.key === 'ArrowRight') next = (next + 1) % buttons.length;
      else if (event.key === 'ArrowLeft') next = (next - 1 + buttons.length) % buttons.length;
      else if (event.key === 'Home') next = 0;
      else if (event.key === 'End') next = buttons.length - 1;
      else return;
      event.preventDefault();
      browseChapter(buttons[next].dataset.release);
      buttons[next].focus();
    });
  });
  $$('[data-open-chapter]').forEach(link => link.addEventListener('click', event => {
    if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    const version = link.dataset.openChapter;
    const tab = document.getElementById(`tab-${version.replaceAll('.', '')}`);
    if (!tab || !chapters[version]) return;
    selectChapter(version);
    if (link.hash === location.hash && link.hash === chapterHash(version)) $('#journey').scrollIntoView();
    // Let the link perform its native hash navigation before moving focus to the tab.
    requestAnimationFrame(() => tab.focus({preventScroll: true}));
  }));
  function revealRecord(version) {
    const card = $(recordHash(version));
    // A shared record link can point outside the current search or category.
    if (activeFilter !== 'all' || searchTerm) {
      activeFilter = 'all';
      searchTerm = '';
      $('#searchInput').value = '';
    } else if (card?.classList.contains('is-open')) {
      return card;
    }
    openedVersions.add(version);
    renderReleases();
    return $(recordHash(version));
  }
  $('#journeyDetail').addEventListener('click', event => {
    if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    revealRecord(selectedRelease);
  });

  const personas = {
    dafeiyu: {name: '鲸鲸', text: '旧存档呀？报告只说小测试过了，还没拿旧存档进游戏试呢。咱们先把这两件事分开看。'},
    dafeilong: {name: '大肥龙', text: '先看清测了什么。程序里的小测试都过了，旧存档还没试，这事先别下结论。'},
    claude: {name: 'Claude小姐', text: '报告确认的是 12 项单元测试通过。旧存档能否正常读取，还缺一次实际验证。'},
    gemini: {name: '猫猫 / Gemini', text: '小测试拿了满分，旧存档那张卷子还没发呢。能不能读出来，现在还不知道，喵。'},
    jingjing: {name: '小肥鱼', text: '我帮你翻到后半句啦，旧存档还没试过。前面通过的 12 项是程序里的小测试。'}
  };
  function selectPersona(name, interactive = true) {
    const persona = personas[name];
    if (!persona) return;
    $$('.persona-picker').forEach(item => {const active = item.dataset.persona === name;item.classList.toggle('is-active', active);item.setAttribute('aria-pressed', String(active));});
    $('#demoName').textContent = persona.name;
    $('#demoText').textContent = persona.text;
    $('#demoAvatar').src = `assets/avatars/${name}.webp`;
    $('#demoAvatar').classList.toggle('gemini-avatar', name === 'gemini');
    window.dispatchEvent(new CustomEvent('persona:theme-change', {detail:{name, interactive}}));
    if (interactive && canAnimate()) gsap.fromTo('.demo-reply', {opacity: .2, y: 10}, {opacity: 1, y: 0, duration: .45, ease: 'power2.out', overwrite: true});
  }
  $$('.persona-picker').forEach(button => button.addEventListener('click', () => selectPersona(button.dataset.persona)));
  $$('[data-select-persona]').forEach(button => button.addEventListener('click', () => {
    const picker = $(`.persona-picker[data-persona="${button.dataset.selectPersona}"]`);
    if (!picker) return;
    selectPersona(button.dataset.selectPersona);
    $('#personaDemo').scrollIntoView({behavior: motionPaused ? 'instant' : 'smooth', block: 'center'});
    picker.focus({preventScroll: true});
  }));
  $('#compareToggle').addEventListener('click', () => {
    const button = $('#compareToggle');
    const open = button.getAttribute('aria-expanded') !== 'true';
    button.setAttribute('aria-expanded', String(open));
    $('#compareOriginal').hidden = !open;
    $('span', button).textContent = open ? '收起原文' : '展开原文';
    if (open && canAnimate()) gsap.fromTo('#compareOriginal', {opacity: 0, y: -4}, {opacity: 1, y: 0, duration: .3});
  });

  let activeFilter = 'all';
  let searchTerm = '';
  const openedVersions = new Set([linkedRecord()?.version ?? latestRelease.version]);
  function renderReleases() {
    const filtered = releases.filter(release => (activeFilter === 'all' || release.categories.includes(activeFilter)) && (!searchTerm || [release.version, release.title, release.summary, ...release.tags, ...release.groups.flatMap(group => [group.title, ...group.items])].join(' ').toLowerCase().includes(searchTerm)));
    $('#versionList').innerHTML = filtered.slice().reverse().map(release => {
      const id = release.version.replaceAll('.', '');
      const open = openedVersions.has(release.version) || Boolean(searchTerm);
      const evidenceHref = release.evidenceHref ?? `https://github.com/crisvollerei/dsh-persona-shell/blob/v${release.version}/CHANGELOG.md`;
      const date = release.dateLabel ? `${release.dateLabel} ${release.date}` : release.date;
      return `<article id="release-${id}" class="version-card ${open ? 'is-open' : ''}" data-version="${release.version}"><button class="version-summary" type="button" aria-expanded="${open}" aria-controls="body-${id}"><span class="version-meta"><span class="version-number">${release.version}</span><span class="version-date">${html(date)}</span></span><span class="version-heading"><h3>${html(release.title)}</h3><p>${html(release.summary)}</p></span><span class="version-toggle-icon">${icon('plus')}</span></button><div class="version-body" id="body-${id}" ${open ? '' : 'hidden'}><div class="version-columns">${release.groups.map(group => `<section class="change-group"><h4>${html(group.title)}</h4><ul>${group.items.map(item => `<li>${html(item)}</li>`).join('')}</ul></section>`).join('')}</div><div class="version-tags">${release.tags.map(tag => `<span class="version-tag">${html(tag)}</span>`).join('')}</div><a class="version-evidence" href="${html(evidenceHref)}" target="_blank" rel="noreferrer">${html(release.evidenceLabel ?? '查看此版本原始更新记录')} ${icon('arrow-up-right')}</a></div></article>`;
    }).join('');
    $('#emptyState').hidden = filtered.length > 0;
    $('#clearSearch').hidden = !searchTerm;
    $('#resultCount').textContent = activeFilter !== 'all' || searchTerm ? `找到 ${filtered.length} 个版本的相关更新` : '从最近的一页开始 · 点击展开完整内容';
    $$('[data-filter]').forEach(button => {
      const active = button.dataset.filter === activeFilter;
      button.classList.toggle('is-active', active);
      button.setAttribute('aria-pressed', String(active));
      $('span', button).textContent = button.dataset.filter === 'all' ? releases.length : releases.filter(release => release.categories.includes(button.dataset.filter)).length;
    });
    refreshIcons();
  }
  $('#versionList').addEventListener('click', event => {
    const button = event.target.closest('.version-summary');
    if (!button) return;
    const card = button.closest('.version-card');
    const body = $('.version-body', card);
    const open = button.getAttribute('aria-expanded') !== 'true';
    button.setAttribute('aria-expanded', String(open));
    card.classList.toggle('is-open', open);
    if (open) openedVersions.add(card.dataset.version); else openedVersions.delete(card.dataset.version);
    if (canAnimate()) {
      gsap.killTweensOf(body);
      if (open) {
        body.hidden = false;
        gsap.fromTo(body, {height: 0, opacity: 0}, {height: 'auto', opacity: 1, duration: .4, ease: 'power2.out', clearProps: 'height,opacity'});
      } else gsap.to(body, {height: 0, opacity: 0, duration: .28, ease: 'power2.inOut', onComplete: () => {body.hidden = true;gsap.set(body, {clearProps: 'height,opacity'});}});
    } else {body.hidden = !open; body.style.removeProperty('height');body.style.removeProperty('opacity');}
  });
  $$('[data-filter]').forEach(button => button.addEventListener('click', () => {activeFilter = button.dataset.filter;renderReleases();}));
  $('#searchInput').addEventListener('input', event => {searchTerm = event.target.value.trim().toLowerCase();renderReleases();});
  $('#clearSearch').addEventListener('click', () => {searchTerm = '';$('#searchInput').value = '';renderReleases();$('#searchInput').focus();});
  $('#resetFilters').addEventListener('click', () => {activeFilter = 'all';searchTerm = '';$('#searchInput').value = '';renderReleases();});
  $('#copySummary').addEventListener('click', async () => {
    const text = ['dsh-persona-shell 0.5.x 更新摘要', ...releases.map(release => `${release.version} · ${release.title}（${release.tags.join('、')}）`), '人格版留在插件里，工作会话保留原文。'].join('\n');
    try {
      if (navigator.clipboard?.writeText) await navigator.clipboard.writeText(text);
      else {
        const field = document.createElement('textarea');
        field.value = text;field.style.cssText = 'position:fixed;left:-9999px;top:0';document.body.append(field);field.select();
        const copied = document.execCommand('copy');field.remove();
        if (!copied) throw new Error('Clipboard unavailable');
      }
      toast(`已复制 ${releases.length} 个版本的更新摘要。`);
    } catch {toast('浏览器暂不允许复制，可直接选择页面文字。');}
  });

  const floatTweens = [];
  let revealObserver;
  function setupMotion() {
    if (!window.gsap) return;
    if (canAnimate()) {
      gsap.fromTo('.hero-enter', {y: 20, opacity: 0}, {y: 0, opacity: 1, duration: .9, stagger: .1, ease: 'power3.out', clearProps: 'transform,opacity'});
      gsap.fromTo('.hero-stage', {opacity: 0, y: 25}, {opacity: 1, y: 0, duration: 1.1, delay: .15, ease: 'power2.out', clearProps: 'transform,opacity'});
    }
    $$('.float-item').forEach((element, index) => {
      floatTweens.push(gsap.to(element, {y: index % 2 ? -3 : 3, duration: 5 + index * .55, repeat: -1, yoyo: true, ease: 'sine.inOut', paused: motionPaused}));
    });
    revealObserver = new IntersectionObserver(entries => entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      revealObserver.unobserve(entry.target);
      if (canAnimate()) gsap.fromTo(entry.target, {y: 26, opacity: .2}, {y: 0, opacity: 1, duration: .8, ease: 'power2.out', clearProps: 'transform,opacity'});
    }), {threshold: .13});
    $$('.reveal').forEach(element => revealObserver.observe(element));
    document.addEventListener('visibilitychange', () => floatTweens.forEach(tween => document.hidden || motionPaused ? tween.pause() : tween.resume()));
    const stage = $('#heroStage');
    stage.addEventListener('pointermove', event => {
      if (!canAnimate() || event.pointerType !== 'mouse') return;
      const rect = stage.getBoundingClientRect();
      gsap.to(stage, {rotationY: (event.clientX - rect.left - rect.width / 2) / 60, rotationX: -(event.clientY - rect.top - rect.height / 2) / 75, duration: .8, ease: 'power2.out', overwrite: 'auto'});
    });
    stage.addEventListener('pointerleave', () => {if (canAnimate()) gsap.to(stage, {rotationX: 0, rotationY: 0, duration: 1, ease: 'power2.out'});});
    $$('.magnetic').forEach(button => {
      button.addEventListener('pointermove', event => {
        if (!canAnimate() || event.pointerType !== 'mouse') return;
        const rect = button.getBoundingClientRect();
        gsap.to(button, {x: (event.clientX - rect.left - rect.width / 2) * .12, y: (event.clientY - rect.top - rect.height / 2) * .18, duration: .4, overwrite: true});
      });
      button.addEventListener('pointerleave', () => {if (window.gsap) gsap.to(button, {x: 0, y: 0, duration: .5, ease: 'elastic.out(1,.5)', overwrite: true});});
    });
  }
  function setMotionState(paused) {
    motionPaused = paused;
    document.body.classList.toggle('motion-paused', paused);
    const button = $('#motionToggle');
    button.setAttribute('aria-pressed', String(paused));
    button.setAttribute('aria-label', paused ? '开启页面动效' : '暂停页面动效');
    button.innerHTML = icon(paused ? 'play' : 'pause');
    floatTweens.forEach(tween => paused ? tween.pause() : tween.resume());
    refreshIcons();
  }
  $('#motionToggle').addEventListener('click', () => setMotionState(!motionPaused));
  motionQuery.addEventListener('change', event => setMotionState(event.matches));
  let progressPending = false;
  function updateProgress() {
    const distance = document.documentElement.scrollHeight - window.innerHeight;
    $('#readingProgress').style.transform = `scaleX(${distance > 0 ? Math.max(0, Math.min(1, window.scrollY / distance)) : 0})`;
    progressPending = false;
  }
  window.addEventListener('scroll', () => {if (!progressPending) {progressPending = true;requestAnimationFrame(updateProgress);}}, {passive: true});
  window.addEventListener('resize', updateProgress, {passive: true});

  function followChapterLink() {
    const record = linkedRecord();
    const release = record ?? linkedChapter();
    if (!release) return;
    if (selectedRelease !== release.version) selectChapter(release.version, false);
    const destination = record ? revealRecord(release.version) : $('#journey');
    destination.scrollIntoView({behavior: 'instant'});
  }
  window.addEventListener('hashchange', followChapterLink);
  window.PersonaShell = {selectPersona, selectChapter:browseChapter, notify:toast, isMotionPaused:()=>motionPaused};
  renderReleases();
  const initialRelease = linkedRecord() ?? linkedChapter();
  selectChapter(initialRelease?.version ?? latestRelease.version, false);
  selectPersona('dafeiyu', false);
  setMotionState(motionPaused);
  setupMotion();
  updateProgress();
  if (initialRelease) requestAnimationFrame(followChapterLink);
})();
