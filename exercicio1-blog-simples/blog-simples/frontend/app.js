const API = '/api';

const viewList = document.getElementById('view-list');
const viewPost = document.getElementById('view-post');
const postsList = document.getElementById('posts-list');
const postDetail = document.getElementById('post-detail');
const commentsList = document.getElementById('comments-list');

const formEditPost = document.getElementById('form-edit-post');
const editPostTitle = document.getElementById('edit-post-title');
const editPostContent = document.getElementById('edit-post-content');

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
  formEditPost.classList.add('hidden');
  postDetail.classList.remove('hidden');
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
      <div class="post-card-main">
        <h3>${escapeHtml(post.title)}</h3>
        <div class="post-meta">por ${escapeHtml(post.author_name)} · ${formatDate(post.created_at)} · ${post.comment_count} comentário(s)</div>
        <p>${escapeHtml(truncate(post.content, 120))}</p>
      </div>
      <div class="post-card-actions">
        <button class="btn-icon btn-delete-card" title="Excluir post" data-id="${post.id}">Excluir</button>
      </div>
    `;
    div.querySelector('.post-card-main').addEventListener('click', () => showPost(post.id));
    div.querySelector('.btn-delete-card').addEventListener('click', async (e) => {
      e.stopPropagation();
      if (!confirm('Tem certeza que deseja excluir este post?')) return;
      await fetch(`${API}/posts/${post.id}`, { method: 'DELETE' });
      loadPosts();
    });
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

  // Guarda os dados atuais no formulário de edição, para uso ao clicar em "Editar post"
  editPostTitle.value = post.title;
  editPostContent.value = post.content;

  commentsList.innerHTML = '';
  if (post.comments.length === 0) {
    commentsList.innerHTML = '<p>Nenhum comentário ainda.</p>';
  } else {
    post.comments.forEach((c) => {
      const div = document.createElement('div');
      div.className = 'comment-card';
      div.innerHTML = `
        <div class="comment-header">
          <div class="comment-author">${escapeHtml(c.author_name)}</div>
          <button class="btn-icon btn-delete-comment" title="Excluir comentário" data-id="${c.id}">Excluir</button>
        </div>
        <div>${escapeHtml(c.content)}</div>
      `;
      div.querySelector('.btn-delete-comment').addEventListener('click', async () => {
        if (!confirm('Excluir este comentário?')) return;
        await fetch(`${API}/comments/${c.id}`, { method: 'DELETE' });
        loadPostDetail(currentPostId);
      });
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

// ---------- Editar post existente ----------

document.getElementById('btn-edit-post').addEventListener('click', () => {
  postDetail.classList.add('hidden');
  formEditPost.classList.remove('hidden');
});

document.getElementById('btn-cancel-edit').addEventListener('click', () => {
  formEditPost.classList.add('hidden');
  postDetail.classList.remove('hidden');
});

formEditPost.addEventListener('submit', async (e) => {
  e.preventDefault();
  const title = editPostTitle.value.trim();
  const content = editPostContent.value.trim();

  await fetch(`${API}/posts/${currentPostId}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title, content }),
  });

  formEditPost.classList.add('hidden');
  postDetail.classList.remove('hidden');
  loadPostDetail(currentPostId);
});

// ---------- Excluir post (a partir da tela de detalhe) ----------

document.getElementById('btn-delete-post').addEventListener('click', async () => {
  if (!confirm('Tem certeza que deseja excluir este post? Os comentários também serão removidos.')) return;
  await fetch(`${API}/posts/${currentPostId}`, { method: 'DELETE' });
  showList();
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
