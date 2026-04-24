const express = require('express');
const fs = require('fs');
const path = require('path');
const { marked } = require('marked');
const bodyParser = require('body-parser');

const app = express();
const PORT = process.env.PORT || 3000;
const POSTS_DIR = path.join(__dirname, 'posts');

app.use(express.static('public'));
app.use(bodyParser.urlencoded({ extended: false }));

// List all posts
app.get('/', (req, res) => {
  fs.readdir(POSTS_DIR, (err, files) => {
    if (err) return res.status(500).send('Error reading posts directory.');
    const posts = files.filter(f => f.endsWith('.md'));
    let html = '<h1>Blog Posts</h1><ul>';
    posts.forEach(post => {
      const slug = post.replace(/\.md$/, '');
      html += `<li><a href="/post/${slug}">${slug}</a></li>`;
    });
    html += '</ul>';
    html += '<a href="/new">Add New Post</a>';
    res.send(html);
  });
});

// Render a post
app.get('/post/:slug', (req, res) => {
  const filePath = path.join(POSTS_DIR, req.params.slug + '.md');
  fs.readFile(filePath, 'utf8', (err, data) => {
    if (err) return res.status(404).send('Post not found.');
    const html = marked(data);
    res.send(`<a href="/">&larr; Back</a><hr>${html}`);
  });
});

// Show form to add new post
app.get('/new', (req, res) => {
  res.send(`
    <h1>New Post</h1>
    <form method="POST" action="/new">
      <input name="title" placeholder="Title" required><br>
      <textarea name="content" rows="10" cols="40" placeholder="Markdown content" required></textarea><br>
      <button type="submit">Add Post</button>
    </form>
    <a href="/">&larr; Back</a>
  `);
});

// Handle new post submission
app.post('/new', (req, res) => {
  const title = req.body.title.trim();
  const content = req.body.content;
  if (!title || !content) return res.status(400).send('Title and content required.');
  const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
  const filePath = path.join(POSTS_DIR, slug + '.md');
  fs.writeFile(filePath, `# ${title}\n\n${content}\n`, err => {
    if (err) return res.status(500).send('Error saving post.');
    res.redirect('/post/' + slug);
  });
});

app.listen(PORT, () => {
  console.log(`Blog app listening at http://localhost:${PORT}`);
});
