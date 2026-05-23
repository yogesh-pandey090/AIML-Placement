// ─── NAVBAR SCROLL ───────────────────────────────────────────────────────────
window.addEventListener('scroll', () => {
  document.getElementById('navbar').classList.toggle('scrolled', window.scrollY > 50);
});

function toggleMenu() {
  document.querySelector('.nav-links').classList.toggle('open');
}

// ─── COUNTER ANIMATION ───────────────────────────────────────────────────────
function animateCounter(el, target, duration = 1500) {
  let start = 0;
  const step = target / (duration / 16);
  const timer = setInterval(() => {
    start += step;
    if (start >= target) { el.textContent = target + '+'; clearInterval(timer); }
    else el.textContent = Math.floor(start);
  }, 16);
}

window.addEventListener('load', () => {
  animateCounter(document.getElementById('stat-dsa'), 200);
  animateCounter(document.getElementById('stat-proj'), 8);
  animateCounter(document.getElementById('stat-cert'), 5);
  loadChecks();
  animateProgressBars();
});

// ─── PROGRESS BARS ───────────────────────────────────────────────────────────
function animateProgressBars() {
  const observer = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.querySelectorAll('.prog-fill').forEach(bar => {
          bar.style.width = bar.dataset.val + '%';
        });
      }
    });
  }, { threshold: 0.3 });
  document.querySelectorAll('.placement-card').forEach(c => observer.observe(c));
}

// ─── NEURAL NETWORK CANVAS ───────────────────────────────────────────────────
(function drawNeural() {
  const container = document.getElementById('neuralNet');
  const canvas = document.createElement('canvas');
  canvas.id = 'neuralCanvas';
  canvas.width = 350; canvas.height = 350;
  container.appendChild(canvas);
  const ctx = canvas.getContext('2d');

  const layers = [3, 5, 5, 3];
  const nodes = [];
  const W = 350, H = 350;

  layers.forEach((count, li) => {
    const x = 50 + li * (W - 100) / (layers.length - 1);
    for (let ni = 0; ni < count; ni++) {
      const y = H / 2 - ((count - 1) * 45) / 2 + ni * 45;
      nodes.push({ x, y, layer: li, pulse: Math.random() * Math.PI * 2 });
    }
  });

  let t = 0;
  function draw() {
    ctx.clearRect(0, 0, W, H);
    t += 0.02;

    // Draw connections
    for (let i = 0; i < nodes.length; i++) {
      for (let j = 0; j < nodes.length; j++) {
        if (nodes[j].layer === nodes[i].layer + 1) {
          const alpha = 0.08 + 0.06 * Math.sin(t + nodes[i].pulse);
          ctx.strokeStyle = `rgba(108,99,255,${alpha})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(nodes[i].x, nodes[i].y);
          ctx.lineTo(nodes[j].x, nodes[j].y);
          ctx.stroke();
        }
      }
    }

    // Draw nodes
    nodes.forEach(n => {
      const glow = 0.5 + 0.5 * Math.sin(t + n.pulse);
      const r = 8 + 3 * glow;
      const grad = ctx.createRadialGradient(n.x, n.y, 0, n.x, n.y, r * 2);
      grad.addColorStop(0, `rgba(108,99,255,${0.9 * glow + 0.3})`);
      grad.addColorStop(1, 'rgba(108,99,255,0)');
      ctx.beginPath();
      ctx.arc(n.x, n.y, r * 2, 0, Math.PI * 2);
      ctx.fillStyle = grad;
      ctx.fill();
      ctx.beginPath();
      ctx.arc(n.x, n.y, r * 0.6, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(180,160,255,${0.8 + 0.2 * glow})`;
      ctx.fill();
    });

    requestAnimationFrame(draw);
  }
  draw();
})();

// ─── AI CHAT ASSISTANT ───────────────────────────────────────────────────────
const KB = {
  "gradient descent": "Gradient Descent is an optimization algorithm that minimizes a loss function by iteratively moving in the direction of steepest descent (negative gradient). Types: Batch GD, Stochastic GD (SGD), Mini-batch GD. Key hyperparameter: learning rate (α). Formula: θ = θ - α∇J(θ)",
  "overfitting": "Overfitting occurs when a model learns training data too well, including noise, and fails to generalize. Solutions: Regularization (L1/L2), Dropout, Early stopping, More training data, Cross-validation, Simpler model architecture.",
  "neural network": "Neural Networks are ML models inspired by the brain. They consist of: Input layer → Hidden layers → Output layer. Each neuron applies: output = activation(weights·inputs + bias). Common activations: ReLU, Sigmoid, Tanh, Softmax.",
  "interview": "Top ML Interview Questions:\n1. Bias-Variance tradeoff\n2. Explain gradient descent\n3. What is regularization?\n4. CNN vs RNN differences\n5. How does backpropagation work?\n6. Precision vs Recall\n7. What is cross-validation?\n8. Explain attention mechanism\n9. What is transfer learning?\n10. How to handle imbalanced datasets?",
  "project": "Best AIML Projects for Placement:\n🔥 High Impact: Chatbot with LLM, Image Classification, Sentiment Analysis\n📊 Data Science: Stock Predictor, Customer Churn, Fraud Detection\n🚀 Advanced: Object Detection (YOLO), Text Summarizer, Recommendation System\nTip: Deploy on Hugging Face Spaces or Streamlit for live demos!",
  "faang": "FAANG Prep for AIML:\n1. DSA: 300+ LeetCode (focus on Arrays, Trees, DP, Graphs)\n2. ML Theory: All classic algorithms + math behind them\n3. System Design: ML system design (recommendation, search, ads)\n4. Projects: 2-3 strong end-to-end ML projects on GitHub\n5. Behavioral: STAR method for all answers\nTimeline: 6-12 months of consistent prep",
  "resume": "AIML Resume Tips:\n✅ Lead with projects, not coursework\n✅ Quantify impact: 'Achieved 94% accuracy on X dataset'\n✅ Include GitHub links with live demos\n✅ List: Python, TensorFlow/PyTorch, Scikit-learn, SQL\n✅ Add Kaggle rank if top 10%\n✅ Keep to 1 page\n✅ Use ATS-friendly format",
  "transformer": "Transformers use self-attention mechanism to process sequences in parallel. Key components: Multi-head attention, Positional encoding, Feed-forward layers, Layer normalization. Famous models: BERT (encoder), GPT (decoder), T5 (encoder-decoder). They revolutionized NLP and are now used in CV (ViT) too!",
  "cnn": "Convolutional Neural Networks (CNN) are designed for image data. Architecture: Conv layers (feature extraction) → Pooling (downsampling) → Fully Connected (classification). Key concepts: Filters/Kernels, Stride, Padding, Feature maps. Famous: VGG, ResNet, EfficientNet, MobileNet.",
  "default": "Great question! Here are some AIML topics I can help with:\n• ML algorithms (regression, classification, clustering)\n• Deep learning (CNN, RNN, Transformers, LLMs)\n• Placement prep (DSA, system design, interviews)\n• Project ideas and implementation tips\n• Career guidance for AIML engineers\n\nTry asking about: gradient descent, neural networks, interview questions, project ideas, or FAANG prep!"
};

function getAIResponse(msg) {
  const lower = msg.toLowerCase();
  for (const key of Object.keys(KB)) {
    if (lower.includes(key)) return KB[key];
  }
  if (lower.includes('hello') || lower.includes('hi')) return "Hello Yogesh! 👋 Ready to ace your AIML placement? Ask me anything about ML concepts, interview prep, or project ideas!";
  if (lower.includes('placement') || lower.includes('job')) return KB['faang'];
  if (lower.includes('resume') || lower.includes('cv')) return KB['resume'];
  if (lower.includes('rnn') || lower.includes('lstm')) return "RNNs process sequential data by maintaining hidden state. LSTMs solve the vanishing gradient problem with gates: Forget gate, Input gate, Output gate. Used for: time series, NLP, speech. Modern alternative: Transformers with attention mechanism.";
  if (lower.includes('regularization') || lower.includes('l1') || lower.includes('l2')) return "Regularization prevents overfitting by adding penalty to loss:\n• L1 (Lasso): adds |w| → sparse weights, feature selection\n• L2 (Ridge): adds w² → small weights, handles multicollinearity\n• Dropout: randomly zeros neurons during training\n• Batch Normalization: normalizes layer inputs";
  return KB['default'];
}

function addMessage(text, isUser = false) {
  const msgs = document.getElementById('chatMessages');
  const div = document.createElement('div');
  div.className = `msg ${isUser ? 'user' : 'bot'}`;
  div.innerHTML = `
    <div class="msg-avatar">${isUser ? '👤' : '🤖'}</div>
    <div class="msg-text">${text.replace(/\n/g, '<br>')}</div>
  `;
  msgs.appendChild(div);
  msgs.scrollTop = msgs.scrollHeight;
}

function showTyping() {
  const msgs = document.getElementById('chatMessages');
  const div = document.createElement('div');
  div.className = 'msg bot typing-indicator';
  div.id = 'typingIndicator';
  div.innerHTML = '<div class="msg-avatar">🤖</div><div class="msg-text">Thinking...</div>';
  msgs.appendChild(div);
  msgs.scrollTop = msgs.scrollHeight;
}

function sendMessage() {
  const input = document.getElementById('chatInput');
  const text = input.value.trim();
  if (!text) return;
  addMessage(text, true);
  input.value = '';
  showTyping();
  setTimeout(() => {
    document.getElementById('typingIndicator')?.remove();
    addMessage(getAIResponse(text));
  }, 800 + Math.random() * 600);
}

function quickAsk(q) {
  document.getElementById('chatInput').value = q;
  sendMessage();
}

function scrollToChat() {
  document.getElementById('ai-assistant').scrollIntoView({ behavior: 'smooth' });
}

// ─── RESOURCE FILTER ─────────────────────────────────────────────────────────
function filterRes(cat, btn) {
  document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  document.querySelectorAll('.resource-card').forEach(card => {
    card.classList.toggle('hidden', cat !== 'all' && card.dataset.cat !== cat);
  });
}

// ─── ROADMAP TOGGLE ──────────────────────────────────────────────────────────
function toggleRoadmap(el) {
  el.classList.toggle('active');
}

// ─── PROJECTS ────────────────────────────────────────────────────────────────
function toggleAddProject() {
  document.getElementById('addProjectForm').classList.toggle('hidden');
}

const colors = [
  'linear-gradient(135deg,#43e97b,#38f9d7)',
  'linear-gradient(135deg,#fa709a,#fee140)',
  'linear-gradient(135deg,#a18cd1,#fbc2eb)',
  'linear-gradient(135deg,#ffecd2,#fcb69f)',
];
let colorIdx = 0;

function addProject() {
  const name = document.getElementById('projName').value.trim();
  const desc = document.getElementById('projDesc').value.trim();
  const tags = document.getElementById('projTags').value.trim();
  if (!name) return;

  const grid = document.querySelector('.projects-grid');
  const card = document.createElement('div');
  card.className = 'project-card';
  const tagHtml = tags.split(',').map(t => `<span>${t.trim()}</span>`).join('');
  card.innerHTML = `
    <div class="proj-header" style="background:${colors[colorIdx++ % colors.length]}">
      <i class="fas fa-robot proj-icon"></i>
    </div>
    <div class="proj-body">
      <h3>${name}</h3>
      <p>${desc || 'My AIML project'}</p>
      <div class="proj-tags">${tagHtml}</div>
      <div class="proj-links">
        <a href="#" class="proj-btn"><i class="fab fa-github"></i> Code</a>
      </div>
    </div>
  `;
  grid.appendChild(card);
  document.getElementById('projName').value = '';
  document.getElementById('projDesc').value = '';
  document.getElementById('projTags').value = '';
  toggleAddProject();
}

// ─── CHECKLIST PERSISTENCE ───────────────────────────────────────────────────
function saveChecks() {
  const checks = [...document.querySelectorAll('.check-item input')].map(i => i.checked);
  localStorage.setItem('aiml_checks', JSON.stringify(checks));
}

function loadChecks() {
  const saved = JSON.parse(localStorage.getItem('aiml_checks') || '[]');
  document.querySelectorAll('.check-item input').forEach((inp, i) => {
    if (saved[i]) inp.checked = true;
  });
}

function resetChecks() {
  document.querySelectorAll('.check-item input').forEach(i => i.checked = false);
  localStorage.removeItem('aiml_checks');
}

// ─── SCROLL REVEAL ───────────────────────────────────────────────────────────
const revealObserver = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      e.target.style.opacity = '1';
      e.target.style.transform = 'translateY(0)';
    }
  });
}, { threshold: 0.1 });

document.querySelectorAll('.resource-card, .project-card, .placement-card, .roadmap-item').forEach(el => {
  el.style.opacity = '0';
  el.style.transform = 'translateY(20px)';
  el.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
  revealObserver.observe(el);
});
