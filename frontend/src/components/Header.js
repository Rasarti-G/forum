import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { jwtDecode } from 'jwt-decode'; // Changed import

function Header() {
  const navigate = useNavigate();
  const token = localStorage.getItem('token');
  let userEmail = null;

  if (token) {
    try {
      const decodedToken = jwtDecode(token); // Changed usage
      userEmail = decodedToken.email;
    } catch (error) {
      console.error('Error decoding token:', error);
      localStorage.removeItem('token'); // Remove invalid token
    }
  }

  const handleLogout = () => {
    localStorage.removeItem('token');
    navigate('/login');
  };

  return (
    <header>
      <nav className="navbar navbar-expand-lg navbar-dark bg-dark">
        <div className="container">
          <Link className="navbar-brand" to="/">Application Forum</Link>
          <div className="collapse navbar-collapse">
            <ul className="navbar-nav me-auto"> {/* Changed ms-auto to me-auto to push other links to right */}
              <li className="nav-item">
                <Link className="nav-link" to="/help">Help</Link>
              </li>
              <li className="nav-item">
                <Link className="nav-link" to="/privacy-policy">Privacy Policy</Link>
              </li>
            </ul>
            <ul className="navbar-nav ms-auto">
              {token ? (
                <>
                  <li className="nav-item">
                    <Link className="nav-link" to={`/profile/${userEmail}`}>Profile</Link> {/* New Profile Link */}
                  </li>
                  <li className="nav-item">
                    <Link className="nav-link" to="/new-post">New Post</Link>
                  </li>
                  <li className="nav-item">
                    <button className="btn btn-link nav-link" onClick={handleLogout}>Logout</button>
                  </li>
                </>
              ) : (
                <>
                  <li className="nav-item">
                    <Link className="nav-link" to="/login">Login</Link>
                  </li>
                  <li className="nav-item">
                    <Link className="nav-link" to="/register">Register</Link>
                  </li>
                </>
              )}
            </ul>
          </div>
        </div>
      </nav>
    </header>
  );
}

export default Header;