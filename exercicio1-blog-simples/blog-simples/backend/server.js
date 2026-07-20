const express = require('express');
const pool = require('./db');

const app = express();
app.use(express.json());

// Middleware simples para capturar erros de rotas assíncronas
const asyncHandler = (fn) => (req, res, next) => fn(req, res, next).catch(next);

// ---------- POSTS ----------

// Listar todos os posts (mais recentes primeiro), com contagem de comentários
app.get('/api/posts', asyncHandler(async (req, res) => {
  const result = await pool.query(`
    SELECT p.id, p.author_name, p.title, p.content, p.created_at,
           COUNT(c.id)::int AS comment_count
    FROM posts p
    LEFT JOIN comments c ON c.post_id = p.id
    GROUP BY p.id
    ORDER BY p.created_at DESC
  `);
  res.json(result.rows);
}));

// Criar um novo post
app.post('/api/posts', asyncHandler(async (req, res) => {
  const { author_name, title, content } = req.body;
  if (!author_name || !title || !content) {
    return res.status(400).json({ error: 'author_name, title e content são obrigatórios' });
  }
  const result = await pool.query(
    'INSERT INTO posts (author_name, title, content) VALUES ($1, $2, $3) RETURNING *',
    [author_name, title, content]
  );
  res.status(201).json(result.rows[0]);
}));

// Buscar um post específico, junto com seus comentários
app.get('/api/posts/:id', asyncHandler(async (req, res) => {
  const { id } = req.params;
  const postResult = await pool.query('SELECT * FROM posts WHERE id = $1', [id]);
  if (postResult.rows.length === 0) {
    return res.status(404).json({ error: 'Post não encontrado' });
  }
  const commentsResult = await pool.query(
    'SELECT * FROM comments WHERE post_id = $1 ORDER BY created_at ASC',
    [id]
  );
  res.json({ ...postResult.rows[0], comments: commentsResult.rows });
}));

// Atualizar um post
app.put('/api/posts/:id', asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { title, content } = req.body;
  const result = await pool.query(
    'UPDATE posts SET title = COALESCE($1, title), content = COALESCE($2, content) WHERE id = $3 RETURNING *',
    [title, content, id]
  );
  if (result.rows.length === 0) {
    return res.status(404).json({ error: 'Post não encontrado' });
  }
  res.json(result.rows[0]);
}));

// Remover um post (comentários são removidos em cascata)
app.delete('/api/posts/:id', asyncHandler(async (req, res) => {
  const { id } = req.params;
  const result = await pool.query('DELETE FROM posts WHERE id = $1 RETURNING id', [id]);
  if (result.rows.length === 0) {
    return res.status(404).json({ error: 'Post não encontrado' });
  }
  res.status(204).send();
}));

// ---------- COMENTÁRIOS ----------

// Adicionar um comentário a um post (identificado pelo nome escolhido na hora)
app.post('/api/posts/:id/comments', asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { author_name, content } = req.body;
  if (!author_name || !content) {
    return res.status(400).json({ error: 'author_name e content são obrigatórios' });
  }
  const postExists = await pool.query('SELECT id FROM posts WHERE id = $1', [id]);
  if (postExists.rows.length === 0) {
    return res.status(404).json({ error: 'Post não encontrado' });
  }
  const result = await pool.query(
    'INSERT INTO comments (post_id, author_name, content) VALUES ($1, $2, $3) RETURNING *',
    [id, author_name, content]
  );
  res.status(201).json(result.rows[0]);
}));

// Remover um comentário
app.delete('/api/comments/:id', asyncHandler(async (req, res) => {
  const { id } = req.params;
  const result = await pool.query('DELETE FROM comments WHERE id = $1 RETURNING id', [id]);
  if (result.rows.length === 0) {
    return res.status(404).json({ error: 'Comentário não encontrado' });
  }
  res.status(204).send();
}));

// Rota de verificação de saúde da API
app.get('/api/health', (req, res) => res.json({ status: 'ok' }));

// Tratamento de erros
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: 'Erro interno do servidor' });
});

const PORT = 3000;
app.listen(PORT, () => {
  console.log(`Backend rodando na porta ${PORT}`);
});
