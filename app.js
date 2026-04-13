// =============================================
// PROJECT CONTEXT (from ChatGPT data)
// =============================================
const PROJECT_CONTEXT = `
You are an AI assistant for the "Study in Japan for Africa" project, officially known as the "Study in Japan Global Network Project (Sub-Saharan Africa Regional Office)", operated by Akita University under MEXT funding.

KEY PROJECT FACTS:
- Website: studyinjapanforafrica.com
- Mission: Connect Sub-Saharan African students with Japanese universities
- Key partner organizations: JAAN, JICA, JSPS Nairobi, JETRO, Japan Foundation, Japanese Embassies in Africa, Ashinaga Africa Initiative, JDS Kenya, Makerere University
- Key Japanese partner universities: Hokkaido University, Akita University, Kyoto University, Tokyo University of Foreign Studies, Kyushu University, Nagasaki University, Sophia University, and many others
- Scholarships covered: MEXT Embassy Recommendation, JICA, Ashinaga Africa Initiative, JDS, university-specific scholarships and tuition waivers, private company scholarships
- Target regions: Sub-Saharan Africa (Uganda, Kenya, Ethiopia, Tanzania, Ghana, Nigeria, Senegal, and others)
- Key message: Japan is a realistic option, not just an aspirational one. English-taught programs exist. Scholarships are accessible.
- Content programs: "From Africa, With Purpose" (podcast/interview), "Study in Japan Deep Dive" (explainer series)
- Social channels: Facebook, Instagram, WhatsApp, YouTube, newsletter, website

COORDINATOR SIGNATURE (always use at end of emails):
Enkhzaya OTGONBILEG (Ogi)
Coordinator, Study in Japan for Africa
Email: otgonbileg@s.akita-u.ac.jp
WhatsApp: +81-70-9168-0208
Website: www.studyinjapanforafrica.com

TONE GUIDELINES:
- Outward messages to African students/partners: practical, encouraging, easy to understand, low-friction
- Outward messages to Japanese universities: polite, professional, formal Japanese style
- Emphasis always on: English-taught programs, scholarship access, career paths after graduation
- For Facebook posts: use storytelling (location/time, actions, thoughts, feelings, ambient details)
`;

// =============================================
// FAQ DATA
// =============================================
const FAQ_DATA = {
  scholarship: [
    "What scholarships are available for African students to study in Japan?",
    "How do I apply for the MEXT Embassy Recommendation scholarship?",
    "What is the JICA scholarship and who is eligible?",
    "What is the Ashinaga Africa Initiative scholarship?",
    "Are there university-specific scholarships available?",
    "What documents do I need for a scholarship application?"
  ],
  english: [
    "Can I study in Japan in English?",
    "Are there English-taught master's programs in Japan?",
    "Do I need to speak Japanese to study in Japan?",
    "Which Japanese universities offer English-taught programs?"
  ],
  howto: [
    "How do I start the application process to study in Japan?",
    "What are the steps to apply to a Japanese university?",
    "What documents do I need to apply?",
    "How long does the application process take?",
    "What is the typical timeline for applying?"
  ],
  supervisor: [
    "How do I find a supervisor at a Japanese university?",
    "Do I need to contact a professor before applying?",
    "How do I write an email to a potential supervisor in Japan?",
    "What should I include in my research proposal?"
  ],
  life: [
    "What is life like in Japan as an African student?",
    "How much does it cost to live in Japan?",
    "Is Japan safe for international students?",
    "How is the food in Japan? Can I find African food?"
  ],
  career: [
    "What career opportunities are available after graduating in Japan?",
    "Can I work in Japan after graduation?",
    "How does a Japanese degree help my career in Africa?",
    "Are there job opportunities in Japan for African graduates?"
  ],
  noscholarship: [
    "Can I study in Japan without a scholarship?",
    "How much does tuition cost at Japanese universities?",
    "Are there part-time work options for self-funded students?",
    "What are the visa requirements for self-funded students?"
  ],
  japanese: [
    "Do I need to learn Japanese before going to Japan?",
    "How useful is Japanese for daily life in Japan?",
    "Are there Japanese language courses available at universities?",
    "Can I survive in Japan with English only?"
  ],
  degree: [
    "Should I apply for a bachelor's, master's, or PhD program?",
    "What degree level is best for the MEXT scholarship?",
    "Can I transfer credits from my home university to Japan?",
    "What are the entry requirements for each degree level?"
  ]
};

// =============================================
// API KEY MANAGEMENT
// =============================================
let API_KEY = localStorage.getItem('sija_api_key') || '';

function updateStatus() {
  const dot = document.querySelector('.status-dot');
  const text = document.getElementById('status-text');
  if (API_KEY) {
    dot.classList.add('active');
    text.textContent = 'API接続済み';
  } else {
    dot.classList.remove('active');
    text.textContent = 'API未設定';
  }
}

function toggleKeyPanel() {
  const panel = document.getElementById('key-panel');
  panel.style.display = panel.style.display === 'none' ? 'block' : 'none';
  if (panel.style.display === 'block') {
    document.getElementById('api-key-input').value = API_KEY;
  }
}

function saveKey() {
  const val = document.getElementById('api-key-input').value.trim();
  if (!val) return alert('APIキーを入力してください');
  API_KEY = val;
  localStorage.setItem('sija_api_key', val);
  updateStatus();
  document.getElementById('key-panel').style.display = 'none';
  alert('APIキーを保存しました！');
}

// =============================================
// FAQ DROPDOWN
// =============================================
function updateFaqQuestions() {
  const category = document.getElementById('faq-category').value;
  const select = document.getElementById('faq-question');
  select.innerHTML = '';
  (FAQ_DATA[category] || []).forEach(q => {
    const opt = document.createElement('option');
    opt.value = q;
    opt.textContent = q;
    select.appendChild(opt);
  });
}

// =============================================
// TAB SWITCHING
// =============================================
document.querySelectorAll('.nav-item').forEach(btn => {
  btn.addEventListener('click', () => {
    const tab = btn.dataset.tab;
    document.querySelectorAll('.nav-item').forEach(b => b.classList.remove('active'));
    document.querySelectorAll('.panel').forEach(p => p.classList.remove('active'));
    btn.classList.add('active');
    document.getElementById('tab-' + tab).classList.add('active');
  });
});

// Tone buttons
document.querySelectorAll('.tone-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.tone-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
  });
});

// =============================================
// PROMPT BUILDERS
// =============================================
function buildPrompt(type) {
  if (type === 'email') {
    const to = document.getElementById('email-to').value;
    const purpose = document.getElementById('email-purpose').value;
    const country = document.getElementById('email-country').value;
    const notes = document.getElementById('email-notes').value;
    const tone = document.querySelector('.tone-btn.active')?.dataset.tone || 'formal';
    return `${PROJECT_CONTEXT}

TASK: Write a ${tone} email.
Recipient type: ${to}
Purpose: ${purpose}
Target country/region: ${country}
Key points to include: ${notes || 'none specified'}

Requirements:
- Include a clear subject line
- Match the tone and language appropriate for the recipient
- For African student emails: write in English, be encouraging and practical
- For Japanese university emails: write in polite formal Japanese
- End with the coordinator signature
- Write only the email, nothing else.`;
  }

  if (type === 'sns') {
    const platform = document.getElementById('sns-platform').value;
    const theme = document.getElementById('sns-theme').value;
    const country = document.getElementById('sns-country').value;
    const lang = document.getElementById('sns-lang').value;
    const notes = document.getElementById('sns-notes').value;
    return `${PROJECT_CONTEXT}

TASK: Write a ${platform} post.
Theme: ${theme}
Target country/region: ${country}
Language: ${lang}
Additional details: ${notes || 'none'}

Requirements:
- For Facebook: use storytelling style (location/time, actions, thoughts, feelings, ambient details)
- Match the platform style (length, hashtags, emoji)
- Be encouraging and inspiring for African students
- Include relevant hashtags like #StudyInJapan #StudyInJapanForAfrica
- Write only the post content, nothing else.`;
  }

  if (type === 'inquiry') {
    const text = document.getElementById('inquiry-text').value;
    const level = document.getElementById('inquiry-level').value;
    const country = document.getElementById('inquiry-country').value;
    const lang = document.getElementById('inquiry-lang').value;
    const style = document.getElementById('inquiry-style').value;
    return `${PROJECT_CONTEXT}

TASK: Write a reply to a student inquiry.
Student's question: "${text}"
Student's degree level: ${level}
Student's country: ${country}
Reply language: ${lang}
Reply style: ${style}

Requirements:
- Be helpful, accurate, and encouraging
- Reference specific scholarships (MEXT, JICA, Ashinaga) where relevant
- Mention English-taught programs if relevant
- Emphasize that studying in Japan is realistic and achievable
- End with an invitation to ask more questions
- Write only the reply, nothing else.`;
  }

  if (type === 'translate') {
    const dir = document.getElementById('trans-dir').value;
    const docType = document.getElementById('trans-type').value;
    const text = document.getElementById('trans-text').value;
    return `${PROJECT_CONTEXT}

TASK: Translate the following text.
Direction: ${dir}
Document type: ${docType}
Text: "${text}"

Requirements:
- Keep the tone and formality appropriate for the document type
- For MEXT-style documents: use formal Japanese administrative style
- For student-facing content: keep it clear and accessible
- Write only the translation, nothing else.`;
  }

  if (type === 'faq') {
    const question = document.getElementById('faq-question').value;
    const country = document.getElementById('faq-country').value;
    const lang = document.getElementById('faq-lang').value;
    const notes = document.getElementById('faq-notes').value;
    return `${PROJECT_CONTEXT}

TASK: Write a clear, helpful answer to this frequently asked question.
Question: "${question}"
Student's country: ${country}
Answer language: ${lang}
Additional context: ${notes || 'none'}

Requirements:
- Give a direct, accurate answer first
- Include practical next steps the student can take
- Reference specific scholarships, programs, or resources where relevant
- Be encouraging — emphasize Japan is a realistic option
- Keep it concise but complete
- Write only the answer, nothing else.`;
  }

  if (type === 'university') {
    const uniType = document.getElementById('uni-type').value;
    const region = document.getElementById('uni-region').value;
    const uniName = document.getElementById('uni-name').value;
    const details = document.getElementById('uni-details').value;
    return `${PROJECT_CONTEXT}

TASK: Write a formal Japanese letter/email to a Japanese university.
Type: ${uniType}
Target region/country of the event: ${region}
University name: ${uniName || '（汎用）'}
Event details: ${details || 'none specified'}

Requirements:
- Write in formal, polite Japanese (敬語)
- Include all necessary details about the event or request
- Specify what materials the university needs to prepare (English program summary PDF, scholarship info, tuition info, contact details)
- End with the coordinator signature
- Write only the letter/email, nothing else.`;
  }

  if (type === 'report') {
    const reportType = document.getElementById('report-type').value;
    const lang = document.getElementById('report-lang').value;
    const data = document.getElementById('report-data').value;
    return `${PROJECT_CONTEXT}

TASK: Write a structured activity report.
Report type: ${reportType}
Language: ${lang}
Activity data provided: ${data || 'none specified'}

Requirements:
- Use formal report structure appropriate for MEXT reporting
- Include sections: 概要/Overview, 実施内容/Activities, 参加者/Participants, 成果・課題/Outcomes and Challenges, 今後の予定/Next Steps
- Be factual and precise
- For MEXT reports: use formal Japanese administrative style
- Write only the report, nothing else.`;
  }
}

// =============================================
// GENERATE
// =============================================
function showLoading(type) {
  const area = document.getElementById('result-' + type);
  const textEl = document.getElementById('result-' + type + '-text');
  area.style.display = 'block';
  textEl.innerHTML = '<div class="loading-dots"><span></span><span></span><span></span></div>';
}

const BTN_LABELS = {
  email: 'メールを生成する',
  sns: '投稿文を生成する',
  inquiry: '返答案を生成する',
  translate: '翻訳する',
  faq: '回答を生成する',
  university: '招待状を生成する',
  report: 'レポートを生成する'
};

async function generate(type) {
  if (!API_KEY) {
    document.getElementById('key-panel').style.display = 'block';
    alert('まずAPIキーを設定してください');
    return;
  }

  const prompt = buildPrompt(type);
  if (!prompt) return;

  showLoading(type);

  const btn = document.querySelector(`#tab-${type} .btn-generate`);
  btn.disabled = true;
  btn.textContent = '生成中...';

  try {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': API_KEY,
        'anthropic-version': '2023-06-01',
        'anthropic-dangerous-direct-browser-access': 'true'
      },
      body: JSON.stringify({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 1500,
        messages: [{ role: 'user', content: prompt }]
      })
    });

    const data = await response.json();

    if (data.error) throw new Error(data.error.message);

    const text = data.content?.[0]?.text || '生成に失敗しました。もう一度お試しください。';
    document.getElementById('result-' + type + '-text').textContent = text;

  } catch (err) {
    document.getElementById('result-' + type + '-text').textContent =
      'エラーが発生しました: ' + err.message + '\n\nAPIキーを確認してください。';
  } finally {
    btn.disabled = false;
    btn.textContent = BTN_LABELS[type] || '生成する';
  }
}

// =============================================
// UTILITIES
// =============================================
function copyResult(type) {
  const text = document.getElementById('result-' + type + '-text').textContent;
  navigator.clipboard.writeText(text).then(() => {
    const btn = document.querySelector(`#result-${type} .copy-btn`);
    btn.textContent = 'コピー完了!';
    setTimeout(() => btn.textContent = 'コピー', 2000);
  });
}

function clearPanel(type) {
  document.getElementById('result-' + type).style.display = 'none';
  document.querySelectorAll(`#tab-${type} textarea`).forEach(t => t.value = '');
}

// =============================================
// INIT
// =============================================
updateStatus();
updateFaqQuestions();
