'use strict';
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const shell = window.PersonaShell;
  if (!shell) return;
  const icon = name => `<i data-lucide="${name}" aria-hidden="true"></i>`;
  const icons = () => window.lucide?.createIcons({attrs:{'aria-hidden':'true','stroke-width':1.6}});
  const themes = {
    dafeiyu:{name:'鲸鲸', caption:'鲸鲸 / 大肥鱼', color:'WISTERIA / 藤紫', quote:'换个喜欢的口吻，慢慢看。这份更新手账，鲸鲸陪你翻。', compare:'默认配置在 cordis.patch.yml 里哦。改写要是超时了，鲸鲸就把原文给你看。'},
    dafeilong:{name:'大肥龙', caption:'大肥龙 / 白龙娘', color:'SAGE / 鼠尾草绿', quote:'想看什么就点，窗口也能拖。重要的事安排清楚，再慢慢聊。', compare:'默认配置就在 cordis.patch.yml。改写超时也不用急，界面会切回原文。'},
    claude:{name:'Claude小姐', caption:'Claude小姐 / 小克', color:'APRICOT / 杏茶', quote:'选中一个版本，核对每项变化。阅读和操作，都可以按你的节奏。', compare:'默认配置保存在 cordis.patch.yml。若改写请求超时，界面将显示原文。'},
    gemini:{name:'猫猫', caption:'Gemini / 猫猫', color:'IRIS / 鸢尾紫', quote:'这次别光看，点点头像、拖拖窗口，再丢张图片进来试试，喵！', compare:'配置藏在 cordis.patch.yml 里，喵！改写要是等到超时，界面就把原文拿回来。'},
    jingjing:{name:'小肥鱼', caption:'小肥鱼 / 实验性', color:'SKY / 雾蓝', quote:'我把这几版的新东西都摆好啦。先试哪一个，由你决定。', compare:'姐姐把默认配置放在 cordis.patch.yml 里啦。改写请求超时后，界面会显示原文。'}
  };
  const visited = new Set();
  const actions = ['theme','chapter','compare','image','support','window'];
  function mark(action) {
    if (!actions.includes(action) || visited.has(action)) return;
    visited.add(action);
    $('#experienceCount').textContent = `已体验 ${visited.size} / ${actions.length}`;
    $('#experienceMeter').style.setProperty('--completion', `${visited.size / actions.length * 100}%`);
    if (visited.size === actions.length) shell.notify('六项体验都试过啦。喜欢哪种声音，就把它留在这里。');
  }
  window.addEventListener('persona:lab-action', event => mark(event.detail?.action));
  let currentPersona = 'dafeiyu';
  const versions = releases.map(release => release.version);
  let currentVersion = $('.milestone[aria-selected="true"]').dataset.release;
  const capabilities = {
    '0.5.0':[['messages-square','独立聊天室'],['repeat-2','会话接力'],['users-round','五位人格']],
    '0.5.1':[['book-open','顺畅阅读'],['quote','引用回复'],['list-ordered','统一调度']],
    '0.5.2':[['wand-sparkles','人格生成'],['scan-text','原文校验'],['speech','独立聊天语气']],
    '0.5.3':[['images','图片输入'],['scan-search','调查与推演'],['panels-top-left','浮动窗口']],
    '0.5.4':[['list-ordered','消息排队'],['quote','整理工作参考'],['scan-text','报告校验']],
    '0.5.5':[['bookmark','记住这句'],['messages-square','提到的人也能接话'],['repeat-2','带交接卡的接力']],
    '0.5.6':[['notebook-pen','跨房间记忆'],['messages-square','接话与收口'],['book-open','顺畅阅读重试']],
    '0.5.7':[['book-open','通俗解释'],['scan-text','高精度转述'],['quote','自定义试说']],
    '0.5.8':[['languages','官方思考翻译'],['book-open','接着问'],['messages-square','房间讨论']]
  };
  function applyTheme(name, interactive = false) {
    const theme = themes[name];
    if (!theme) return;
    currentPersona = name;
    document.body.dataset.persona = name;
    $$('[data-theme-persona]').forEach(button => {const active = button.dataset.themePersona === name;button.classList.toggle('is-selected',active);button.setAttribute('aria-pressed',String(active));});
    $$('[data-select-persona]').forEach(button => {const active = button.dataset.selectPersona === name;button.classList.toggle('is-selected',active);button.setAttribute('aria-pressed',String(active));});
    $('#themePersonaName').textContent = theme.name;
    $('#themePersonaQuote').textContent = theme.quote;
    $('#themeColorName').textContent = theme.color;
    const portrait = $('.portrait-front>img');
    portrait.src = `assets/avatars/${name}.webp`;
    portrait.alt = theme.caption;
    portrait.classList.toggle('gemini-avatar', name === 'gemini');
    $('.portrait-caption>span').textContent = theme.caption;
    $('.chat-mini-row>img').src = portrait.src;
    $('.chat-mini-row>p').textContent = theme.quote;
    $('#comparePersonaName').textContent = `${theme.name}版`;
    $('#comparePersonaText').textContent = theme.compare;
    for (const id of ['dockAvatar','deskAvatar']) {$( `#${id}`).src = portrait.src;$( `#${id}`).classList.toggle('gemini-avatar',name === 'gemini');}
    $('#dockPersonaName').textContent = `${theme.name}陪你逛`;
    $('#deskPersonaName').textContent = theme.name;
    $('#deskWindowTitle').textContent = `${theme.name}的互动浮窗`;
    $('#deskReply').textContent = theme.quote;
    $$('.desk-topics>button').forEach(button => {button.classList.remove('is-active');button.setAttribute('aria-pressed','false');});
    if (interactive) {
      mark('theme');
      if (window.gsap && !shell.isMotionPaused()) gsap.fromTo('.portrait-front', {scale:.95}, {scale:1,duration:.45,ease:'back.out(1.4)',overwrite:'auto'});
    }
  }
  window.addEventListener('persona:theme-change', event => applyTheme(event.detail.name,event.detail.interactive));
  $$('[data-theme-persona]').forEach(button => button.addEventListener('click',()=>shell.selectPersona(button.dataset.themePersona)));
  $('#themeReset').addEventListener('click',()=>shell.selectPersona('dafeiyu'));
  $('#dockThemeJump').addEventListener('click',()=>{ $('.theme-console').scrollIntoView({behavior:shell.isMotionPaused()?'instant':'smooth',block:'center'});$('[data-theme-persona="'+currentPersona+'"]').focus({preventScroll:true});});
  function updateChapter(version, interactive = false) {
    currentVersion = version;
    const index = versions.indexOf(version);
    $('#chapterIndex').textContent = `CHAPTER ${String(index+1).padStart(2,'0')} / ${String(versions.length).padStart(2,'0')}`;
    $('#chapterPrev').disabled = index === 0;
    $('#chapterNext').disabled = index === versions.length-1;
    $('#chapterCapabilities').innerHTML = capabilities[version].map(([symbol,label])=>`<span>${icon(symbol)}${label}</span>`).join('');
    icons();
    if (interactive) mark('chapter');
  }
  window.addEventListener('persona:chapter-change', event => updateChapter(event.detail.version,event.detail.interactive));
  function adjacentChapter(step) {
    const version = versions[versions.indexOf(currentVersion) + step];
    if (version) shell.selectChapter(version);
  }
  $('#chapterPrev').addEventListener('click',()=>adjacentChapter(-1));
  $('#chapterNext').addEventListener('click',()=>adjacentChapter(1));
  let touchStart;
  $('#journeyPanel').addEventListener('touchstart',event=>{const t=event.touches[0];touchStart={x:t.clientX,y:t.clientY};},{passive:true});
  $('#journeyPanel').addEventListener('touchcancel',()=>{touchStart=null;},{passive:true});
  $('#journeyPanel').addEventListener('touchend',event=>{if(!touchStart)return;const t=event.changedTouches[0],dx=t.clientX-touchStart.x,dy=t.clientY-touchStart.y;touchStart=null;if(Math.abs(dx)<70||Math.abs(dx)<Math.abs(dy)*1.5)return;adjacentChapter(dx<0?1:-1);},{passive:true});

  const compare = $('#compareRange');
  const compareStage = $('#compareStage');
  compare.min = '0';
  compare.max = '100';
  function setSplit(value, interactive = true) {
    value = Math.min(100, Math.max(0, Number(value)));
    compare.value = String(value);
    compareStage.dataset.view = value === 0 ? 'original' : value === 100 ? 'persona' : 'both';
    compareStage.style.setProperty('--split', `${value}%`);
    compare.setAttribute('aria-valuetext',value === 0 ? '只看原文' : value === 100 ? '只看人格版' : `两篇并读，比例调节值 ${value}`);
    $$('[data-compare-value]').forEach(button=>{const active=Number(button.dataset.compareValue)===value;button.classList.toggle('is-active',active);button.setAttribute('aria-pressed',String(active));});
    if(interactive)mark('compare');
  }
  compare.addEventListener('input',()=>setSplit(compare.value));
  $$('[data-compare-value]').forEach(button=>button.addEventListener('click',()=>setSplit(button.dataset.compareValue)));

  const desk = $('#deskWindow');
  const drag = $('#deskDragHandle');
  let lastOpener, minimized = false, position = null, dragging = null;
  function setPosition(x,y) {
    const rect=desk.getBoundingClientRect();
    position={x:Math.max(8,Math.min(window.innerWidth-rect.width-8,x)),y:Math.max(8,Math.min(window.innerHeight-Math.min(rect.height,window.innerHeight-16)-8,y))};
    desk.style.left=`${position.x}px`;desk.style.top=`${position.y}px`;
  }
  function resetPosition() {
    setPosition(window.innerWidth-desk.offsetWidth-28,Math.min(145,window.innerHeight-desk.offsetHeight-28));
    $('#deskPosition').textContent='已恢复默认位置';
  }
  function setMinimized(next) {
    minimized = next;
    $('#deskBody').hidden = next;
    desk.classList.toggle('is-minimized',next);
    const toggle = $('#deskMinimize');
    toggle.setAttribute('aria-expanded',String(!next));
    toggle.setAttribute('aria-label',next?'还原浮窗':'最小化浮窗');
    toggle.innerHTML = icon(next?'square':'minus');
    icons();
  }
  function openDesk(opener) {
    lastOpener=opener;
    desk.hidden=false;
    if (minimized) setMinimized(false);
    if(!position)resetPosition();else setPosition(position.x,position.y);
    drag.focus({preventScroll:true});
  }
  $$('[data-open-desk]').forEach(button=>button.addEventListener('click',()=>openDesk(button)));
  function closeDesk() {endDrag();desk.hidden=true;lastOpener?.focus({preventScroll:true});}
  $('#deskClose').addEventListener('click',closeDesk);
  $('#deskReset').addEventListener('click',()=>{resetPosition();mark('window');});
  $('#deskMinimize').addEventListener('click',()=>{
    setMinimized(!minimized);
    setPosition(position.x,position.y);mark('window');
  });
  desk.addEventListener('keydown',event=>{if(event.key==='Escape'){event.preventDefault();closeDesk();}});
  drag.addEventListener('dblclick',()=>{resetPosition();mark('window');});
  drag.addEventListener('pointerdown',event=>{
    if(event.button!==0)return;
    const rect=desk.getBoundingClientRect();dragging={id:event.pointerId,x:event.clientX,y:event.clientY,left:rect.left,top:rect.top};drag.setPointerCapture(event.pointerId);desk.classList.add('is-dragging');
  });
  drag.addEventListener('pointermove',event=>{
    if(!dragging||dragging.id!==event.pointerId)return;
    const dx=event.clientX-dragging.x,dy=event.clientY-dragging.y;
    setPosition(dragging.left+dx,dragging.top+dy);
    if(Math.abs(dx)+Math.abs(dy)>5){mark('window');$('#deskPosition').textContent='已移动 · 双击标题栏复位';}
  });
  function endDrag(){dragging=null;desk.classList.remove('is-dragging');}
  drag.addEventListener('pointerup',endDrag);drag.addEventListener('pointercancel',endDrag);drag.addEventListener('lostpointercapture',endDrag);
  drag.addEventListener('keydown',event=>{
    const step=event.shiftKey?30:10;
    const movements={ArrowLeft:[-step,0],ArrowRight:[step,0],ArrowUp:[0,-step],ArrowDown:[0,step]};
    if(event.key==='Home'){event.preventDefault();resetPosition();mark('window');}
    else if(movements[event.key]){event.preventDefault();const [x,y]=movements[event.key];setPosition(position.x+x,position.y+y);mark('window');}
  });
  window.addEventListener('resize',()=>{if(!desk.hidden&&position)setPosition(position.x,position.y);},{passive:true});
  const replies = {
    release:()=>`${themes[currentPersona].name}陪你看 ${versions.at(-1)}。在「阅读报告」里选「通俗解释」，能看整篇，也能点问号追问一段。还可以在「试说一句」里贴上自己的报告。`,
    image:()=>`可以选图、粘贴或拖入，每条最多 3 张、单张不超过 4 MiB、合计不超过 8 MiB。这页的图片试验台只在本机预览，图片不会上传。`,
    original:()=>`原文一直留着。人格版保存在插件侧，工作会话继续读取原始汇报。你可以在这里并读两篇全文，也可以单看其中一篇。`
  };
  $$('.desk-topics>button').forEach(button=>button.addEventListener('click',()=>{
    $$('.desk-topics>button').forEach(item=>{item.classList.toggle('is-active',item===button);item.setAttribute('aria-pressed',String(item===button));});
    $('#deskReply').textContent=replies[button.dataset.deskTopic]();
    if(window.gsap&&!shell.isMotionPaused())gsap.fromTo('#deskReply',{opacity:.3,y:5},{opacity:1,y:0,duration:.25});
  }));

  // Add pressed-state feedback only to controls, without permanent pointer decoration.
  document.addEventListener('pointerdown',event=>{const button=event.target.closest('button');if(button&&!button.disabled)button.classList.add('is-pressed');});
  const releasePressed=()=>$$('.is-pressed').forEach(button=>button.classList.remove('is-pressed'));
  document.addEventListener('pointerup',releasePressed);document.addEventListener('pointercancel',releasePressed);
  const sections=['journey','playground','changelog'].map(id=>document.getElementById(id));
  const activeNav=new IntersectionObserver(entries=>entries.forEach(entry=>{if(!entry.isIntersecting)return;$$('.topnav a').forEach(link=>{const active=link.hash===`#${entry.target.id}`;link.classList.toggle('is-current',active);if(active)link.setAttribute('aria-current','location');else link.removeAttribute('aria-current');});}),{rootMargin:'-15% 0px -50% 0px'});
  sections.forEach(section=>activeNav.observe(section));
  applyTheme(currentPersona);updateChapter(currentVersion);setSplit(50,false);icons();
})();
