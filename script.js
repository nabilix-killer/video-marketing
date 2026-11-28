'use strict';

// لوحة البداية تسبق الأقسام التعليمية التسعة؛ يتوافق هذا الترتيب مع قائمة التنقل.
(() => {
  const panels = [...document.querySelectorAll('[data-panel]')];
  const links = [...document.querySelectorAll('.stage-link')];
  const currentNumber = document.getElementById('currentNumber');
  const crumbCurrent = document.getElementById('crumbCurrent');
  const progressFill = document.getElementById('progressFill');
  const progressValue = document.getElementById('progressValue');
  const previous = document.getElementById('prevButton');
  const next = document.getElementById('nextButton');
  const presentationToggle = document.getElementById('presentationToggle');
  const presentationExit = document.getElementById('presentationExit');
  const exitPresentation = document.getElementById('exitPresentation');
  const video = document.getElementById('finalVideo');
  const videoShell = document.querySelector('.video-shell');
  let activeStage = 0;
  const totalSections = 10;
  const stageNames = ['المقدمة', 'ما هو التسويق بالفيديو؟', 'أهمية التسويق بالفيديو', 'المنصات', 'أنواع الفيديوهات', 'منهجية صناعة الفيديو', 'الفيديو النهائي', 'دراسة حالة: الجاكيت', 'تخطيط فيديو الجاكيت', 'تطبيقات أخرى', 'الخلاصة'];

  // تُحمّل تضمينات أمثلة القسم الرابع عند نقر المستخدم فقط.

  function showStage(index, moveFocus = false) {
    const target = Math.max(0, Math.min(panels.length - 1, index));
    activeStage = target;
    panels.forEach((panel, i) => {
      const isCurrent = i === target;
      panel.classList.toggle('is-visible', isCurrent);
      panel.setAttribute('aria-hidden', String(!isCurrent));
    });
    links.forEach((link, i) => {
      const isCurrent = i === target;
      link.classList.toggle('is-active', isCurrent);
      if (isCurrent) link.setAttribute('aria-current', 'step');
      else link.removeAttribute('aria-current');
    });
    const sectionNumber = String(target).padStart(2, '0');
    currentNumber.textContent = sectionNumber;
    crumbCurrent.textContent = stageNames[target] || 'القسم';
    progressFill.style.width = `${Math.min(100, (target / totalSections) * 100)}%`;
    progressValue.textContent = `${sectionNumber} / ${String(totalSections).padStart(2, '0')}`;
    previous.disabled = target === 0;
    next.disabled = target === panels.length - 1;
    next.querySelector('span:first-child').textContent = target === 0 ? 'ابدأ' : target === panels.length - 1 ? 'النهاية' : 'التالي';
    if (moveFocus) {
      const heading = panels[target].querySelector('h1, h2');
      if (heading) {
        heading.setAttribute('tabindex', '-1');
        heading.focus({ preventScroll: true });
      }
    }
    if (window.matchMedia('(max-width: 760px)').matches) {
      links[target]?.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
    }
  }

  links.forEach(link => link.addEventListener('click', () => showStage(Number(link.dataset.stage))));
  document.querySelectorAll('[data-go]').forEach(button => button.addEventListener('click', () => showStage(Number(button.dataset.go))));
  previous.addEventListener('click', () => showStage(activeStage - 1));
  next.addEventListener('click', () => showStage(activeStage + 1));

  // الأسهم تنقل بين اللوحات؛ لا نتدخل أثناء الكتابة في حقول قابلة للتحرير.
  document.addEventListener('keydown', event => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const tag = event.target?.tagName?.toLowerCase();
    if (tag === 'input' || tag === 'textarea' || tag === 'select' || event.target?.isContentEditable) return;
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      showStage(activeStage + (event.key === 'ArrowLeft' ? 1 : -1));
    }
    if (event.key === 'Escape') setPresentation(false);
  });

  function setPresentation(enabled) {
    document.body.classList.toggle('presentation-mode', enabled);
    presentationToggle.setAttribute('aria-pressed', String(enabled));
    presentationExit.setAttribute('aria-hidden', String(!enabled));
    if (enabled) exitPresentation.focus({ preventScroll: true });
    else presentationToggle.focus({ preventScroll: true });
  }
  presentationToggle.addEventListener('click', () => setPresentation(!document.body.classList.contains('presentation-mode')));
  exitPresentation.addEventListener('click', () => setPresentation(false));

  document.querySelectorAll('.example-play[data-video]').forEach(button => {
    button.addEventListener('click', () => {
      const example = button.closest('.social-example');
      const player = example?.querySelector('.example-player');
      if (!player || player.querySelector('iframe')) return;
      const iframe = document.createElement('iframe');
      iframe.src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(button.dataset.video)}?autoplay=1&rel=0`;
      iframe.title = button.dataset.videoTitle || 'فيديو YouTube';
      iframe.loading = 'lazy';
      iframe.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
      iframe.referrerPolicy = 'strict-origin-when-cross-origin';
      iframe.allowFullscreen = true;
      player.appendChild(iframe);
      example.classList.add('is-playing');
    });
  });

  // إذا توفر ملف الفيديو المحلي، أخفِ بطاقة الإرشاد وأظهر مشغل HTML5.
  video.addEventListener('loadedmetadata', () => videoShell.classList.add('has-video'));
  video.addEventListener('error', () => videoShell.classList.remove('has-video'));
  video.addEventListener('canplay', () => videoShell.classList.add('has-video'));
  showStage(0);
})();
