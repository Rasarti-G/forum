import React from 'react';
import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';
import Header from './components/Header';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Post from './pages/Post';
import NewPost from './pages/NewPost';
import PrivacyPolicy from './pages/PrivacyPolicy';
import Help from './pages/Help';
import Profile from './pages/Profile';
import EditPost from './pages/EditPost'; // New import

function App() {
  return (
    <Router>
      <Header />
      <main className="container mt-4">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/post/:id" element={<Post />} />
          <Route path="/new-post" element={<NewPost />} />
          <Route path="/privacy-policy" element={<PrivacyPolicy />} />
          <Route path="/help" element={<Help />} />
          <Route path="/profile/:email" element={<Profile />} />
          <Route path="/edit-post/:id" element={<EditPost />} /> {/* New route */}
        </Routes>
      </main>
    </Router>
  );
}

export default App;