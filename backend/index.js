
const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');

const app = express();
const port = 8080;

app.use(cors());
app.use(bodyParser.json());

const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');
const { v4: uuidv4 } = require('uuid');
const { readData, writeData } = require('./db');

const JWT_SECRET = 'your-super-secret-key'; // In a real app, use an environment variable

app.get('/', (req, res) => {
  res.send('Hello from the Application Forum backend!');
});

// Register a new user
app.post('/api/register', async (req, res) => {
  const { username, email, password } = req.body;
  const users = readData('users.json');

  if (users.find(user => user.email === email)) {
    return res.status(400).json({ message: 'User with this email already exists' });
  }

  const hashedPassword = await bcrypt.hash(password, 10);
  const newUser = { id: uuidv4(), username, email, password: hashedPassword };
  users.push(newUser);
  writeData('users.json', users);

  res.status(201).json({ message: 'User registered successfully' });
});

// Login a user
app.post('/api/login', async (req, res) => {
  const { email, password } = req.body;
  const users = readData('users.json');
  const user = users.find(user => user.email === email);

  if (!user) {
    return res.status(400).json({ message: 'Invalid email or password' });
  }

  const isPasswordValid = await bcrypt.compare(password, user.password);
  if (!isPasswordValid) {
    return res.status(400).json({ message: 'Invalid email or password' });
  }

  const token = jwt.sign({ userId: user.id, email: user.email }, JWT_SECRET, { expiresIn: '1h' });
  res.json({ token });
});

// Middleware to verify JWT
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (token == null) return res.sendStatus(401);

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) return res.sendStatus(403);
    req.user = user;
    next();
  });
};

// Get all posts
app.get('/api/posts', (req, res) => {
  const posts = readData('posts.json');
  res.json(posts);
});

// Create a new post
app.post('/api/posts', authenticateToken, (req, res) => {
  const { title, content, imageUrl } = req.body; // Added imageUrl
  const posts = readData('posts.json');
  const newPost = {
    id: uuidv4(),
    title,
    content,
    imageUrl: imageUrl || null, // Added imageUrl
    author: req.user.email,
    comments: [],
    createdAt: new Date().toISOString(),
  };
  posts.unshift(newPost);
  writeData('posts.json', posts);
  res.status(201).json(newPost);
});

// Get a single post
app.get('/api/posts/:id', (req, res) => {
  const posts = readData('posts.json');
  const post = posts.find(p => p.id === req.params.id);
  if (post) {
    res.json(post);
  } else {
    res.status(404).json({ message: 'Post not found' });
  }
});

// Add a comment to a post
app.post('/api/posts/:id/comments', authenticateToken, (req, res) => {
  const { text } = req.body;
  const posts = readData('posts.json');
  const postIndex = posts.findIndex(p => p.id === req.params.id);

  if (postIndex === -1) {
    return res.status(404).json({ message: 'Post not found' });
  }

  const newComment = {
    id: uuidv4(),
    text,
    author: req.user.email,
    createdAt: new Date().toISOString(),
  };

  posts[postIndex].comments.push(newComment);
  writeData('posts.json', posts);
  res.status(201).json(newComment);
});

// Get user profile and posts
app.get('/api/users/:email', (req, res) => {
  const userEmail = req.params.email;
  const users = readData('users.json');
  const posts = readData('posts.json');

  const user = users.find(u => u.email === userEmail);
  if (!user) {
    return res.status(404).json({ message: 'User not found' });
  }

  const userPosts = posts.filter(post => post.author === userEmail);

  // Exclude password from user object
  const { password, ...userProfile } = user;

  res.json({ ...userProfile, posts: userPosts });
});

// Update a post
app.put('/api/posts/:id', authenticateToken, (req, res) => {
  const { title, content, imageUrl } = req.body; // Added imageUrl
  const posts = readData('posts.json');
  const postIndex = posts.findIndex(p => p.id === req.params.id);

  if (postIndex === -1) {
    return res.status(404).json({ message: 'Post not found' });
  }

  if (posts[postIndex].author !== req.user.email) {
    return res.status(403).json({ message: 'Unauthorized to edit this post' });
  }

  posts[postIndex].title = title || posts[postIndex].title;
  posts[postIndex].content = content || posts[postIndex].content;
  posts[postIndex].imageUrl = imageUrl === undefined ? posts[postIndex].imageUrl : imageUrl; // Added imageUrl update logic
  writeData('posts.json', posts);
  res.json(posts[postIndex]);
});

// Delete a post
app.delete('/api/posts/:id', authenticateToken, (req, res) => {
  let posts = readData('posts.json');
  const postIndex = posts.findIndex(p => p.id === req.params.id);

  if (postIndex === -1) {
    return res.status(404).json({ message: 'Post not found' });
  }

  if (posts[postIndex].author !== req.user.email) {
    return res.status(403).json({ message: 'Unauthorized to delete this post' });
  }

  posts = posts.filter(p => p.id !== req.params.id);
  writeData('posts.json', posts);
  res.status(204).send(); // No content
});

// Update a comment
app.put('/api/posts/:postId/comments/:commentId', authenticateToken, (req, res) => {
  const { text } = req.body;
  const posts = readData('posts.json');
  const postIndex = posts.findIndex(p => p.id === req.params.postId);

  if (postIndex === -1) {
    return res.status(404).json({ message: 'Post not found' });
  }

  const commentIndex = posts[postIndex].comments.findIndex(c => c.id === req.params.commentId);
  if (commentIndex === -1) {
    return res.status(404).json({ message: 'Comment not found' });
  }

  if (posts[postIndex].comments[commentIndex].author !== req.user.email) {
    return res.status(403).json({ message: 'Unauthorized to edit this comment' });
  }

  posts[postIndex].comments[commentIndex].text = text || posts[postIndex].comments[commentIndex].text;
  writeData('posts.json', posts);
  res.json(posts[postIndex].comments[commentIndex]);
});

// Delete a comment
app.delete('/api/posts/:postId/comments/:commentId', authenticateToken, (req, res) => {
  const posts = readData('posts.json');
  const postIndex = posts.findIndex(p => p.id === req.params.postId);

  if (postIndex === -1) {
    return res.status(404).json({ message: 'Post not found' });
  }

  const commentIndex = posts[postIndex].comments.findIndex(c => c.id === req.params.commentId);
  if (commentIndex === -1) {
    return res.status(404).json({ message: 'Comment not found' });
  }

  if (posts[postIndex].comments[commentIndex].author !== req.user.email) {
    return res.status(403).json({ message: 'Unauthorized to delete this comment' });
  }

  posts[postIndex].comments = posts[postIndex].comments.filter(c => c.id !== req.params.commentId);
  writeData('posts.json', posts);
  res.status(204).send(); // No content
});

app.listen(port, () => {
  console.log(`Server is running on http://localhost:${port}`);
});
