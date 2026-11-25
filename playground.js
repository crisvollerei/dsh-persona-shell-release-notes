/* Persona shell: offline, local-only image and support lab widgets. */
(() => {
  'use strict';

  const IMAGE_LIMIT = 3;
  const FILE_LIMIT = 4 * 1024 * 1024;
  const TOTAL_LIMIT = 8 * 1024 * 1024;
  const ACCEPTED_TYPES = new Set(['image/png', 'image/jpeg', 'image/webp', 'image/gif']);
  const extensionType = { png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', webp: 'image/webp', gif: 'image/gif' };

  function boot() {
    const imageRoot = document.getElementById('imageLab');
    const supportRoot = document.getElementById('supportLab');
    if ((!imageRoot || imageRoot.dataset.personaLabReady === 'true') && (!supportRoot || supportRoot.dataset.personaLabReady === 'true')) return;

    const images = [];
    let nextImageId = 1;
    let supportMode = 'research';
    let supportSteps = [];
    let completedSteps = 0;
    let supportRunning = false;
    let supportTimer = null;
    let restoreImageGallery = () => {};
    let pauseSupportForPagehide = () => {};
    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

    if (imageRoot && imageRoot.dataset.personaLabReady !== 'true') {
      imageRoot.dataset.personaLabReady = 'true';
      imageRoot.classList.add('image-lab');
      imageRoot.innerHTML = `
        <div class="image-lab__header">
          <div><p class="image-lab__eyebrow">LOCAL IMAGE PLAYGROUND</p><h3 class="image-lab__title">图片实验台</h3></div>
          <span class="image-lab__local-badge"><span aria-hidden="true">●</span> 仅本地预览</span>
        </div>
        <p class="image-lab__intro">添加图片来试用本地预览与灯箱。文件只保留在当前页面，不会上传或联网。</p>
        <div class="image-lab__dropzone" id="labImageDropzone" tabindex="0" role="region" aria-label="图片拖放与粘贴区域">
          <span class="image-lab__drop-icon" aria-hidden="true">＋</span>
          <div class="image-lab__drop-copy"><strong>拖放图片到这里</strong><span>也可以聚焦此区域后粘贴截图</span></div>
          <div class="image-lab__actions">
            <label class="image-lab__button image-lab__button--primary" for="labImageInput">选择图片</label>
            <input class="image-lab__file-input" id="labImageInput" type="file" accept="image/png,image/jpeg,image/webp,image/gif" multiple aria-label="选择 PNG、JPEG、WebP 或 GIF 图片">
            <button class="image-lab__button" id="labImageExampleButton" type="button">添加示例图片</button>
          </div>
          <span class="image-lab__limits">PNG / JPEG / WebP / GIF · 每张 ≤ 4 MiB · 最多 3 张 / 8 MiB</span>
        </div>
        <p class="image-lab__status" id="labImageStatus" role="status" aria-live="polite">尚未添加图片。示例图片完全离线生成。</p>
        <div class="image-lab__gallery-wrap">
          <div class="image-lab__gallery-heading"><strong>预览</strong><span id="labImageCount">0 / 3</span></div>
          <ul class="image-lab__gallery" id="labImageGallery" aria-label="已添加的本地图片"></ul>
          <div class="image-lab__empty" id="labImageEmpty"><span aria-hidden="true">▧</span><span>你的图片会显示在这里</span></div>
        </div>
        <dialog class="image-lab__dialog" id="labImageDialog" aria-label="图片放大预览">
          <div class="image-lab__dialog-head"><strong id="labImageDialogName">图片预览</strong><button class="image-lab__icon-button" id="labImageDialogClose" type="button" aria-label="关闭图片预览">×</button></div>
          <div class="image-lab__dialog-body"><img id="labImageDialogPreview" alt=""></div>
          <p class="image-lab__dialog-foot">本地灯箱预览 · 按 Esc 关闭</p>
        </dialog>`;

      const input = imageRoot.querySelector('#labImageInput');
      const dropzone = imageRoot.querySelector('#labImageDropzone');
      const gallery = imageRoot.querySelector('#labImageGallery');
      const empty = imageRoot.querySelector('#labImageEmpty');
      const countLabel = imageRoot.querySelector('#labImageCount');
      const status = imageRoot.querySelector('#labImageStatus');
      const dialog = imageRoot.querySelector('#labImageDialog');
      const dialogImage = imageRoot.querySelector('#labImageDialogPreview');
      const dialogName = imageRoot.querySelector('#labImageDialogName');
      const closeDialog = () => {
        if (dialog.open && typeof dialog.close === 'function') dialog.close();
        else dialog.removeAttribute('open');
      };

      function setImageStatus(message, kind = '') {
        status.textContent = message;
        status.dataset.kind = kind;
      }

      function activeImageBytes() {
        return images.reduce((sum, image) => sum + image.blob.size, 0);
      }

      function renderImages() {
        gallery.replaceChildren();
        countLabel.textContent = `${images.length} / ${IMAGE_LIMIT}`;
        empty.hidden = images.length > 0;
        for (const image of images) {
          const item = document.createElement('li');
          item.className = 'image-lab__item';
          item.id = `labImageItem${image.id}`;
          const preview = document.createElement('button');
          preview.type = 'button';
          preview.className = 'image-lab__preview-button';
          preview.id = `labImagePreview${image.id}`;
          preview.setAttribute('aria-label', `放大预览：${image.name}`);
          const img = document.createElement('img');
          img.className = 'image-lab__thumb';
          img.src = image.url;
          img.alt = image.name;
          img.loading = 'lazy';
          preview.append(img);
          const caption = document.createElement('span');
          caption.className = 'image-lab__caption';
          caption.textContent = image.name;
          const remove = document.createElement('button');
          remove.type = 'button';
          remove.className = 'image-lab__remove';
          remove.id = `labImageRemove${image.id}`;
          remove.setAttribute('aria-label', `移除图片：${image.name}`);
          remove.textContent = '移除';
          preview.addEventListener('click', () => {
            dialogImage.src = image.url;
            dialogImage.alt = image.name;
            dialogName.textContent = image.name;
            try {
              if (typeof dialog.showModal === 'function' && !dialog.open) dialog.showModal();
              else dialog.setAttribute('open', '');
            } catch {
              dialog.setAttribute('open', '');
            }
          });
          remove.addEventListener('click', () => removeImage(image.id));
          item.append(preview, caption, remove);
          gallery.append(item);
        }
      }
      restoreImageGallery = () => {
        for (const image of images) if (!image.url) image.url = URL.createObjectURL(image.blob);
        renderImages();
      };

      function removeImage(id) {
        const index = images.findIndex((image) => image.id === id);
        if (index < 0) return;
        const [image] = images.splice(index, 1);
        if (dialogImage.src === image.url) closeDialog();
        if (image.url) URL.revokeObjectURL(image.url);
        renderImages();
        const neighbour = images[index] || images[index - 1];
        (neighbour ? gallery.querySelector(`#labImagePreview${neighbour.id}`) : input).focus({preventScroll:true});
        setImageStatus(`已移除「${image.name}」。当前 ${images.length} / ${IMAGE_LIMIT} 张。`);
      }

      function validateFiles(fileList, builtIn = false) {
        const files = Array.from(fileList || []);
        if (!files.length) return { files: [], error: '' };
        if (images.length + files.length > IMAGE_LIMIT) return { files: [], error: `最多添加 ${IMAGE_LIMIT} 张；本次选择不会替换或移除现有图片。` };
        let batchBytes = 0;
        for (const file of files) {
          const mime = (file.type || '').toLowerCase();
          const ext = file.name?.split('.').pop()?.toLowerCase() || '';
          if (!builtIn && !(ACCEPTED_TYPES.has(mime) || (!mime && Object.hasOwn(extensionType, ext)))) {
            return { files: [], error: `「${file.name || '未命名文件'}」格式不支持。请使用 PNG、JPEG、WebP 或 GIF；现有图片已保留。` };
          }
          if (file.size > FILE_LIMIT) return { files: [], error: '单张图片不能超过 4 MiB；现有图片已保留。' };
          batchBytes += file.size;
        }
        if (activeImageBytes() + batchBytes > TOTAL_LIMIT) return { files: [], error: '图片总大小不能超过 8 MiB；现有图片已保留。' };
        return { files, error: '' };
      }

      let importQueue = Promise.resolve();
      let generation = 0;
      window.addEventListener('pagehide', () => { generation++; });
      function addFiles(fileList, source = '选择', builtIn = false) {
        const batch = Array.from(fileList || []);
        const epoch = generation;
        // Snapshot FileList before the input resets. Serialize the final quota check and commit.
        importQueue = importQueue.then(async () => {
          if (epoch !== generation || !batch.length) return;
          const {error} = validateFiles(batch, builtIn);
          if (error) { setImageStatus(error, 'error'); return; }
          const staged = [];
          let name = '';
          try {
            for (const blob of batch) {
              name = blob.name || '本地图片';
              if (!blob.size) throw new Error('empty');
              const url = URL.createObjectURL(blob);
              staged.push({name, blob, url});
              const probe = new Image();
              probe.src = url;
              await probe.decode();
              if (!probe.naturalWidth || !probe.naturalHeight) throw new Error('empty bitmap');
              if (epoch !== generation) return;
            }
            for (const entry of staged.splice(0)) images.push({...entry, id: nextImageId++});
            renderImages();
            setImageStatus(`已从${source}添加 ${batch.length} 张图片。仅在此页面本地预览。`, 'success');
            window.dispatchEvent(new CustomEvent('persona:lab-action', { detail: { action: 'image' } }));
          } catch {
            if (epoch === generation) setImageStatus(`「${name}」为空或无法解码；本批未添加，已有图片已保留。`, 'error');
          } finally {
            for (const entry of staged) URL.revokeObjectURL(entry.url);
          }
        });
      }

      input.addEventListener('change', () => {
        addFiles(input.files, '选择');
        input.value = '';
      });
      imageRoot.querySelector('#labImageExampleButton').addEventListener('click', () => {
        const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="720" height="460" viewBox="0 0 720 460"><defs><linearGradient id="bg" x2="1" y2="1"><stop stop-color="#f1e9fb"/><stop offset="1" stop-color="#d5c4ed"/></linearGradient><linearGradient id="sun" x2="0" y2="1"><stop stop-color="#f2ba87"/><stop offset="1" stop-color="#dd8d96"/></linearGradient></defs><rect width="720" height="460" rx="38" fill="url(#bg)"/><circle cx="524" cy="133" r="63" fill="url(#sun)"/><path d="M0 333 184 174l144 134 105-102 287 220v34H0Z" fill="#9580bd"/><path d="m235 460 179-254 196 254Z" fill="#6d6093"/><path d="m362 279 52-73 62 80-34-18-23 21-26-19Z" fill="#fff" opacity=".78"/><path d="M0 398q154-60 305 4t415-12v70H0Z" fill="#514a72"/><text x="48" y="78" fill="#5a456f" font-family="sans-serif" font-size="25" font-weight="700">OFFLINE SAMPLE</text><text x="50" y="116" fill="#746287" font-family="sans-serif" font-size="18">Local preview · no upload</text></svg>`;
        const sample = new File([svg], '离线示例图片.svg', { type: 'image/svg+xml' });
        addFiles([sample], '示例', true);
      });
      dropzone.addEventListener('dragover', (event) => {
        event.preventDefault();
        dropzone.classList.add('is-dragging');
      });
      dropzone.addEventListener('dragleave', (event) => {
        if (!dropzone.contains(event.relatedTarget)) dropzone.classList.remove('is-dragging');
      });
      dropzone.addEventListener('drop', (event) => {
        event.preventDefault();
        dropzone.classList.remove('is-dragging');
        addFiles(event.dataTransfer?.files, '拖放');
      });
      dropzone.addEventListener('paste', (event) => {
        const clipboardFiles = Array.from(event.clipboardData?.items || [])
          .filter((item) => item.kind === 'file' && item.type.startsWith('image/'))
          .map((item) => item.getAsFile())
          .filter(Boolean);
        if (clipboardFiles.length) {
          event.preventDefault();
          addFiles(clipboardFiles, '粘贴');
        }
      });
      dialog.addEventListener('click', (event) => { if (event.target === dialog) closeDialog(); });
      imageRoot.querySelector('#labImageDialogClose').addEventListener('click', closeDialog);
      dialog.addEventListener('close', () => { dialogImage.removeAttribute('src'); });
      renderImages();
    }

    if (supportRoot && supportRoot.dataset.personaLabReady !== 'true') {
      supportRoot.dataset.personaLabReady = 'true';
      supportRoot.classList.add('support-lab');
      supportRoot.innerHTML = `
        <div class="support-lab__header"><div><p class="support-lab__eyebrow">TASK FLOW · OFFLINE DEMO</p><h3 class="support-lab__title">支持任务模拟</h3></div><span class="support-lab__offline"><span aria-hidden="true">●</span> 本地运行</span></div>
        <p class="support-lab__intro">选择一种演示流程，观察每一步的进度。此处不会联网，也不会执行真实调查或外部操作。</p>
        <div class="support-lab__mode-label">任务模式</div>
        <div class="support-lab__modes" role="group" aria-label="选择本地模拟任务模式">
          <button class="support-lab__mode is-selected" id="supportModeResearch" type="button" data-support-mode="research" aria-pressed="true"><span aria-hidden="true">⌕</span><span>调查流程模拟</span></button>
          <button class="support-lab__mode" id="supportModeScenario" type="button" data-support-mode="scenario" aria-pressed="false"><span aria-hidden="true">◇</span><span>方案推演模拟</span></button>
        </div>
        <div class="support-lab__control-row"><div class="support-lab__buttons"><button class="support-lab__button support-lab__button--primary" id="supportStartButton" type="button">开始模拟</button><button class="support-lab__button" id="supportStopButton" type="button" disabled>停止</button><button class="support-lab__button support-lab__button--quiet" id="supportRetryButton" type="button">重新模拟</button></div><span class="support-lab__status" id="supportStatus" role="status" aria-live="polite">等待开始</span></div>
        <div class="support-lab__progress-track" id="supportProgressTrack" role="progressbar" aria-label="本地模拟进度" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><span class="support-lab__progress-fill" id="supportProgressBar"></span></div>
        <ol class="support-lab__steps" id="supportStepsList" aria-label="模拟步骤"></ol>
        <div class="support-lab__result" id="supportResult" aria-live="polite"><span class="support-lab__result-mark" aria-hidden="true">✦</span><p>完成后会显示演示结果。该结果仅为界面示例，不代表真实调查结论。</p></div>
        <p class="support-lab__disclaimer">演示数据为静态界面文案 · 无网络请求 · 不会联系服务</p>`;

      const status = supportRoot.querySelector('#supportStatus');
      const track = supportRoot.querySelector('#supportProgressTrack');
      const fill = supportRoot.querySelector('#supportProgressBar');
      const stepList = supportRoot.querySelector('#supportStepsList');
      const result = supportRoot.querySelector('#supportResult');
      const startButton = supportRoot.querySelector('#supportStartButton');
      const stopButton = supportRoot.querySelector('#supportStopButton');
      const retryButton = supportRoot.querySelector('#supportRetryButton');
      const modeButtons = Array.from(supportRoot.querySelectorAll('[data-support-mode]'));

      function stepsForMode(mode) {
        return mode === 'scenario'
          ? [
              ['界定演示目标', '明确本地示例流程的目标与范围。'],
              ['列出可选路径', '展示不同方案分支（静态示意，不执行操作）。'],
              ['比较示例影响', '逐项呈现模拟的取舍维度。'],
              ['整理演示摘要', '汇总为一段本地界面示例结果。']
            ]
          : [
              ['整理问题范围', '展示将问题拆分为几个可处理的小步骤。'],
              ['列出演示资料项', '生成静态的资料清单样例，不访问外部来源。'],
              ['归纳示例要点', '将预设演示要点整理为简短摘要。'],
              ['呈现模拟结果', '准备本地界面结果，并明确它不是真实调查。']
            ];
      }

      function renderSteps() {
        stepList.replaceChildren();
        supportSteps.forEach(([title, description], index) => {
          const item = document.createElement('li');
          item.className = 'support-lab__step';
          item.id = `supportStep${index + 1}`;
          item.dataset.state = index < completedSteps ? 'complete' : (supportRunning && index === completedSteps ? 'active' : 'pending');
          const marker = document.createElement('span');
          marker.className = 'support-lab__step-marker';
          marker.setAttribute('aria-hidden', 'true');
          marker.textContent = index < completedSteps ? '✓' : String(index + 1).padStart(2, '0');
          const copy = document.createElement('span');
          copy.className = 'support-lab__step-copy';
          const heading = document.createElement('strong');
          heading.textContent = title;
          const detail = document.createElement('small');
          detail.textContent = description;
          copy.append(heading, detail);
          item.append(marker, copy);
          stepList.append(item);
        });
      }

      function updateSupportControls() {
        startButton.disabled = supportRunning || completedSteps >= supportSteps.length;
        startButton.textContent = completedSteps > 0 && completedSteps < supportSteps.length ? '继续模拟' : '开始模拟';
        stopButton.disabled = !supportRunning;
        retryButton.disabled = supportRunning;
        modeButtons.forEach((button) => {
          button.disabled = supportRunning;
          const selected = button.dataset.supportMode === supportMode;
          button.setAttribute('aria-pressed', String(selected));
          button.classList.toggle('is-selected', selected);
        });
      }

      function updateProgress() {
        const percent = supportSteps.length ? Math.round((completedSteps / supportSteps.length) * 100) : 0;
        track.setAttribute('aria-valuenow', String(percent));
        fill.style.width = `${percent}%`;
        renderSteps();
        updateSupportControls();
      }

      function stopTimer() {
        if (supportTimer !== null) window.clearTimeout(supportTimer);
        supportTimer = null;
      }

      function finishSupport() {
        supportRunning = false;
        stopTimer();
        status.textContent = '模拟完成';
        result.classList.add('is-complete');
        result.replaceChildren();
        const mark = document.createElement('span');
        mark.className = 'support-lab__result-mark';
        mark.setAttribute('aria-hidden', 'true');
        mark.textContent = '✓';
        const copy = document.createElement('p');
        copy.textContent = `${supportMode === 'scenario' ? '方案推演' : '调查流程'}模拟已完成 ${supportSteps.length} 个演示步骤。这是静态界面示例，未联网、未进行真实调查或执行任何外部操作。`;
        result.append(mark, copy);
        updateProgress();
      }

      function scheduleNextStep() {
        stopTimer();
        supportTimer = window.setTimeout(() => {
          supportTimer = null;
          if (!supportRunning) return;
          completedSteps += 1;
          if (completedSteps >= supportSteps.length) {
            finishSupport();
            return;
          }
          status.textContent = `正在模拟第 ${completedSteps + 1} / ${supportSteps.length} 步`;
          updateProgress();
          scheduleNextStep();
        }, reducedMotion ? 350 : 680);
      }

      function startSupport() {
        if (supportRunning || completedSteps >= supportSteps.length) return;
        supportRunning = true;
        result.classList.remove('is-complete');
        result.replaceChildren();
        const mark = document.createElement('span');
        mark.className = 'support-lab__result-mark';
        mark.setAttribute('aria-hidden', 'true');
        mark.textContent = '✦';
        const copy = document.createElement('p');
        copy.textContent = '正在演示本地步骤；不会发起网络请求。';
        result.append(mark, copy);
        status.textContent = `正在模拟第 ${completedSteps + 1} / ${supportSteps.length} 步`;
        updateProgress();
        window.dispatchEvent(new CustomEvent('persona:lab-action', { detail: { action: 'support' } }));
        scheduleNextStep();
      }

      function resetSupport({ autoStart = false } = {}) {
        stopTimer();
        supportRunning = false;
        completedSteps = 0;
        supportSteps = stepsForMode(supportMode);
        status.textContent = '等待开始';
        result.classList.remove('is-complete');
        result.replaceChildren();
        const mark = document.createElement('span');
        mark.className = 'support-lab__result-mark';
        mark.setAttribute('aria-hidden', 'true');
        mark.textContent = '✦';
        const copy = document.createElement('p');
        copy.textContent = '完成后会显示演示结果。该结果仅为界面示例，不代表真实调查结论。';
        result.append(mark, copy);
        updateProgress();
        if (autoStart) startSupport();
      }

      modeButtons.forEach((button) => button.addEventListener('click', () => {
        const nextMode = button.dataset.supportMode;
        if (supportRunning || nextMode === supportMode) return;
        supportMode = nextMode;
        resetSupport();
      }));
      startButton.addEventListener('click', startSupport);
      stopButton.addEventListener('click', () => {
        if (!supportRunning) return;
        supportRunning = false;
        stopTimer();
        status.textContent = '已停止；可以继续或重新模拟';
        updateProgress();
        window.dispatchEvent(new CustomEvent('persona:lab-action', { detail: { action: 'support' } }));
      });
      retryButton.addEventListener('click', () => resetSupport({ autoStart: true }));
      pauseSupportForPagehide = () => {
        if (!supportRunning) return;
        supportRunning = false;
        stopTimer();
        status.textContent = '页面暂离，模拟已暂停';
        updateProgress();
      };
      resetSupport();
    }

    function cleanupForPagehide() {
      pauseSupportForPagehide();
      for (const image of images) {
        if (image.url) URL.revokeObjectURL(image.url);
        image.url = null;
      }
      if (imageRoot) {
        const dialog = imageRoot.querySelector('#labImageDialog');
        if (dialog?.open && typeof dialog.close === 'function') dialog.close();
      }
    }

    window.addEventListener('pagehide', cleanupForPagehide);
    window.addEventListener('pageshow', (event) => {
      if (event.persisted) restoreImageGallery();
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot, { once: true });
  else boot();
})();
