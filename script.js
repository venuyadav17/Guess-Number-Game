/* ════════════════════════════════════════════════
   Dynamic Binary Tree — Number Guessing Game
   Canvas-rendered binary tree with animated traversal
   ════════════════════════════════════════════════ */

// ─── Binary Tree Node ───
class BTreeNode {
  constructor(id, question = null, conditionFn = null) {
    this.id = id;
    this.question = question;
    this.conditionFn = conditionFn; // function(n) => bool
    this.left = null;   // YES branch
    this.right = null;  // NO branch
    this.isLeaf = false;
    this.answer = null;

    // Visual state
    this.x = 0;
    this.y = 0;
    this.state = 'default'; // default | active | visited | pruned | result
    this.edgeToParentState = 'default'; // default | visited | pruned
  }
}

// ─── Helper: isPrime ───
function isPrime(n) {
  if (n < 2) return false;
  for (let i = 2; i <= Math.sqrt(n); i++) {
    if (n % i === 0) return false;
  }
  return true;
}

// ─── Build Binary Tree (mirrors app.py) ───
function buildTree() {
  let id = 0;
  const root = new BTreeNode(id++, 'Is it a prime number?', isPrime);

  // ── PRIME (YES) ──
  root.left = new BTreeNode(id++, 'Is it ≤ 5?', n => n <= 5);

  // Prime ≤ 5
  root.left.left = new BTreeNode(id++, 'Is it even?', n => n % 2 === 0);

  // Even prime → 2
  root.left.left.left = new BTreeNode(id++);
  root.left.left.left.isLeaf = true;
  root.left.left.left.answer = 2;

  // Odd prime ≤ 5: {3,5}
  root.left.left.right = new BTreeNode(id++, 'Divisible by 3?', n => n % 3 === 0);

  root.left.left.right.left = new BTreeNode(id++);
  root.left.left.right.left.isLeaf = true;
  root.left.left.right.left.answer = 3;

  root.left.left.right.right = new BTreeNode(id++);
  root.left.left.right.right.isLeaf = true;
  root.left.left.right.right.answer = 5;

  // Prime > 5 → 7
  root.left.right = new BTreeNode(id++);
  root.left.right.isLeaf = true;
  root.left.right.answer = 7;

  // ── NOT PRIME (NO) ──
  root.right = new BTreeNode(id++, 'Is it even?', n => n % 2 === 0);

  // Even non-prime: {4,6,8,10}
  root.right.left = new BTreeNode(id++, 'Divisible by 4?', n => n % 4 === 0);

  // Div by 4: {4,8}
  root.right.left.left = new BTreeNode(id++, 'Divisible by 8?', n => n % 8 === 0);

  root.right.left.left.left = new BTreeNode(id++);
  root.right.left.left.left.isLeaf = true;
  root.right.left.left.left.answer = 8;

  root.right.left.left.right = new BTreeNode(id++);
  root.right.left.left.right.isLeaf = true;
  root.right.left.left.right.answer = 4;

  // Not div by 4: {6,10}
  root.right.left.right = new BTreeNode(id++, 'Divisible by 3?', n => n % 3 === 0);

  root.right.left.right.left = new BTreeNode(id++);
  root.right.left.right.left.isLeaf = true;
  root.right.left.right.left.answer = 6;

  root.right.left.right.right = new BTreeNode(id++);
  root.right.left.right.right.isLeaf = true;
  root.right.left.right.right.answer = 10;

  // Odd non-prime: {1,9}
  root.right.right = new BTreeNode(id++, 'Divisible by 9?', n => n % 9 === 0);

  root.right.right.left = new BTreeNode(id++);
  root.right.right.left.isLeaf = true;
  root.right.right.left.answer = 9;

  root.right.right.right = new BTreeNode(id++);
  root.right.right.right.isLeaf = true;
  root.right.right.right.answer = 1;

  return root;
}

// ─── Collect all nodes (BFS) ───
function collectNodes(root) {
  const nodes = [];
  const queue = [root];
  while (queue.length) {
    const node = queue.shift();
    nodes.push(node);
    if (node.left) queue.push(node.left);
    if (node.right) queue.push(node.right);
  }
  return nodes;
}

// ─── Assign (x, y) positions — centered binary tree layout ───
function layoutTree(root, canvasW, canvasH) {
  const paddingTop = 45;
  const paddingBottom = 45;
  const paddingSide = 55;
  const treeDepth = getDepth(root);
  const levelH = (canvasH - paddingTop - paddingBottom) / Math.max(treeDepth - 1, 1);
  const usableW = canvasW - paddingSide * 2;

  // In-order index for x positioning
  let idx = 0;

  // Count only left-most to right-most logical slots to get true width
  function countCols(node) {
    if (!node) return 0;
    if (!node.left && !node.right) return 1;
    return countCols(node.left) + countCols(node.right);
  }

  const totalCols = countCols(root);

  function inorder(node, depth) {
    if (!node) return;
    inorder(node.left, depth + 1);

    // Position leaves strictly by index slot, other nodes will recenter later based on children
    if (node.isLeaf) {
      node.x = paddingSide + ((idx + 0.5) / totalCols) * usableW;
      idx++;
    }
    node.y = paddingTop + depth * levelH;

    inorder(node.right, depth + 1);
  }
  inorder(root, 0);

  // Bottom-up recenter: parent x is midpoint of children x
  function recenter(node) {
    if (!node) return;
    recenter(node.left);
    recenter(node.right);
    if (!node.isLeaf) {
      if (node.left && node.right) {
        node.x = (node.left.x + node.right.x) / 2;
      } else if (node.left) {
        node.x = node.left.x; // if only left exists (not applicable in this specific tree, but safe)
      } else if (node.right) {
        node.x = node.right.x;
      }
    }
  }
  recenter(root);
}

function getDepth(node) {
  if (!node) return 0;
  return 1 + Math.max(getDepth(node.left), getDepth(node.right));
}

function countLeaves(node) {
  if (!node) return 0;
  if (!node.left && !node.right) return 1;
  return countLeaves(node.left) + countLeaves(node.right);
}

// ════════════════════════════════════════════
//  Canvas Rendering
// ════════════════════════════════════════════
const canvas = document.getElementById('treeCanvas');
const ctx = canvas.getContext('2d');
let dpr = window.devicePixelRatio || 1;

function resizeCanvas() {
  const section = document.getElementById('tree-section');
  const w = section.clientWidth;
  const h = parseInt(getComputedStyle(canvas).height);
  canvas.width = w * dpr;
  canvas.height = h * dpr;
  canvas.style.width = w + 'px';
  canvas.style.height = h + 'px';
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return { w, h };
}

// ─── Colors ───
const C = {
  bg: '#ffffff',
  defaultNode: 'rgba(50,50,80,0.05)',
  defaultStroke: 'rgba(50,50,80,0.15)',
  defaultEdge: 'rgba(50,50,80,0.15)',
  activeNode: '#00acc1',
  activeGlow: 'rgba(0,172,193,0.3)',
  visitedNode: '#8e24aa',
  visitedGlow: 'rgba(142,36,170,0.25)',
  visitedEdge: '#8e24aa',
  prunedNode: 'rgba(200,200,210,0.4)',
  prunedStroke: 'rgba(200,200,210,0.6)',
  prunedEdge: 'rgba(200,200,210,0.4)',
  resultNode: '#f57f17',
  resultGlow: 'rgba(245,127,23,0.4)',
  textLight: '#1a1a24',
  textDim: '#7a7a9a',
  yesLabel: '#00c853',
  noLabel: '#d50000',
};

const NODE_R = 22;
const Q_W = 100;
const Q_H = 46;

function drawEdge(parent, child) {
  const st = child.edgeToParentState;

  const py = parent.y + Q_H / 2;
  const cy = child.isLeaf ? child.y - NODE_R : child.y - Q_H / 2;

  ctx.beginPath();
  ctx.moveTo(parent.x, py);
  ctx.lineTo(child.x, cy);

  if (st === 'visited') {
    ctx.strokeStyle = C.visitedEdge;
    ctx.lineWidth = 3;
    ctx.shadowColor = C.visitedGlow;
    ctx.shadowBlur = 10;
  } else if (st === 'pruned') {
    ctx.strokeStyle = C.prunedEdge;
    ctx.lineWidth = 1.5;
    ctx.shadowBlur = 0;
  } else {
    ctx.strokeStyle = C.defaultEdge;
    ctx.lineWidth = 1.5;
    ctx.shadowBlur = 0;
  }
  ctx.stroke();
  ctx.shadowBlur = 0;

  // Edge label (Y / N)
  const isLeft = child === parent.left;
  const mx = (parent.x + child.x) / 2;
  const my = (py + cy) / 2;
  const offsetX = isLeft ? -12 : 12;
  ctx.font = '600 11px Inter';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  if (st === 'pruned') {
    ctx.fillStyle = C.textDim;
  } else {
    ctx.fillStyle = isLeft ? C.yesLabel : C.noLabel;
  }
  ctx.fillText(isLeft ? 'Y' : 'N', mx + offsetX, my);
}

function drawNode(node, time) {
  const { x, y, state } = node;

  ctx.save();

  // ── Glow / Shadow ──
  if (state === 'active') {
    const pulse = 0.7 + 0.3 * Math.sin(time * 3);
    ctx.shadowColor = C.activeGlow;
    ctx.shadowBlur = 22 * pulse;
  } else if (state === 'result') {
    const pulse = 0.7 + 0.3 * Math.sin(time * 4);
    ctx.shadowColor = C.resultGlow;
    ctx.shadowBlur = 28 * pulse;
  } else if (state === 'visited') {
    ctx.shadowColor = C.visitedGlow;
    ctx.shadowBlur = 10;
  }

  // ── Path ──
  ctx.beginPath();
  if (node.isLeaf) {
    ctx.arc(x, y, NODE_R, 0, Math.PI * 2);
  } else {
    if (ctx.roundRect) {
      ctx.roundRect(x - Q_W / 2, y - Q_H / 2, Q_W, Q_H, 20);
    } else {
      ctx.rect(x - Q_W / 2, y - Q_H / 2, Q_W, Q_H);
    }
  }

  switch (state) {
    case 'active':
      ctx.fillStyle = 'rgba(0,172,193,0.1)';
      ctx.strokeStyle = C.activeNode;
      ctx.lineWidth = 2.5;
      break;
    case 'visited':
      ctx.fillStyle = 'rgba(142,36,170,0.08)';
      ctx.strokeStyle = C.visitedNode;
      ctx.lineWidth = 2;
      break;
    case 'pruned':
      ctx.fillStyle = C.prunedNode;
      ctx.strokeStyle = C.prunedStroke;
      ctx.lineWidth = 1.2;
      break;
    case 'result':
      ctx.fillStyle = 'rgba(245,127,23,0.12)';
      ctx.strokeStyle = C.resultNode;
      ctx.lineWidth = 3;
      break;
    default:
      ctx.fillStyle = C.defaultNode;
      ctx.strokeStyle = C.defaultStroke;
      ctx.lineWidth = 1.5;
  }

  ctx.fill();
  ctx.stroke();
  ctx.shadowBlur = 0;

  // ── Label ──
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  if (node.isLeaf) {
    ctx.font = '800 15px Outfit';
    ctx.fillStyle = state === 'pruned' ? C.textDim : (state === 'result' ? C.resultNode : C.textLight);
    ctx.fillText(node.answer, x, y);
  } else {
    ctx.font = '600 10.5px Inter';
    ctx.fillStyle = state === 'pruned' ? C.textDim : C.textLight;

    // Auto wrap text
    const words = node.question.split(' ');
    let line = '';
    const lines = [];
    for (let i = 0; i < words.length; i++) {
      const test = line + words[i] + ' ';
      if (ctx.measureText(test).width > Q_W - 14 && i > 0) {
        lines.push(line);
        line = words[i] + ' ';
      } else {
        line = test;
      }
    }
    lines.push(line);

    const lh = 14;
    const startY = y - ((lines.length - 1) * lh) / 2;
    for (let i = 0; i < lines.length; i++) {
      ctx.fillText(lines[i].trim(), x, startY + i * lh);
    }
  }

  ctx.restore();
}

function renderTree(time) {
  const { w, h } = resizeCanvas();
  layoutTree(treeRoot, w, h);
  ctx.clearRect(0, 0, w, h);

  const allNodes = collectNodes(treeRoot);

  // Draw edges first
  for (const node of allNodes) {
    if (node.left) drawEdge(node, node.left);
    if (node.right) drawEdge(node, node.right);
  }

  // Draw nodes on top
  for (const node of allNodes) {
    drawNode(node, time);
  }
}

// ─── Animation Loop ───
let animFrame;
function animate(ts) {
  const time = ts / 1000;
  renderTree(time);
  animFrame = requestAnimationFrame(animate);
}

// ════════════════════════════════════════════
//  Game State
// ════════════════════════════════════════════
let treeRoot = buildTree();
let currentNode = treeRoot;
let remaining = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
let step = 1;
let history = []; // track visited nodes for edge coloring

// ─── DOM refs ───
const questionCard = document.getElementById('question-card');
const resultCard = document.getElementById('result-card');
const questionText = document.getElementById('question-text');
const stepBadge = document.getElementById('step-badge');
const numberChips = document.getElementById('number-chips');
const resultNumber = document.getElementById('result-number');

// ─── UI Updaters ───
function updateUI() {
  stepBadge.textContent = `Step ${step}`;
  questionText.textContent = currentNode.question;
  renderChips();
}

function renderChips() {
  numberChips.innerHTML = '';
  for (let n = 1; n <= 10; n++) {
    const chip = document.createElement('span');
    chip.className = 'chip' + (remaining.includes(n) ? '' : ' eliminated');
    chip.textContent = n;
    numberChips.appendChild(chip);
  }
}

// ─── Mark subtree as pruned ───
function pruneSubtree(node) {
  if (!node) return;
  node.state = 'pruned';
  node.edgeToParentState = 'pruned';
  pruneSubtree(node.left);
  pruneSubtree(node.right);
}

// ─── Answer handlers ───
function answerYes() {
  if (!currentNode || currentNode.isLeaf) return;

  // Mark current as visited
  currentNode.state = 'visited';

  // Prune NO branch
  if (currentNode.right) {
    pruneSubtree(currentNode.right);
  }

  // Filter remaining
  remaining = remaining.filter(currentNode.conditionFn);

  // Move to YES (left)
  history.push(currentNode);
  currentNode = currentNode.left;
  currentNode.edgeToParentState = 'visited';

  step++;
  afterMove();
}

function answerNo() {
  if (!currentNode || currentNode.isLeaf) return;

  // Mark current as visited
  currentNode.state = 'visited';

  // Prune YES branch
  if (currentNode.left) {
    pruneSubtree(currentNode.left);
  }

  // Filter remaining
  remaining = remaining.filter(n => !currentNode.conditionFn(n));

  // Move to NO (right)
  history.push(currentNode);
  currentNode = currentNode.right;
  currentNode.edgeToParentState = 'visited';

  step++;
  afterMove();
}

function afterMove() {
  if (currentNode.isLeaf) {
    // Show result
    currentNode.state = 'result';
    questionCard.classList.add('hidden');
    resultCard.classList.remove('hidden');
    resultNumber.textContent = currentNode.answer;
  } else {
    currentNode.state = 'active';
    updateUI();
  }
}

function restartGame() {
  treeRoot = buildTree();
  currentNode = treeRoot;
  remaining = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
  step = 1;
  history = [];

  resultCard.classList.add('hidden');
  questionCard.classList.remove('hidden');
  currentNode.state = 'active';
  updateUI();
}

// ─── Floating Particles ───
function spawnParticles() {
  const container = document.getElementById('particles');
  const colors = ['rgba(0,172,193,0.2)', 'rgba(142,36,170,0.15)', 'rgba(245,127,23,0.15)'];
  for (let i = 0; i < 30; i++) {
    const p = document.createElement('div');
    p.className = 'particle';
    const size = 2 + Math.random() * 4;
    p.style.width = size + 'px';
    p.style.height = size + 'px';
    p.style.left = Math.random() * 100 + '%';
    p.style.bottom = '-10px';
    p.style.background = colors[Math.floor(Math.random() * colors.length)];
    p.style.animationDuration = (8 + Math.random() * 14) + 's';
    p.style.animationDelay = (Math.random() * 12) + 's';
    container.appendChild(p);
  }
}

// ─── Init ───
window.addEventListener('load', () => {
  spawnParticles();
  currentNode.state = 'active';
  updateUI();
  animate(0);
});

window.addEventListener('resize', () => {
  // Canvas redraws on next frame automatically
});
