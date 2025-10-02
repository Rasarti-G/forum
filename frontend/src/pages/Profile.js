import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useParams, Link } from 'react-router-dom';
import jwt_decode from 'jwt-decode';

function Profile() {
  const [userProfile, setUserProfile] = useState(null);
  const { email } = useParams();

  useEffect(() => {
    const fetchUserProfile = async () => {
      try {
        const response = await axios.get(`http://localhost:8080/api/users/${email}`);
        setUserProfile(response.data);
      } catch (error) {
        console.error('Error fetching user profile:', error);
      }
    };
    fetchUserProfile();
  }, [email]);

  if (!userProfile) return <div>Loading profile...</div>;

  return (
    <div>
      <h2>{userProfile.username}'s Profile</h2>
      <p>Email: {userProfile.email}</p>
      <h3>Posts by {userProfile.username}</h3>
      {userProfile.posts.length > 0 ? (
        <div className="list-group">
          {userProfile.posts.map(post => (
            <Link key={post.id} to={`/post/${post.id}`} className="list-group-item list-group-item-action">
              <div className="d-flex w-100 justify-content-between">
                <h5 className="mb-1">{post.title}</h5>
                <small>{new Date(post.createdAt).toLocaleDateString()}</small>
              </div>
              {post.imageUrl && ( // New: Display image if available
                <img src={post.imageUrl} alt={post.title} className="img-fluid mt-2" style={{ maxHeight: '200px', objectFit: 'cover' }} />
              )}
            </Link>
          ))}
        </div>
      ) : (
        <p>No posts yet.</p>
      )}
    </div>
  );
}

export default Profile;
