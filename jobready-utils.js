(function(root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.JobReadyUtils = factory();
  }
}(typeof globalThis !== 'undefined' ? globalThis : this, function() {
  const THEME_SCENES = [
    {
      id: 'amoled-brahmand',
      amoled: true,
      scene: 'brahmand',
      metaTheme: '#000000',
      labelEn: 'Rotating Brahmand (Cosmic 3D)',
      labelHi: 'रोटेटिंग ब्रह्मांड (कॉस्मिक 3D)'
    },
    {
      id: 'amoled-leaves',
      amoled: true,
      scene: 'leaves',
      metaTheme: '#000000',
      labelEn: 'Emerald & Gold 3D Falling Leaves',
      labelHi: 'एमराल्ड और गोल्ड 3D गिरते पत्ते'
    },
    {
      id: 'amoled-prism',
      amoled: true,
      scene: 'prism',
      metaTheme: '#000000',
      labelEn: 'Cyber Grid 3D',
      labelHi: 'साइबर ग्रिड 3D'
    }
  ];

  function nextThemeSceneIndex(curIdx) {
    const n = Number.isFinite(curIdx) ? Math.trunc(curIdx) : 0;
    return ((n % THEME_SCENES.length) + THEME_SCENES.length + 1) % THEME_SCENES.length;
  }

  function clampGlowIntensity(val) {
    if (val === '' || val === null || val === undefined) return 100;
    const n = Number(val);
    if (!Number.isFinite(n)) return 100;
    return Math.round(Math.min(200, Math.max(0, n)));
  }

  function clamp(val, min, max) {
    return Math.min(max, Math.max(min, val));
  }

  function normalizeHexColor(val) {
    if (typeof val !== 'string') return '';
    const trimmed = val.trim();
    if (/^#[0-9a-fA-F]{6}$/.test(trimmed)) return trimmed.toLowerCase();
    if (/^#[0-9a-fA-F]{3}$/.test(trimmed)) {
      const r = trimmed[1], g = trimmed[2], b = trimmed[3];
      return ('#' + r + r + g + g + b + b).toLowerCase();
    }
    return '';
  }

  function resolveTemplateAccent(templateDefault, globalCustomAccent, cvAccent) {
    return normalizeHexColor(cvAccent) || normalizeHexColor(globalCustomAccent) || normalizeHexColor(templateDefault) || '#2563eb';
  }

  function computeCropDrawParams(opts) {
    const imgW = Math.max(1, Number(opts.imgW) || 1);
    const imgH = Math.max(1, Number(opts.imgH) || 1);
    const viewportSize = Math.max(1, Number(opts.viewportSize) || 260);
    const zoom = clamp(Number(opts.zoom) || 1, 1, 4);
    const offsetX = Number(opts.offsetX) || 0;
    const offsetY = Number(opts.offsetY) || 0;
    const rotDeg = (((Number(opts.rotationDeg) || 0) % 360) + 360) % 360;
    const outputSize = Math.max(1, Number(opts.outputSize) || viewportSize);
    const ratio = outputSize / viewportSize;

    const rotSwapped = rotDeg === 90 || rotDeg === 270;
    const effW = rotSwapped ? imgH : imgW;
    const effH = rotSwapped ? imgW : imgH;

    const baseScale = Math.max(viewportSize / effW, viewportSize / effH);
    const totalScale = baseScale * zoom * ratio;

    return {
      translateX: (viewportSize / 2 + offsetX) * ratio,
      translateY: (viewportSize / 2 + offsetY) * ratio,
      scale: totalScale,
      rotationRad: (rotDeg * Math.PI) / 180
    };
  }

  function decodeHtmlEntities(str) {
    if (typeof str !== 'string') return '';
    return str
      .replace(/&amp;/g, '&')
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&quot;/g, '"')
      .replace(/&#39;|&#x27;|&apos;/gi, "'")
      .replace(/&ndash;/g, '–')
      .replace(/&mdash;/g, '—')
      .replace(/&nbsp;/g, ' ')
      .replace(/&#(\d+);/g, function(_, num) {
        const code = Number(num);
        return code >= 32 && code <= 0x10ffff ? String.fromCodePoint(code) : '';
      })
      .replace(/&#x([0-9a-fA-F]+);/g, function(_, hex) {
        const code = parseInt(hex, 16);
        return code >= 32 && code <= 0x10ffff ? String.fromCodePoint(code) : '';
      })
      .replace(/\s+/g, ' ')
      .trim();
  }

  function formatSlugToName(slug) {
    if (typeof slug !== 'string') return '';
    const cleaned = decodeURIComponent(slug.trim())
      .replace(/-[0-9a-f]{6,}$/i, '')
      .replace(/-\d+$/, '');
    const parts = cleaned.split(/[-_]+/).filter(Boolean);
    if (!parts.length) return '';
    return parts
      .map(function(w) {
        return w.charAt(0).toUpperCase() + w.slice(1).toLowerCase();
      })
      .join(' ');
  }

  function validateLinkedInUrl(rawUrl) {
    if (typeof rawUrl !== 'string') {
      return { valid: false, error: 'Please enter a LinkedIn profile URL.' };
    }
    let trimmed = rawUrl.trim();
    if (!trimmed || trimmed.length > 500) {
      return { valid: false, error: 'Please enter a valid LinkedIn profile URL.' };
    }
    if (!/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(trimmed)) {
      if (/^([a-z0-9-]+\.)?linkedin\.com\//i.test(trimmed)) {
        trimmed = 'https://' + trimmed;
      } else {
        return { valid: false, error: 'URL must be a linkedin.com/in/... profile link.' };
      }
    }
    let parsed;
    try {
      parsed = new URL(trimmed);
    } catch (_) {
      return { valid: false, error: 'Invalid URL format.' };
    }
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      return { valid: false, error: 'Only https:// LinkedIn URLs are supported.' };
    }
    if (parsed.username || parsed.password) {
      return { valid: false, error: 'Invalid LinkedIn profile URL.' };
    }
    const host = parsed.hostname.toLowerCase();
    if (!/^([a-z0-9-]+\.)?linkedin\.com$/.test(host)) {
      return { valid: false, error: 'Host must be linkedin.com (e.g. https://www.linkedin.com/in/username).' };
    }
    const m = parsed.pathname.match(/^\/in\/([a-zA-Z0-9%._-]{2,120})\/?$/);
    if (!m) {
      return { valid: false, error: 'Please use a personal profile URL like linkedin.com/in/your-name.' };
    }
    const slug = m[1];
    const normalizedHost = host === 'linkedin.com' ? 'www.linkedin.com' : host;
    return {
      valid: true,
      slug: slug,
      normalizedUrl: 'https://' + normalizedHost + '/in/' + slug + '/'
    };
  }

  function isPublicIpAddress(ip) {
    if (typeof ip !== 'string' || !ip.trim()) return false;
    let addr = ip.trim().toLowerCase();
    if (addr.startsWith('::ffff:')) {
      addr = addr.slice(7);
    }
    // IPv4 check
    const v4 = addr.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
    if (v4) {
      const oct = [Number(v4[1]), Number(v4[2]), Number(v4[3]), Number(v4[4])];
      if (oct.some(function(n) { return n < 0 || n > 255; })) return false;
      const a = oct[0], b = oct[1];
      if (a === 0 || a === 10 || a === 127) return false;
      if (a === 100 && b >= 64 && b <= 127) return false;
      if (a === 169 && b === 254) return false;
      if (a === 172 && b >= 16 && b <= 31) return false;
      if (a === 192 && b === 0) return false;
      if (a === 192 && b === 168) return false;
      if (a === 198 && (b === 18 || b === 19)) return false;
      if (a === 198 && b === 51 && oct[2] === 100) return false;
      if (a === 203 && b === 0 && oct[2] === 113) return false;
      if (a >= 224) return false;
      return true;
    }
    // IPv6 basic blocked ranges
    if (addr === '::' || addr === '::1') return false;
    if (/^(fc|fd)[0-9a-f]{2}:/i.test(addr)) return false;
    if (/^fe[89ab][0-9a-f]:/i.test(addr)) return false;
    if (/^ff[0-9a-f]{2}:/i.test(addr)) return false;
    return /^[0-9a-f:]+$/i.test(addr);
  }

  function extractMetaTag(html, key) {
    const metaTags = html.match(/<meta\b[^>]*>/gi) || [];
    for (let i = 0; i < metaTags.length; i++) {
      const tag = metaTags[i];
      const propMatch = tag.match(/\b(?:property|name)\s*=\s*["']([^"']+)["']/i);
      if (propMatch && propMatch[1].toLowerCase() === key.toLowerCase()) {
        const contentMatch = tag.match(/\bcontent\s*=\s*["']([^"']*)["']/i);
        if (contentMatch) return decodeHtmlEntities(contentMatch[1]);
      }
    }
    return '';
  }

  function parseLinkedInHtml(html, slug) {
    const empty = { name: '', title: '', addr: '', sum: '', exp: '', edu: '', skills: '', lang: '' };
    if (typeof html !== 'string' || !html.trim()) {
      return { found: false, authwall: true, profile: empty };
    }

    const profile = Object.assign({}, empty);
    let foundPersonJsonLd = false;

    const ldMatches = html.match(/<script\b[^>]*type\s*=\s*["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi) || [];
    for (let i = 0; i < ldMatches.length; i++) {
      const bodyMatch = ldMatches[i].match(/>([\s\S]*?)<\/script>/i);
      if (!bodyMatch) continue;
      try {
        const parsed = JSON.parse(bodyMatch[1]);
        const nodes = Array.isArray(parsed)
          ? parsed
          : (Array.isArray(parsed['@graph']) ? parsed['@graph'] : [parsed]);
        const person = nodes.find(function(n) {
          if (!n || typeof n !== 'object') return false;
          const t = n['@type'];
          return t === 'Person' || (Array.isArray(t) && t.includes('Person'));
        });
        if (person) {
          foundPersonJsonLd = true;
          if (typeof person.name === 'string') profile.name = decodeHtmlEntities(person.name);
          if (Array.isArray(person.jobTitle)) {
            profile.title = decodeHtmlEntities(person.jobTitle.filter(Boolean).join(' • '));
          } else if (typeof person.jobTitle === 'string') {
            profile.title = decodeHtmlEntities(person.jobTitle);
          }
          if (person.address && typeof person.address === 'object') {
            const addrParts = [
              person.address.addressLocality,
              person.address.addressRegion,
              person.address.addressCountry
            ].filter(function(v) { return typeof v === 'string' && v.trim(); });
            if (addrParts.length) profile.addr = decodeHtmlEntities(addrParts.join(', '));
          }
          if (typeof person.description === 'string') {
            profile.sum = decodeHtmlEntities(person.description);
          }
          if (person.worksFor) {
            const works = Array.isArray(person.worksFor) ? person.worksFor : [person.worksFor];
            const expLines = works.map(function(w) {
              if (!w) return '';
              if (typeof w === 'string') return decodeHtmlEntities(w);
              const org = decodeHtmlEntities(w.name || '');
              const role = w.member && w.member.roleName ? decodeHtmlEntities(w.member.roleName) : '';
              const dates = [w.member && w.member.startDate, w.member && w.member.endDate]
                .filter(Boolean)
                .map(function(d) { return String(d).slice(0, 4); })
                .join('–');
              const base = role && org ? (role + ' – ' + org) : (org || role);
              return dates && base ? (base + ' (' + dates + ')') : base;
            }).filter(Boolean);
            if (expLines.length) profile.exp = expLines.join('\n');
          }
          if (person.alumniOf) {
            const schools = Array.isArray(person.alumniOf) ? person.alumniOf : [person.alumniOf];
            const eduLines = schools.map(function(s) {
              if (!s) return '';
              if (typeof s === 'string') return decodeHtmlEntities(s);
              const schoolName = decodeHtmlEntities(s.name || '');
              const years = [s.member && s.member.startDate, s.member && s.member.endDate]
                .filter(Boolean)
                .map(function(d) { return String(d).slice(0, 4); })
                .join('–');
              return years && schoolName ? (schoolName + ' (' + years + ')') : schoolName;
            }).filter(Boolean);
            if (eduLines.length) profile.edu = eduLines.join('\n');
          }
          if (person.knowsAbout) {
            const sk = Array.isArray(person.knowsAbout) ? person.knowsAbout : [person.knowsAbout];
            profile.skills = sk
              .map(function(item) { return typeof item === 'string' ? decodeHtmlEntities(item) : decodeHtmlEntities((item && item.name) || ''); })
              .filter(Boolean)
              .join(', ');
          }
        }
      } catch (_) {
        // Ignore malformed JSON-LD blocks
      }
    }

    const ogTitle = extractMetaTag(html, 'og:title');
    const ogDesc = extractMetaTag(html, 'og:description') || extractMetaTag(html, 'description');
    const titleTagMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
    const docTitle = titleTagMatch ? decodeHtmlEntities(titleTagMatch[1]) : '';
    const titleText = ogTitle || docTitle;

    const isLoginTitle = /^(sign in|sign up|log in|linkedin login|join linkedin)/i.test(titleText) ||
      /^linkedin(\s*\|\s*log in|\s*$)/i.test(titleText);
    const hasAuthwallMarkers = /\/authwall|uas\/login|checkpoint\/challenge|auth_wall/i.test(html) && !foundPersonJsonLd && isLoginTitle;

    if (titleText && !isLoginTitle) {
      const cleanedTitle = titleText.replace(/\s*\|\s*LinkedIn\s*$/i, '').trim();
      const parts = cleanedTitle.split(/\s+[–-]\s+/);
      if (!profile.name && parts[0]) profile.name = parts[0].trim();
      if (!profile.title && parts.length >= 2) {
        profile.title = parts.slice(1).join(' • ').trim();
      }
    }

    if (ogDesc && !isLoginTitle) {
      const locMatch = ogDesc.match(/\bLocation:\s*([^·•|\n]+)/i);
      if (locMatch && !profile.addr) profile.addr = locMatch[1].trim();
      const expMatch = ogDesc.match(/\bExperience:\s*([^·•\n]+?)(?=\s*(?:·|•|Education:|Location:|View\s))/i);
      if (expMatch && !profile.exp) profile.exp = expMatch[1].trim();
      const eduMatch = ogDesc.match(/\bEducation:\s*([^·•\n]+?)(?=\s*(?:·|•|Location:|View\s))/i);
      if (eduMatch && !profile.edu) profile.edu = eduMatch[1].trim();
      if (!profile.sum) {
        const cleanedSummary = ogDesc
          .replace(/View\s+[^’']+['’]s profile on LinkedIn[^.]*\./gi, '')
          .replace(/LinkedIn is the world['’]s largest business network[^.]*\./gi, '')
          .replace(/\b(?:Location|Experience|Education):\s*[^·•\n]+(?:·|•)?/gi, '')
          .trim();
        if (cleanedSummary.length >= 16) profile.sum = cleanedSummary;
      }
    }

    const hasUsableData = Boolean(
      (profile.name && profile.name.toLowerCase() !== 'linkedin') ||
      profile.title ||
      profile.sum ||
      profile.exp ||
      profile.edu
    );

    if (!hasUsableData || hasAuthwallMarkers) {
      return { found: false, authwall: true, profile: empty };
    }
    if (!profile.name && slug) {
      profile.name = formatSlugToName(slug);
    }
    return { found: true, authwall: false, profile: profile };
  }

  function parseLinkedInText(rawText, slug) {
    const empty = { name: '', title: '', email: '', phone: '', addr: '', sum: '', exp: '', edu: '', skills: '', lang: '' };
    if (typeof rawText !== 'string' || !rawText.trim()) return empty;

    const emailMatch = rawText.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/);
    const phoneMatch = rawText.match(/(?:\+?\d{1,3}[\s.-]?)?(?:\(?\d{2,5}\)?[\s.-]?)?\d{3,5}[\s.-]?\d{3,5}/g);
    let extractedPhone = '';
    if (phoneMatch) {
      for (let i = 0; i < phoneMatch.length; i++) {
        const digits = phoneMatch[i].replace(/\D/g, '');
        if (digits.length >= 10 && digits.length <= 13) {
          extractedPhone = phoneMatch[i].trim();
          break;
        }
      }
    }

    const noiseRe = /^(connect|message|follow|more|show all.*|see all.*|\d+\+?\s*(connections|followers)|contact info|open to work|highlights|activity)$/i;
    const lines = rawText
      .split(/\r?\n/)
      .map(function(l) { return l.trim(); })
      .filter(function(l) { return l && !noiseRe.test(l); });

    if (!lines.length) return empty;

    const secAliases = {
      about: 'sum',
      summary: 'sum',
      'professional summary': 'sum',
      profile: 'sum',
      objective: 'sum',
      experience: 'exp',
      'work experience': 'exp',
      employment: 'exp',
      education: 'edu',
      academics: 'edu',
      skills: 'skills',
      'top skills': 'skills',
      'technical skills': 'skills',
      'key skills': 'skills',
      languages: 'lang'
    };

    const buckets = { header: [], sum: [], exp: [], edu: [], skills: [], lang: [] };
    let cur = 'header';
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      const low = line.toLowerCase().replace(/[:]+$/, '').trim();
      if (secAliases[low]) {
        cur = secAliases[low];
        continue;
      }
      // Handle inline labeled lines like "Email: foo@bar.com" or "Skills: React, Node"
      const inlineMatch = line.match(/^(name|full name|title|role|job title|email|phone|mobile|location|address|city|summary|about|skills|languages)\s*:\s*(.+)$/i);
      if (inlineMatch) {
        const key = inlineMatch[1].toLowerCase();
        const val = inlineMatch[2].trim();
        if (key === 'name' || key === 'full name') buckets.header.unshift(val);
        else if (key === 'title' || key === 'role' || key === 'job title') buckets.header.push(val);
        else if (key === 'location' || key === 'address' || key === 'city') buckets.addrHint = val;
        else if (key === 'summary' || key === 'about') buckets.sum.push(val);
        else if (key === 'skills') buckets.skills.push(val);
        else if (key === 'languages') buckets.lang.push(val);
        continue;
      }
      buckets[cur].push(line);
    }

    const out = Object.assign({}, empty);
    if (emailMatch) out.email = emailMatch[0].trim();
    if (extractedPhone) out.phone = extractedPhone;

    const cleanHeader = buckets.header
      .map(function(l) {
        return l
          .replace(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g, '')
          .replace(/(?:\+?\d{1,3}[\s.-]?)?(?:\(?\d{2,5}\)?[\s.-]?)?\d{3,5}[\s.-]?\d{3,5}/g, function(m) {
            const d = m.replace(/\D/g, '');
            return (d.length >= 10 && d.length <= 13) ? '' : m;
          })
          .replace(/^[\s|•·,–-]+|[\s|•·,–-]+$/g, '')
          .trim();
      })
      .filter(Boolean);

    if (cleanHeader.length) {
      out.name = cleanHeader[0];
      if (cleanHeader.length >= 2) out.title = cleanHeader[1];
      if (cleanHeader.length >= 3) out.addr = cleanHeader[2];
    }
    if (buckets.addrHint && !out.addr) out.addr = buckets.addrHint;
    if (!out.name && slug) out.name = formatSlugToName(slug);
    if (buckets.sum.length) out.sum = buckets.sum.join(' ');
    if (buckets.exp.length) out.exp = buckets.exp.join('\n');
    if (buckets.edu.length) out.edu = buckets.edu.join('\n');
    if (buckets.skills.length) {
      out.skills = buckets.skills
        .join(', ')
        .split(/[,·•|]+/)
        .map(function(s) { return s.trim(); })
        .filter(Boolean)
        .join(', ');
    }
    if (buckets.lang.length) {
      out.lang = buckets.lang
        .join(', ')
        .split(/[,·•|]+/)
        .map(function(s) { return s.trim(); })
        .filter(Boolean)
        .join(', ');
    }
    return out;
  }

  function getCharCountStatus(len, minRec, maxRec) {
    const n = typeof len === 'number' && !isNaN(len) ? Math.max(0, Math.trunc(len)) : 0;
    const min = typeof minRec === 'number' && !isNaN(minRec) ? minRec : 120;
    const max = typeof maxRec === 'number' && !isNaN(maxRec) ? maxRec : 350;

    if (n === 0) {
      return { count: 0, status: 'empty', cls: '' };
    }
    if (n < min) {
      return { count: n, status: 'short', cls: 'warn' };
    }
    if (n <= max) {
      return { count: n, status: 'optimal', cls: 'ok' };
    }
    if (n <= Math.round(max * 1.25)) {
      return { count: n, status: 'approaching', cls: 'warn' };
    }
    return { count: n, status: 'long', cls: 'over' };
  }

  const DEFAULT_SKILL_PATTERNS = [
    'React', 'React.js', 'Node.js', 'TypeScript', 'JavaScript', 'Python', 'Java', 'C++', 'C#', '.NET',
    'Go', 'Golang', 'Rust', 'PHP', 'Ruby', 'SQL', 'PostgreSQL', 'MySQL', 'MongoDB', 'Redis',
    'AWS', 'Azure', 'GCP', 'Docker', 'Kubernetes', 'Git', 'GitHub', 'REST APIs', 'GraphQL',
    'Microservices', 'CI/CD', 'Linux', 'HTML', 'CSS', 'Tailwind CSS', 'Bootstrap', 'Next.js',
    'Redux', 'Unit Testing', 'Jest', 'Agile', 'Scrum', 'DevOps', 'Kafka', 'Elasticsearch',
    'Machine Learning', 'Deep Learning', 'Data Analysis', 'Data Modeling', 'Power BI', 'Tableau',
    'Excel', 'Advanced Excel', 'Pandas', 'NumPy', 'ETL', 'Statistics', 'BigQuery', 'Snowflake',
    'B2B Sales', 'Lead Generation', 'CRM', 'Salesforce', 'HubSpot', 'Negotiation', 'Account Management',
    'Cold Calling', 'Digital Marketing', 'SEO', 'SEM', 'Content Strategy', 'Business Development',
    'Market Research', 'Customer Service',
    'Tally', 'Tally Prime', 'GST', 'TDS', 'Bookkeeping', 'Financial Analysis', 'Auditing',
    'Accounts Payable', 'Accounts Receivable', 'Payroll', 'Taxation', 'MIS Reporting',
    'Data Entry', 'Typing', 'Billing', 'Filing', 'Office Administration',
    'Figma', 'Adobe XD', 'Photoshop', 'Illustrator', 'UI/UX Design', 'Wireframing', 'Prototyping',
    'Design Systems', 'User Research', 'Product Strategy', 'Roadmapping',
    'Project Management', 'Team Leadership', 'Operations Management', 'Process Optimization',
    'Communication', 'Problem Solving', 'Time Management', 'Critical Thinking', 'Risk Assessment'
  ];

  function extractJdSkills(jdText, currentSkills, extraSkills) {
    if (typeof jdText !== 'string' || !jdText.trim()) {
      return { missing: [], matched: [], totalKeywordsFound: 0 };
    }

    const text = jdText;
    const curList = Array.isArray(currentSkills)
      ? currentSkills
      : (typeof currentSkills === 'string' ? currentSkills.split(/[,·•|\n]+/) : []);
    const curSet = new Set(curList.map(function(s) {
      return String(s || '').trim().toLowerCase();
    }).filter(Boolean));

    const candidateSet = new Set(DEFAULT_SKILL_PATTERNS);
    if (Array.isArray(extraSkills)) {
      extraSkills.forEach(function(s) {
        if (typeof s === 'string' && s.trim()) candidateSet.add(s.trim());
      });
    } else if (extraSkills && typeof extraSkills === 'object') {
      Object.keys(extraSkills).forEach(function(k) {
        const arr = extraSkills[k];
        if (Array.isArray(arr)) {
          arr.forEach(function(s) {
            if (typeof s === 'string' && s.trim()) candidateSet.add(s.trim());
          });
        }
      });
    }

    const missingMap = {};
    const matchedMap = {};

    candidateSet.forEach(function(skill) {
      const escaped = skill.replace(/[-/\\^$*+?.()|[\]{}]/g, '\\$&');
      const re = new RegExp('(^|[^a-zA-Z0-9_])' + escaped + '(?=[^a-zA-Z0-9_]|$)', 'gi');
      const matches = text.match(re);
      if (matches && matches.length) {
        const count = matches.length;
        const skillLower = skill.toLowerCase();
        let isPresent = false;
        curSet.forEach(function(cs) {
          if (cs === skillLower || cs.includes(skillLower) || skillLower.includes(cs)) {
            isPresent = true;
          }
        });

        if (isPresent) {
          matchedMap[skill] = count;
        } else {
          missingMap[skill] = count;
        }
      }
    });

    const missing = Object.keys(missingMap).sort(function(a, b) {
      return missingMap[b] - missingMap[a] || a.localeCompare(b);
    });
    const matched = Object.keys(matchedMap).sort(function(a, b) {
      return matchedMap[b] - matchedMap[a] || a.localeCompare(b);
    });

    return {
      missing: missing,
      matched: matched,
      totalKeywordsFound: missing.length + matched.length
    };
  }

  function stripMediaFromCv(cv) {
    const src = (cv && typeof cv === 'object') ? cv : {};
    const out = {};
    Object.keys(src).forEach(function(key) {
      if (key === 'photo' || key === 'sign' || key === 'rawPhoto') return;
      const val = src[key];
      if (typeof val === 'string' && /^\s*data:(image|audio|video)\//i.test(val)) return;
      out[key] = val;
    });
    return out;
  }

  const ATS_STOP_WORDS = new Set([
    'the', 'and', 'for', 'with', 'you', 'your', 'our', 'are', 'will', 'this', 'that', 'from',
    'have', 'has', 'was', 'not', 'but', 'all', 'can', 'job', 'work', 'team', 'role', 'years',
    'year', 'good', 'must', 'should', 'using', 'use', 'new', 'able', 'who', 'what', 'when',
    'where', 'why', 'how', 'into', 'about', 'more', 'also', 'their', 'they', 'them', 'been',
    'being', 'over', 'other', 'such', 'than', 'then', 'well', 'very', 'just', 'like', 'make',
    'high', 'strong', 'stronger', 'experience', 'experienced', 'looking', 'seeking', 'join',
    'requirements', 'required', 'preferred', 'responsibilities', 'description', 'candidate',
    'ability', 'skills', 'skill', 'knowledge', 'understanding', 'working', 'hands', 'plus',
    'etc', 'including', 'across', 'within', 'both', 'help', 'build', 'develop', 'need', 'needs',
    'company', 'business', 'position', 'apply', 'full', 'time', 'part', 'remote', 'hybrid',
    'days', 'week', 'month', 'great', 'best', 'ideal', 'minimum', 'maximum', 'degree'
  ]);

  function analyzeAtsKeywords(cv, jdText) {
    const src = (cv && typeof cv === 'object') ? cv : {};
    const skillsArr = String(src.skills || '').split(/[,·•|\n]+/).map(function(s) { return s.trim(); }).filter(Boolean);
    const expLines = String(src.exp || '').split(/\r?\n/).map(function(s) { return s.trim(); }).filter(Boolean);
    const eduLines = String(src.edu || '').split(/\r?\n/).map(function(s) { return s.trim(); }).filter(Boolean);

    const structuralChecks = [
      { id: 'contact', pts: 20, ok: Boolean(String(src.name || '').trim() && String(src.email || '').trim() && String(src.phone || '').trim()) },
      { id: 'summary', pts: 20, ok: Boolean(String(src.title || '').trim() && String(src.sum || '').trim().length >= 40) },
      { id: 'skills', pts: 20, ok: skillsArr.length >= 4 },
      { id: 'experience', pts: 25, ok: expLines.length >= 1 && expLines.some(function(l) { return l.includes('–') || l.includes('-') || /\d{4}/.test(l); }) },
      { id: 'education', pts: 15, ok: eduLines.length >= 1 && Boolean(String(src.lang || '').trim()) }
    ];
    const structuralScore = structuralChecks.reduce(function(sum, c) { return sum + (c.ok ? c.pts : 0); }, 0);

    const cleanJd = typeof jdText === 'string' ? jdText.trim() : '';
    if (!cleanJd) {
      // Never return a blind dummy 100% without JD keyword verification
      const capped = Math.min(85, Math.round(structuralScore * 0.85));
      return {
        hasJd: false,
        structuralScore: structuralScore,
        keywordScore: 0,
        score: capped,
        matched: [],
        missing: [],
        total: 0,
        structuralChecks: structuralChecks
      };
    }

    const resumeText = [
      src.name, src.title, src.sum, src.skills, src.exp, src.edu, src.lang
    ].filter(Boolean).join(' ').toLowerCase();

    const matchedSet = new Set();
    const missingSet = new Set();

    // 1. Check canonical skill patterns first (handles C++, Node.js, CI/CD, React, etc.)
    DEFAULT_SKILL_PATTERNS.forEach(function(skill) {
      const escaped = skill.replace(/[-/\\^$*+?.()|[\]{}]/g, '\\$&');
      const re = new RegExp('(^|[^a-zA-Z0-9_])' + escaped + '(?=[^a-zA-Z0-9_]|$)', 'i');
      if (re.test(cleanJd)) {
        if (re.test(resumeText)) matchedSet.add(skill);
        else missingSet.add(skill);
      }
    });

    // 2. Extract frequent non-stopword JD keywords (3+ chars)
    const tokens = cleanJd.match(/[a-zA-Z][a-zA-Z0-9+#.-]{2,}/g) || [];
    const freq = {};
    const displayMap = {};
    tokens.forEach(function(tok) {
      const cleaned = tok.replace(/^[.-]+|[.,;:!?-]+$/g, '');
      const low = cleaned.toLowerCase();
      if (low.length < 3 || ATS_STOP_WORDS.has(low)) return;
      freq[low] = (freq[low] || 0) + 1;
      if (!displayMap[low]) displayMap[low] = cleaned;
    });

    const alreadyLower = new Set();
    matchedSet.forEach(function(s) { alreadyLower.add(s.toLowerCase()); });
    missingSet.forEach(function(s) { alreadyLower.add(s.toLowerCase()); });

    const topTokens = Object.keys(freq)
      .sort(function(a, b) { return freq[b] - freq[a] || a.localeCompare(b); })
      .slice(0, 20);

    topTokens.forEach(function(low) {
      if (alreadyLower.has(low)) return;
      // Skip if already covered as a token inside a canonical skill
      let covered = false;
      alreadyLower.forEach(function(existing) {
        if (existing.includes(low) || low.includes(existing)) covered = true;
      });
      if (covered) return;
      const escaped = low.replace(/[-/\\^$*+?.()|[\]{}]/g, '\\$&');
      const re = new RegExp('(^|[^a-zA-Z0-9_])' + escaped + '(?=[^a-zA-Z0-9_]|$)', 'i');
      if (re.test(resumeText)) matchedSet.add(displayMap[low]);
      else missingSet.add(displayMap[low]);
    });

    const matched = Array.from(matchedSet);
    const missing = Array.from(missingSet);
    const total = matched.length + missing.length;
    const keywordScore = total > 0 ? Math.round((matched.length / total) * 100) : 0;
    const score = total > 0 ? Math.round(structuralScore * 0.4 + keywordScore * 0.6) : Math.min(85, Math.round(structuralScore * 0.85));

    return {
      hasJd: total > 0,
      structuralScore: structuralScore,
      keywordScore: keywordScore,
      score: score,
      matched: matched,
      missing: missing,
      total: total,
      structuralChecks: structuralChecks
    };
  }

  const KNOWN_ROUTES = {
    '': 'home',
    '/': 'home',
    '/index.html': 'home',
    'home': 'home',
    'tpl': 'tpl',
    'templates': 'tpl',
    'files': 'files',
    'hub': 'hub',
    'settings': 'settings',
    'form': 'form'
  };

  function resolveRouteView(pathname, hash) {
    const cleanHash = String(hash || '').replace(/^#\/?/, '').trim().toLowerCase();
    if (cleanHash) {
      if (Object.prototype.hasOwnProperty.call(KNOWN_ROUTES, cleanHash)) {
        return KNOWN_ROUTES[cleanHash];
      }
      return 'notfound';
    }
    const cleanPath = String(pathname || '/').replace(/\/+$/, '').toLowerCase() || '/';
    if (Object.prototype.hasOwnProperty.call(KNOWN_ROUTES, cleanPath)) {
      return KNOWN_ROUTES[cleanPath];
    }
    const stripped = cleanPath.replace(/^\/+/, '');
    if (Object.prototype.hasOwnProperty.call(KNOWN_ROUTES, stripped)) {
      return KNOWN_ROUTES[stripped];
    }
    return 'notfound';
  }

  function trackEvent(name, params) {
    const eventName = String(name || '').trim();
    if (!eventName) return false;
    try {
      const g = (typeof globalThis !== 'undefined' && typeof globalThis.gtag === 'function')
        ? globalThis.gtag
        : null;
      if (g) {
        g('event', eventName, params && typeof params === 'object' ? params : {});
        return true;
      }
    } catch (_) {}
    return false;
  }

  return {
    THEME_SCENES,
    nextThemeSceneIndex,
    clampGlowIntensity,
    clamp,
    normalizeHexColor,
    resolveTemplateAccent,
    computeCropDrawParams,
    decodeHtmlEntities,
    formatSlugToName,
    validateLinkedInUrl,
    isPublicIpAddress,
    parseLinkedInHtml,
    parseLinkedInText,
    getCharCountStatus,
    extractJdSkills,
    stripMediaFromCv,
    analyzeAtsKeywords,
    resolveRouteView,
    trackEvent,
    DEFAULT_SKILL_PATTERNS
  };
}));
