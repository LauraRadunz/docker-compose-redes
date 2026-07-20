const API = '/api';

const viewList = document.getElementById('view-list');
const viewPost = document.getElementById('view-post');
const postsList = document.getElementById('posts-list');
const postDetail = document.getElementById('post-detail');
const commentsList = document.getElementById('comments-list');

let currentPostId = null;

// ---------- Navegação entre telas ----------

function showList() {
  viewPost.classList.add('hidden');
  viewList.classList.remove('hidden');
  currentPostId = null;
  loadPosts();
}

function showPost(id) {
  currentPostId = id;
  viewList.classList.add('hidden');
  viewPost.classList.remove('hidden');
  loadPostDetail(id);
}

document.getElementById('btn-back').addEventListener('click', showList);

// ---------- Carregar lista de posts ----------

async function loadPosts() {
  const res = await fetch(`${API}/posts`);
  const posts = await res.json();

  postsList.innerHTML = '';
  if (posts.length === 0) {
    postsList.innerHTML = '<p>Nenhum post ainda. Seja o primeiro a escrever!</p>';
    return;
  }

  posts.forEach((post) => {
    const div = document.createElement('div');
    div.className = 'post-card';
    div.innerHTML = `
      <h3>${escapeHtml(post.title)}</h3>
      <div class="post-meta">por ${escapeHtml(post.author_name)} · ${formatDate(post.created_at)} · ${post.comment_count} comentário(s)</div>
      <p>${escapeHtml(truncate(post.content, 120))}</p>
    `;
    div.addEventListener('click', () => showPost(post.id));
    postsList.appendChild(div);
  });
}

// ---------- Carregar detalhe do post + comentários ----------

async function loadPostDetail(id) {
  const res = await fetch(`${API}/posts/${id}`);
  const post = await res.json();

  postDetail.innerHTML = `
    <h2>${escapeHtml(post.title)}</h2>
    <div class="post-meta">por ${escapeHtml(post.author_name)} · ${formatDate(post.created_at)}</div>
    <p>${escapeHtml(post.content)}</p>
  `;

  commentsList.innerHTML = '';
  if (post.comments.length === 0) {
    commentsList.innerHTML = '<p>Nenhum comentário ainda.</p>';
  } else {
    post.comments.forEach((c) => {
      const div = document.createElement('div');
      div.className = 'comment-card';
      div.innerHTML = `
        <div class="comment-author">${escapeHtml(c.author_name)}</div>
        <div>${escapeHtml(c.content)}</div>
      `;
      commentsList.appendChild(div);
    });
  }
}

// ---------- Criar novo post ----------

document.getElementById('form-new-post').addEventListener('submit', async (e) => {
  e.preventDefault();
  const author_name = document.getElementById('new-post-author').value.trim();
  const title = document.getElementById('new-post-title').value.trim();
  const content = document.getElementById('new-post-content').value.trim();

  await fetch(`${API}/posts`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ author_name, title, content }),
  });

  e.target.reset();
  loadPosts();
});

// ---------- Criar novo comentário ----------

document.getElementById('form-new-comment').addEventListener('submit', async (e) => {
  e.preventDefault();
  const author_name = document.getElementById('new-comment-author').value.trim();
  const content = document.getElementById('new-comment-content').value.trim();

  await fetch(`${API}/posts/${currentPostId}/comments`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ author_name, content }),
  });

  e.target.reset();
  loadPostDetail(currentPostId);
});

// ---------- Utilitários ----------

function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

function truncate(str, n) {
  return str.length > n ? str.slice(0, n) + '...' : str;
}

function formatDate(iso) {
  const d = new Date(iso);
  return d.toLocaleString('pt-BR');
}

// Inicialização
loadPosts();
