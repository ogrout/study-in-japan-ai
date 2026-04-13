// API Key management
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

// Tab switching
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

// Build prompts
function buildPrompt(type) {
  const project = 'Study in Japan for Africa (Sub-Saharan Africa Regional Office). We connect African students with Japanese universities. Our team is based in Akita, Japan.';

  if (type === 'email') {
    const to = document.getElementById('email-to').value;
    const purpose = document.getElementById('email-purpose').value;
    const notes = document.getElementById('email-notes').value;
    const tone = document.querySelector('.tone-btn.active')?.dataset.tone || 'formal';
    return `You are an assistant for the "${project}".
Write a ${tone} email to: ${to}
Purpose: ${purpose}
Key points to include: ${notes || 'none specified'}
Include a subject line. Sign off as: Enkhzaya OTGONBILEG (Ogi), Coordinator, Study in Japan for Africa.
Write only the email, nothing else.`;
  }

  if (type === 'sns') {
    const platform = document.getElementById('sns-platform').value;
    const theme = document.getElementById('sns-theme').value;
    const notes = document.getElementById('sns-notes').value;
    return `You are a social media writer for the "${project}".
Write a ${platform} post about: ${theme}
Additional details: ${notes || 'none'}
Match the style of ${platform} (length, hashtags, emoji usage).
Write only the post content, nothing else.`;
  }

  if (type === 'inquiry') {
    const text = document.getElementById('inquiry-text').value;
    const lang = document.getElementById('inquiry-lang').value;
    const style = document.getElementById('inquiry-style').value;
    return `You are a coordinator for the "${project}".
A student sent this inquiry: "${text}"
Write a ${style} reply in: ${lang}
Be helpful, accurate, and encouraging. Write only the reply, nothing else.`;
  }

  if (type === 'translate') {
    const dir = document.getElementById('trans-dir').value;
    const docType = document.getElementById('trans-type').value;
    const text = document.getElementById('trans-text').value;
    return `Translate the following ${docType} from ${dir}.
Keep the tone and formatting appropriate for this document type.
Text to translate:
"${text}"
Write only the translation, nothing else.`;
  }
}

// Show loading
function showLoading(type) {
  const area = document.getElementById('result-' + type);
  const textEl = document.getElementById('result-' + type + '-text');
  area.style.display = 'block';
  textEl.innerHTML = '<div class="loading-dots"><span></span><span></span><span></span></div>';
}

// Generate with real API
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
        max_tokens: 1000,
        messages: [{ role: 'user', content: prompt }]
      })
    });

    const data = await response.json();

    if (data.error) {
      throw new Error(data.error.message);
    }

    const text = data.content?.[0]?.text || '生成に失敗しました。もう一度お試しください。';
    document.getElementById('result-' + type + '-text').textContent = text;

  } catch (err) {
    document.getElementById('result-' + type + '-text').textContent =
      'エラーが発生しました: ' + err.message + '\n\nAPIキーを確認してください。';
  } finally {
    btn.disabled = false;
    btn.textContent = type === 'translate' ? '翻訳する' :
                      type === 'email' ? 'メールを生成する' :
                      type === 'sns' ? '投稿文を生成する' : '返答案を生成する';
  }
}

// Copy result
function copyResult(type) {
  const text = document.getElementById('result-' + type + '-text').textContent;
  navigator.clipboard.writeText(text).then(() => {
    const btn = document.querySelector(`#result-${type} .copy-btn`);
    btn.textContent = 'コピー完了!';
    setTimeout(() => btn.textContent = 'コピー', 2000);
  });
}

// Clear panel
function clearPanel(type) {
  document.getElementById('result-' + type).style.display = 'none';
  const textareas = document.querySelectorAll(`#tab-${type} textarea`);
  textareas.forEach(t => t.value = '');
}

// Init
updateStatus();
