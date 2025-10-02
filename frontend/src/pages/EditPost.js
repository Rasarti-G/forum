import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useParams, useNavigate } from 'react-router-dom';

function EditPost() {
  const [formData, setFormData] = useState({
    title: '',
    content: '',
    imageUrl: '', // Added imageUrl
  });
  const [error, setError] = useState('');
  const { id } = useParams();
  const navigate = useNavigate();
  const token = localStorage.getItem('token');

  useEffect(() => {
    const fetchPost = async () => {
      try {
        const response = await axios.get(`http://localhost:8080/api/posts/${id}`);
        setFormData({ title: response.data.title, content: response.data.content });
      } catch (error) {
        console.error('Error fetching post for edit:', error);
        setError('Failed to load post for editing.');
      }
    };
    fetchPost();
  }, [id]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.put(`http://localhost:8080/api/posts/${id}`, formData, {
        headers: { Authorization: `Bearer ${token}` },
      });
      navigate(`/post/${id}`);
    } catch (err) {
      console.error('Error updating post:', err);
      setError('Error updating post. Please try again.');
    }
  };

  return (
    <div>
      <h2>Edit Post</h2>
      {error && <div className="alert alert-danger">{error}</div>}
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label>Title</label>
          <input
            type="text"
            className="form-control"
            name="title"
            value={formData.title}
            onChange={handleChange}
            required
          />
        </div>
        <div className="form-group">
          <label>Content</label>
          <textarea
            className="form-control"
            name="content"
            rows="5"
            value={formData.content}
            onChange={handleChange}
            required
          ></textarea>
        </div>
        <div className="form-group"> {/* New imageUrl input field */}
          <label>Image URL (Optional)</label>
          <input
            type="text"
            className="form-control"
            name="imageUrl"
            value={formData.imageUrl}
            onChange={handleChange}
          />
        </div>
        <button type="submit" className="btn btn-primary mt-3">Update Post</button>
      </form>
    </div>
  );
}

export default EditPost;
