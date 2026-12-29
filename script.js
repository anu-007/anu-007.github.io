{
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];

  /* ---- Header turns solid once the photo scrolls away ---- */
  const top = $('.top');
  const onScroll = () => top.classList.toggle('clear', scrollY < 40);
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---- Links for one kind of reader: /?for=hiring and /?for=investing ---- */
  const ORDER = {
    hiring: ['work', 'projects', 'now', 'vod', 'writing'],
    investing: ['vod', 'work', 'now', 'projects', 'writing'],
  };
  const reader = new URLSearchParams(location.search).get('for') ?? '';
  if (Object.hasOwn(ORDER, reader)) {
    $$('[data-for]').forEach(d => { d.hidden = d.dataset.for !== reader; });
    $('#main').append(...ORDER[reader].map(id => document.getElementById(id)));
    if (location.hash.length > 1) document.getElementById(location.hash.slice(1))?.scrollIntoView();
  }

  /* ---- VOD School tabs ---- */
  const tabs = $$('[role=tab]');
  const pick = (tab, focus) => {
    tabs.forEach(t => {
      const on = t === tab;
      t.setAttribute('aria-selected', on);
      t.tabIndex = on ? 0 : -1;
      document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
    });
    if (focus) tab.focus();
  };
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => pick(t));
    t.addEventListener('keydown', e => {
      const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
      if (!step) return;
      e.preventDefault();
      pick(tabs[(i + step + tabs.length) % tabs.length], true);
    });
  });
  pick(tabs[0]);

  /* ---- Experience: open or close every result ---- */
  const wins = $$('.wins details'), all = $('#all');
  const label = () => {
    const open = wins.every(d => d.open);
    all.setAttribute('aria-pressed', open);
    all.textContent = open ? 'Collapse all' : 'Expand all';
  };
  all.addEventListener('click', () => {
    const open = !wins.every(d => d.open);
    wins.forEach(d => { d.open = open; });
    label();
  });
  wins.forEach(d => d.addEventListener('toggle', label));

  /* ---- Projects: add a new one at the top of this list ---- */
  const GH = 'https://github.com/anu-007/';
  const PROJECTS = [
    { name: 'UPSRTC bus tracker', year: 2026, kind: 'Apps', lead: 1, tech: 'Python, PWA, live GPS',
      text: 'Live location, arrival time and today\'s timetable for state buses in Uttar Pradesh, in Hindi. It finds buses the official trip list misses by checking which ones their own GPS puts on the road.',
      links: [['Open the app', 'https://upsrtc-bus-tracker.vercel.app'], ['Code', GH + 'upsrtc-bus-tracker']] },
    { name: 'Fault-tolerant job dispatcher', year: 2026, kind: 'Systems', lead: 1, tech: 'Python, Postgres, Redis, WebSocket, nginx',
      text: 'A distributed job queue built as a take-home exercise, then run for ten minutes while a supplied test harness killed workers and coordinators, skewed clocks and cut off the database.',
      nums: [['25,517', 'jobs tracked'], ['30', 'faults injected'], ['0', 'guarantees broken']],
      links: [['Watch the demo', 'https://youtu.be/R1KQL_uOC2c'], ['Code', GH + 'chaos_harness'], ['Design decisions', GH + 'chaos_harness/blob/HEAD/DECISIONS.md']] },
    { name: 'Omani therapist', year: 2025, kind: 'AI', tech: 'Google ADK, LangChain, Whisper, ElevenLabs',
      text: 'A voice chatbot prototype for mental health support in Omani Arabic. One model answers, a second checks it, and crisis detection runs on both sides.',
      links: [['Watch the demo', 'https://www.youtube.com/watch?v=1jChc8BaOzo'], ['Code', GH + 'omani-therapist']] },
    { name: 'Llama 3.2 lyrics model', year: 2025, kind: 'AI', tech: 'Llama 3.2 3B, QLoRA, PEFT',
      text: 'A language model that continues Kanye West-style lyrics. Fine-tuned on 3,000 pairs on a single RTX 2060 with 6 GB of memory.',
      links: [['Model', 'https://huggingface.co/anubhutiv1/llama_kanye_best'], ['Code', GH + 'fine-tune-llm-kanye-best']] },
    { name: 'Orchestration client', year: 2026, kind: 'Systems', tech: 'TypeScript, React, Zustand',
      text: 'Streams one answer from three unreliable servers. It tracks latency live, switches before a slow server fails, and never drops or repeats a word.',
      links: [['Code', GH + 'orchestration_client']] },
    { name: 'Hacker Shorts', year: 2026, kind: 'Apps', tech: 'Python, HTML',
      text: 'Top Hacker News stories as short cards, each explained simply first, with more detail for the curious.',
      links: [['Code', GH + 'hacker-shorts']] },
    { name: 'Redis from scratch', year: 2026, kind: 'Systems', tech: 'Python',
      text: 'My own Redis server, built through the CodeCrafters challenge to learn how the real one works.',
      links: [['Code', GH + 'myredis']] },
    { name: 'Resume tailoring with RAG', year: 2025, kind: 'AI', tech: 'LangChain, Chroma, BM25, reranking',
      text: 'Reads a job description and your resume, then drafts a matching resume, cover letter and recruiter message.',
      links: [['Code', GH + 'rag_resume']] },
    { name: 'Menu recommendation agent', year: 2025, kind: 'AI', tech: 'OCR, LLM agents',
      text: 'Photograph a menu, say what you like and what you avoid, and it suggests what to order.',
      links: [['Watch the demo', 'https://www.youtube.com/watch?v=i-naPJrn21Y'], ['Code', GH + 'food_order']] },
    { name: 'Trip planner agent', year: 2025, kind: 'AI', tech: 'LangChain',
      text: 'A chain of agents that finds flights, hotels and places to see, then turns them into an itinerary.',
      links: [['Code', GH + 'itinerary_ai_agent']] },
    { name: 'Smart Search', year: 2025, kind: 'Apps', tech: 'JavaScript, browser extension',
      text: 'A new tab page with better search, your bookmarks and tech news. It collects no personal data.',
      links: [['Code', GH + 'search_ext']] },
  ];
  const grid = $('#grid'), filter = $('#filter');
  const list = kind => {
    grid.innerHTML = PROJECTS.filter(p => kind === 'All' || p.kind === kind).map(p => `<article class="p ${p.lead ? 'lead' : ''}">
      <h3>${p.name}</h3><p>${p.text}</p>
      ${p.nums ? `<div class="nums">${p.nums.map(([n, l]) => `<div><b>${n}</b>${l}</div>`).join('')}</div>` : ''}
      <small>${p.year}. ${p.tech}</small>
      <div class="go">${p.links.map(([t, u]) => `<a href="${u}" target="_blank" rel="noopener" aria-label="${t}: ${p.name}">${t}</a>`).join('')}</div></article>`).join('');
    $$('button', filter).forEach(b => b.setAttribute('aria-pressed', b.textContent === kind));
  };
  filter.innerHTML = ['All', 'AI', 'Systems', 'Apps'].map(k => `<button>${k}</button>`).join('');
  filter.addEventListener('click', e => { if (e.target.matches('button')) list(e.target.textContent); });
  list('All');

  /* ---- Copy email ---- */
  $('#copy').addEventListener('click', async e => {
    const b = e.target;
    try { await navigator.clipboard.writeText('anubhutiv1@gmail.com'); b.textContent = 'Copied'; }
    catch { b.textContent = 'Copy failed, use the link'; }
    setTimeout(() => { b.textContent = 'Copy address'; }, 2000);
  });
}
