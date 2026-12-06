// Renders the CV from data/profile.json. Edit that file, not this one.
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

fetch('data/profile.json', { cache: 'no-cache' }).then(r => r.json()).then(render).catch(err => {
  console.error(err);
  $('#heroSummary').textContent = 'Could not load data/profile.json. If you opened this file directly, run a local server (python -m http.server) instead.';
});

function render(d) {
  const soon = d.coming_soon && d.coming_soon.enabled;
  document.title = soon ? `${d.name} · Coming soon` : `${d.name} · ${d.title}`;
  const ribbon = $('#ribbon');
  if (soon) ribbon.textContent = d.coming_soon.text;
  else if (d.sample_data) ribbon.innerHTML = 'Sample data: edit <code>data/profile.json</code>, then set <code>"sample_data": false</code> to remove this bar.';
  ribbon.hidden = !(soon || d.sample_data);
  $('#heroSoon').hidden = !soon;

  const initials = d.name.split(/\s+/).map(w => w[0]).join('').slice(0, 2).toUpperCase();
  $('#navLogo').textContent = initials[0];
  $('#navName').textContent = d.name;
  $('#avatarLetters').textContent = initials;
  $('#heroTitle').textContent = d.title;
  $('#heroName').textContent = d.name;
  $('#heroTagline').textContent = d.tagline;
  $('#heroSummary').textContent = d.summary;
  $('#heroLoc').textContent = d.location ? '📍 ' + d.location : '';

  for (const id of ['navResume', 'heroResume', 'contactResume']) $('#' + id).href = d.resume;
  for (const id of ['heroGithub', 'contactGithub']) $('#' + id).href = d.links.github;

  $('#expList').innerHTML = d.experience.map(e =>
    `<div class="tl"><div class="top"><span class="role">${esc(e.role)}</span><span class="period">${esc(e.period)}</span></div>
     <div class="org">${esc(e.org)}</div><ul>${e.bullets.map(b => `<li>${esc(b)}</li>`).join('')}</ul></div>`).join('');

  $('#eduList').innerHTML = d.education.map(e =>
    `<div class="tl"><div class="top"><span class="role">${esc(e.degree)}</span><span class="period">${esc(e.period)}</span></div><div class="org">${esc(e.org)}</div></div>`).join('');

  $('#skillsList').innerHTML = d.skills.map(g =>
    `<div class="skillgroup"><h3>${esc(g.group)}</h3><div class="chips">${g.items.map(i => `<span class="chip">${esc(i)}</span>`).join('')}</div></div>`).join('');

  const details = [];
  if (d.location) details.push(['📍', esc(d.location)]);
  if (d.email) details.push(['✉️', `<a href="mailto:${esc(d.email)}">${esc(d.email)}</a>`]);
  details.push(['💻', `<a href="${esc(d.links.github)}" rel="noopener">github.com/${esc(d.handle)}</a>`]);
  details.push(['📄', `<a href="${esc(d.resume)}" download>Résumé (PDF)</a>`]);
  $('#detailsList').innerHTML = details.map(([i, t]) => `<li><span>${i}</span><span>${t}</span></li>`).join('');

  const certs = d.certifications || [];
  $('#certs').hidden = !certs.length;
  $('#certList').innerHTML = certs.map(c => `<li><span>🎓</span><span><b>${esc(c.name)}</b><br><span class="muted">${esc(c.org)} · ${esc(c.year)}</span></span></li>`).join('');

  renderProjects(d.projects, soon);
  $('#caseStudy').hidden = !d.projects.some(p => p.case_study);

  $('#contactText').textContent = d.contact.text;
  $('#footText').textContent = `© ${new Date().getFullYear()} ${d.name}` + (d.sample_data ? ' · sample data' : '');
}

function renderProjects(projects, soon) {
  const cats = ['All', ...new Set(projects.map(p => p.category).filter(Boolean))];
  let active = 'All';
  const draw = () => {
    $('#filters').innerHTML = cats.length > 2
      ? cats.map(c => `<button class="filter ${c === active ? 'on' : ''}" data-c="${esc(c)}">${esc(c)}</button>`).join('') : '';
    $('#projList').innerHTML = projects.filter(p => active === 'All' || p.category === active).map(p => {
      const media = p.image ? `<img src="${esc(p.image)}" alt="${esc(p.name)} screenshot" loading="lazy">` : `<div class="ph">${esc(p.name.trim()[0] || '·')}</div>`;
      const badge = p.sample ? '<span class="badge">Sample</span>' : '';
      const foot = p.link ? `<a href="${esc(p.link)}" rel="noopener">View on GitHub ↗</a>` : esc(p.note || '');
      const cat = p.category ? `<span class="cat">${esc(p.category)}</span>` : '';
      return `<div class="card proj">${media}<div class="body">${cat}<h3>${esc(p.name)} ${badge}</h3><p>${esc(p.summary)}</p>
        <div class="chips">${p.tags.map(t => `<span class="chip">${esc(t)}</span>`).join('')}</div><div class="foot">${foot}</div></div></div>`;
    }).join('') + (soon && active === 'All' ? '<div class="card proj more"><div class="body"><h3>More coming soon</h3><p>New projects will appear here as they are published.</p></div></div>' : '');
    document.querySelectorAll('.filter').forEach(b => b.onclick = () => { active = b.dataset.c; draw(); });
  };
  draw();
}

// theme toggle
$('#themeBtn').addEventListener('click', () => {
  const next = document.documentElement.dataset.theme === 'light' ? 'dark' : 'light';
  document.documentElement.dataset.theme = next;
  try { localStorage.setItem('theme', next); } catch (e) {}
});

// screenshot lightbox
const lb = $('#lb'), lbi = lb.querySelector('img');
document.querySelectorAll('img[data-zoom]').forEach(i => i.addEventListener('click', () => { lbi.src = i.src; lbi.alt = i.alt; lb.classList.add('on'); }));
lb.addEventListener('click', () => lb.classList.remove('on'));
addEventListener('keydown', e => { if (e.key === 'Escape') lb.classList.remove('on'); });
