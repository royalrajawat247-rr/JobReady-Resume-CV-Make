const test = require('node:test');
const assert = require('node:assert/strict');
const utils = require('./jobready-utils');

test('THEME_SCENES cycles sequentially across all 3 Pure AMOLED 3D scenes', () => {
  assert.equal(utils.THEME_SCENES.length, 3);
  assert.equal(utils.nextThemeSceneIndex(0), 1);
  assert.equal(utils.nextThemeSceneIndex(1), 2);
  assert.equal(utils.nextThemeSceneIndex(2), 0);
  utils.THEME_SCENES.forEach((s) => {
    assert.equal(s.amoled, true);
    assert.equal(s.metaTheme, '#000000');
  });
});

test('clampGlowIntensity clamps 0..200 and defaults to 160', () => {
  assert.equal(utils.clampGlowIntensity(undefined), 160);
  assert.equal(utils.clampGlowIntensity(null), 160);
  assert.equal(utils.clampGlowIntensity(''), 160);
  assert.equal(utils.clampGlowIntensity('abc'), 160);
  assert.equal(utils.clampGlowIntensity(-20), 0);
  assert.equal(utils.clampGlowIntensity(260), 200);
  assert.equal(utils.clampGlowIntensity(160.4), 160);
});

test('computeCropDrawParams scales output coordinates proportionally', () => {
  const res = utils.computeCropDrawParams({
    imgW: 1000,
    imgH: 500,
    viewportSize: 260,
    zoom: 2,
    offsetX: 10,
    offsetY: -10,
    rotationDeg: 90,
    outputSize: 520
  });
  assert.equal(res.translateX, 280);
  assert.equal(res.translateY, 240);
  assert.ok(Math.abs(res.rotationRad - Math.PI / 2) < 1e-6);
  // rotated effW=500, effH=1000 => baseScale=max(260/500,260/1000)=0.52; zoom=2; ratio=2 => scale=2.08
  assert.ok(Math.abs(res.scale - 2.08) < 1e-6);
});

test('clamp constrains values between bounds', () => {
  assert.equal(utils.clamp(5, 1, 3), 3);
  assert.equal(utils.clamp(-2, 1, 3), 1);
  assert.equal(utils.clamp(2.5, 1, 3), 2.5);
});

test('normalizeHexColor validates 3-char and 6-char hex values', () => {
  assert.equal(utils.normalizeHexColor('#2563EB'), '#2563eb');
  assert.equal(utils.normalizeHexColor(' #f0a '), '#ff00aa');
  assert.equal(utils.normalizeHexColor('not-a-color'), '');
  assert.equal(utils.normalizeHexColor(''), '');
});

test('resolveTemplateAccent prioritizes cvAccent, then customAccent, then template default', () => {
  assert.equal(utils.resolveTemplateAccent('#2563eb', '#059669', '#e11d48'), '#e11d48');
  assert.equal(utils.resolveTemplateAccent('#2563eb', '#059669', ''), '#059669');
  assert.equal(utils.resolveTemplateAccent('#2563eb', '', ''), '#2563eb');
  assert.equal(utils.resolveTemplateAccent('#2563eb', 'bad', null), '#2563eb');
});

test('validateLinkedInUrl accepts valid LinkedIn profile URLs and rejects SSRF/invalid URLs', () => {
  const ok1 = utils.validateLinkedInUrl('https://www.linkedin.com/in/rahul-sharma-123a4b?trk=public');
  assert.equal(ok1.valid, true);
  assert.equal(ok1.normalizedUrl, 'https://www.linkedin.com/in/rahul-sharma-123a4b/');
  assert.equal(utils.formatSlugToName(ok1.slug), 'Rahul Sharma');

  const ok2 = utils.validateLinkedInUrl('linkedin.com/in/priya-verma');
  assert.equal(ok2.valid, true);
  assert.equal(ok2.normalizedUrl, 'https://www.linkedin.com/in/priya-verma/');

  assert.equal(utils.validateLinkedInUrl('http://127.0.0.1/in/test').valid, false);
  assert.equal(utils.validateLinkedInUrl('https://evil.com/in/test').valid, false);
  assert.equal(utils.validateLinkedInUrl('https://linkedin.com.evil.com/in/test').valid, false);
  assert.equal(utils.validateLinkedInUrl('https://www.linkedin.com/company/google').valid, false);
  assert.equal(utils.validateLinkedInUrl('javascript:alert(1)').valid, false);
});

test('isPublicIpAddress blocks loopback, private, link-local, and metadata IPs', () => {
  assert.equal(utils.isPublicIpAddress('127.0.0.1'), false);
  assert.equal(utils.isPublicIpAddress('10.0.0.5'), false);
  assert.equal(utils.isPublicIpAddress('169.254.169.254'), false);
  assert.equal(utils.isPublicIpAddress('192.168.1.10'), false);
  assert.equal(utils.isPublicIpAddress('172.16.0.1'), false);
  assert.equal(utils.isPublicIpAddress('::1'), false);
  assert.equal(utils.isPublicIpAddress('fe80::1'), false);
  assert.equal(utils.isPublicIpAddress('::ffff:127.0.0.1'), false);
  assert.equal(utils.isPublicIpAddress('108.174.10.10'), true);
});

test('parseLinkedInHtml extracts JSON-LD Person and OpenGraph profile metadata and detects authwall', () => {
  const sampleHtml = `
    <html><head>
      <title>Rahul Sharma - Senior Product Manager - Apex Labs | LinkedIn</title>
      <meta property="og:title" content="Rahul Sharma - Senior Product Manager - Apex Labs | LinkedIn">
      <meta property="og:description" content="Location: Bengaluru, India · Experience: Apex Labs · Education: IIT Delhi">
      <script type="application/ld+json">
        {"@context":"https://schema.org","@type":"Person","name":"Rahul Sharma","jobTitle":"Senior Product Manager","address":{"@type":"PostalAddress","addressLocality":"Bengaluru","addressCountry":"India"},"description":"Building scalable B2B SaaS products.","worksFor":[{"@type":"Organization","name":"Apex Labs","member":{"roleName":"Product Manager","startDate":"2021"}}],"alumniOf":[{"@type":"EducationalOrganization","name":"IIT Delhi"}],"knowsAbout":["Product Strategy","SQL"]}
      </script>
    </head></html>`;
  const parsed = utils.parseLinkedInHtml(sampleHtml, 'rahul-sharma');
  assert.equal(parsed.found, true);
  assert.equal(parsed.authwall, false);
  assert.equal(parsed.profile.name, 'Rahul Sharma');
  assert.equal(parsed.profile.title, 'Senior Product Manager');
  assert.equal(parsed.profile.addr, 'Bengaluru, India');
  assert.equal(parsed.profile.sum, 'Building scalable B2B SaaS products.');
  assert.equal(parsed.profile.exp, 'Product Manager – Apex Labs (2021)');
  assert.equal(parsed.profile.edu, 'IIT Delhi');
  assert.equal(parsed.profile.skills, 'Product Strategy, SQL');

  const wallHtml = '<html><head><title>Sign In | LinkedIn</title></head><body>/authwall</body></html>';
  const blocked = utils.parseLinkedInHtml(wallHtml, 'rahul-sharma');
  assert.equal(blocked.found, false);
  assert.equal(blocked.authwall, true);
});

test('parseLinkedInText extracts structured CV fields from pasted LinkedIn text', () => {
  const text = [
    'Priya Patel',
    'Senior Data Analyst at FinTech Corp',
    'Mumbai, Maharashtra, India',
    'About',
    'Experienced data analyst specializing in SQL and Tableau dashboards.',
    'Experience',
    'Senior Data Analyst – FinTech Corp (2022 - Present)',
    'Data Analyst – CloudMetrics (2019 - 2022)',
    'Education',
    'B.Sc Statistics – Mumbai University (2019)',
    'Skills',
    'SQL · Python · Tableau · Excel',
    'Languages',
    'English, Hindi, Gujarati'
  ].join('\n');
  const res = utils.parseLinkedInText(text, 'priya-patel');
  assert.equal(res.name, 'Priya Patel');
  assert.equal(res.title, 'Senior Data Analyst at FinTech Corp');
  assert.equal(res.addr, 'Mumbai, Maharashtra, India');
  assert.match(res.sum, /SQL and Tableau/);
  assert.match(res.exp, /FinTech Corp/);
  assert.match(res.edu, /Mumbai University/);
  assert.equal(res.skills, 'SQL, Python, Tableau, Excel');
  assert.equal(res.lang, 'English, Hindi, Gujarati');
});

test('getCharCountStatus returns accurate thresholds and status indicators', () => {
  const empty = utils.getCharCountStatus(0, 120, 350);
  assert.equal(empty.count, 0);
  assert.equal(empty.status, 'empty');
  assert.equal(empty.cls, '');

  const short = utils.getCharCountStatus(50, 120, 350);
  assert.equal(short.count, 50);
  assert.equal(short.status, 'short');
  assert.equal(short.cls, 'warn');

  const optimal = utils.getCharCountStatus(220, 120, 350);
  assert.equal(optimal.count, 220);
  assert.equal(optimal.status, 'optimal');
  assert.equal(optimal.cls, 'ok');

  const approaching = utils.getCharCountStatus(390, 120, 350);
  assert.equal(approaching.count, 390);
  assert.equal(approaching.status, 'approaching');
  assert.equal(approaching.cls, 'warn');

  const long = utils.getCharCountStatus(550, 120, 350);
  assert.equal(long.count, 550);
  assert.equal(long.status, 'long');
  assert.equal(long.cls, 'over');
});

test('extractJdSkills extracts target JD skills, identifies missing keywords, and avoids duplicates', () => {
  const jd = `
    Job Description:
    We are seeking a Full Stack Software Engineer.
    Requirements:
    - 3+ years experience with React, Node.js, and TypeScript.
    - Strong database skills in SQL and PostgreSQL.
    - Hands-on with Docker, AWS cloud deployments, and CI/CD pipelines.
    - Excellent Problem Solving, Agile team collaboration, and Unit Testing.
  `;
  const currentSkills = 'React, JavaScript, HTML, CSS';
  const result = utils.extractJdSkills(jd, currentSkills);

  assert.equal(result.matched.includes('React'), true);
  assert.equal(result.missing.includes('Node.js'), true);
  assert.equal(result.missing.includes('TypeScript'), true);
  assert.equal(result.missing.includes('SQL'), true);
  assert.equal(result.missing.includes('Docker'), true);
  assert.equal(result.missing.includes('AWS'), true);
  assert.equal(result.missing.includes('CI/CD'), true);
  assert.equal(result.missing.includes('Problem Solving'), true);
  assert.equal(result.missing.includes('Agile'), true);
  assert.equal(result.missing.includes('React'), false); // already present
  assert.ok(result.missing.length >= 6);

  // Empty JD check
  const emptyRes = utils.extractJdSkills('', 'React, SQL');
  assert.deepEqual(emptyRes, { missing: [], matched: [], totalKeywordsFound: 0 });
});

test('parseLinkedInText extracts email and phone alongside structured CV sections', () => {
  const text = [
    'Ananya Verma | ananya.verma@mail.in | +91 98765 43210',
    'Frontend Engineer',
    'Pune, India',
    'Summary',
    'React and TypeScript developer with 4 years building fast web apps.',
    'Skills',
    'React, TypeScript, CSS, Git',
    'Experience',
    'Frontend Engineer – WebCraft (2022–Present)'
  ].join('\n');
  const res = utils.parseLinkedInText(text);
  assert.equal(res.name, 'Ananya Verma');
  assert.equal(res.email, 'ananya.verma@mail.in');
  assert.equal(res.phone, '+91 98765 43210');
  assert.equal(res.title, 'Frontend Engineer');
  assert.equal(res.addr, 'Pune, India');
  assert.equal(res.skills, 'React, TypeScript, CSS, Git');
  assert.match(res.exp, /WebCraft/);
});

test('stripMediaFromCv removes photo, sign, and any embedded base64 data URIs', () => {
  const clean = utils.stripMediaFromCv({
    name: 'Test User',
    photo: 'data:image/jpeg;base64,/9j/4AAQSkZJRg==',
    sign: 'data:image/png;base64,iVBORw0KGgo=',
    rawPhoto: 'data:image/jpeg;base64,AAAA',
    customBlob: 'data:image/webp;base64,BBBB',
    skills: 'React, SQL'
  });
  assert.equal(clean.name, 'Test User');
  assert.equal(clean.skills, 'React, SQL');
  assert.equal('photo' in clean, false);
  assert.equal('sign' in clean, false);
  assert.equal('rawPhoto' in clean, false);
  assert.equal('customBlob' in clean, false);
});

test('analyzeAtsKeywords never returns dummy 100% without JD and computes real matched/missing keywords', () => {
  const cv = {
    name: 'Rohan Sharma',
    title: 'Software Engineer',
    email: 'rohan@example.com',
    phone: '9876543210',
    sum: 'Full-stack engineer with 4 years of experience building scalable React and Node.js applications.',
    skills: 'React, Node.js, JavaScript, SQL',
    exp: 'Software Engineer – TechCorp (2021–2025)',
    edu: 'B.Tech CS – DTU (2021)',
    lang: 'English, Hindi'
  };

  const noJd = utils.analyzeAtsKeywords(cv, '');
  assert.equal(noJd.hasJd, false);
  assert.equal(noJd.structuralScore, 100);
  assert.ok(noJd.score < 100, 'Score without JD should not be a dummy 100%');

  const withJd = utils.analyzeAtsKeywords(cv, 'Seeking Software Engineer skilled in React, Node.js, Docker, Kubernetes, AWS, and PostgreSQL.');
  assert.equal(withJd.hasJd, true);
  assert.equal(withJd.matched.includes('React'), true);
  assert.equal(withJd.matched.includes('Node.js'), true);
  assert.equal(withJd.missing.includes('Docker'), true);
  assert.equal(withJd.missing.includes('Kubernetes'), true);
  assert.equal(withJd.missing.includes('AWS'), true);
  assert.equal(withJd.missing.includes('PostgreSQL'), true);
  assert.ok(withJd.score < 85 && withJd.score > 0);
});

test('resolveRouteView maps known routes and returns notfound for unknown paths or hashes', () => {
  assert.equal(utils.resolveRouteView('/', ''), 'home');
  assert.equal(utils.resolveRouteView('/index.html', ''), 'home');
  assert.equal(utils.resolveRouteView('/', '#templates'), 'tpl');
  assert.equal(utils.resolveRouteView('/', '#settings'), 'settings');
  assert.equal(utils.resolveRouteView('/', '#hub'), 'hub');
  assert.equal(utils.resolveRouteView('/does-not-exist', ''), 'notfound');
  assert.equal(utils.resolveRouteView('/', '#unknown-page'), 'notfound');
});

test('trackEvent safely no-ops without gtag and forwards events when gtag exists', () => {
  const original = globalThis.gtag;
  delete globalThis.gtag;
  assert.equal(utils.trackEvent('pdf_download', { tpl: 'classic' }), false);

  const calls = [];
  globalThis.gtag = (type, name, params) => calls.push({ type, name, params });
  assert.equal(utils.trackEvent('pdf_download', { tpl: 'classic' }), true);
  assert.equal(calls.length, 1);
  assert.equal(calls[0].type, 'event');
  assert.equal(calls[0].name, 'pdf_download');
  assert.equal(calls[0].params.tpl, 'classic');

  if (original === undefined) delete globalThis.gtag;
  else globalThis.gtag = original;
});

