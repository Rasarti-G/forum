import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { jwtDecode } from 'jwt-decode'; // Changed import

function Post() {
  const [post, setPost] = useState(null);
  const [comment, setComment] = useState('');
  const { id } = useParams();
  const navigate = useNavigate();
  const token = localStorage.getItem('token');
  let currentUserEmail = null;

  if (token) {
    try {
      const decodedToken = jwtDecode(token); // Changed usage
      currentUserEmail = decodedToken.email;
    } catch (error) {
      console.error('Error decoding token:', error);
      localStorage.removeItem('token');
    }
  }

  useEffect(() => {
    const fetchPost = async () => {
      try {
        const response = await axios.get(`http://localhost:8080/api/posts/${id}`);
        setPost(response.data);
      } catch (error) {
        console.error('Error fetching post:', error);
      }
    };
    fetchPost();
  }, [id]);

  const handleCommentSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await axios.post(
        `http://localhost:8080/api/posts/${id}/comments`,
        { text: comment },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setPost({ ...post, comments: [...post.comments, response.data] });
      setComment('');
    } catch (error) {
      console.error('Error adding comment:', error);
    }
  };

  const handleDeletePost = async () => {
    if (window.confirm('Are you sure you want to delete this post?')) {
      try {
        await axios.delete(`http://localhost:8080/api/posts/${id}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        navigate('/'); // Redirect to home after deletion
      } catch (error) {
        console.error('Error deleting post:', error);
        alert('Failed to delete post.');
      }
    }
  };

  const handleDeleteComment = async (commentId) => {
    if (window.confirm('Are you sure you want to delete this comment?')) {
      try {
        await axios.delete(`http://localhost:8080/api/posts/${id}/comments/${commentId}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setPost({ ...post, comments: post.comments.filter(c => c.id !== commentId) });
      } catch (error) {
        console.error('Error deleting comment:', error);
        alert('Failed to delete comment.');
      }
    }
  };

  if (!post) return <div>Loading...</div>;

  const isPostAuthor = currentUserEmail === post.author;

  return (
    <div>
      <h2>{post.title}</h2>
      <p>By <Link to={`/profile/${post.author}`}>{post.author}</Link> on {new Date(post.createdAt).toLocaleDateString()}</p>
      {isPostAuthor && (
        <div className="mb-3">
          <Link to={`/edit-post/${post.id}`} className="btn btn-secondary btn-sm me-2">Edit Post</Link>
          <button onClick={handleDeletePost} className="btn btn-danger btn-sm">Delete Post</button>
        </div>
      )}
      {post.imageUrl && ( // New: Display image if available
        <img src={post.imageUrl} alt={post.title} className="img-fluid mb-3" style={{ maxHeight: '400px', objectFit: 'cover' }} />
      )}
      <div className="card">
        <div className="card-body">
          {post.content}
        </div>
      </div>

      <hr />

      <h4>Comments</h4>
      {post.comments.map(c => (
        <div key={c.id} className="card mt-2">
          <div className="card-body">
            <p>{c.text}</p>
            <small className="text-muted">By <Link to={`/profile/${c.author}`}>{c.author}</Link> on {new Date(c.createdAt).toLocaleDateString()}</small>
            {currentUserEmail === c.author && (
              <div className="mt-2">
                {/* <button className="btn btn-secondary btn-sm me-2">Edit</button> */} {/* Edit comment not implemented yet */}
                <button onClick={() => handleDeleteComment(c.id)} className="btn btn-danger btn-sm">Delete</button>
              </div>
            )}
          </div>
        </div>
      ))}

      {token && (
        <form onSubmit={handleCommentSubmit} className="mt-4">
          <h4>Add a Comment</h4>
          <div className="form-group">
            <textarea
              className="form-control"
              rows="3"
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              required
            ></textarea>
          </div>
          <button type="submit" className="btn btn-primary mt-2">Submit</button>
        </form>
      )}
    </div>
  );
}

export default Post;