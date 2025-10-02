import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';

function Home() {
  const [posts, setPosts] = useState([]);

  useEffect(() => {
    const fetchPosts = async () => {
      try {
        const response = await axios.get('http://localhost:8080/api/posts');
        setPosts(response.data);
      } catch (error) {
        console.error('Error fetching posts:', error);
      }
    };
    fetchPosts();
  }, []);

  return (
    <div>
      <h2>Posts</h2>
      <div className="list-group">
        {posts.map(post => (
          <Link key={post.id} to={`/post/${post.id}`} className="list-group-item list-group-item-action">
            <div className="d-flex w-100 justify-content-between">
              <h5 className="mb-1">{post.title}</h5>
              <small>{new Date(post.createdAt).toLocaleDateString()}</small>
            </div>
            <p className="mb-1">By <Link to={`/profile/${post.author}`}>{post.author}</Link></p>
          </Link>
        ))}
      </div>
    </div>
  );
}

export default Home;