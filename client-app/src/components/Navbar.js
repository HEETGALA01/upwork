import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import { io } from 'socket.io-client';
import './Navbar.css';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';
const SOCKET_URL = process.env.REACT_APP_SOCKET_URL || 'http://localhost:5000';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [unreadCount, setUnreadCount] = useState(0);
  const socketRef = React.useRef(null);

  useEffect(() => {
    if (user) {
      fetchUnreadCount();
      setupSocket();
    }

    return () => {
      if (socketRef.current) {
        socketRef.current.disconnect();
      }
    };
  }, [user]);

  const setupSocket = () => {
    socketRef.current = io(SOCKET_URL);
    
    socketRef.current.emit('join', {
      userId: user.id,
      role: user.role
    });

    socketRef.current.on('newMessage', () => {
      fetchUnreadCount();
    });

    socketRef.current.on('messagesRead', () => {
      fetchUnreadCount();
    });
  };

  const fetchUnreadCount = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`${API_URL}/messages/conversations`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      const total = response.data.conversations.reduce((sum, conv) => 
        sum + conv.unreadCountClient, 0
      );
      setUnreadCount(total);
    } catch (error) {
      console.error('Error fetching unread count:', error);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <Link to="/dashboard" className="navbar-brand">
          <span className="brand-icon">M</span>
          MatchFlow
        </Link>
        
        <div className="navbar-menu">
          <Link to="/dashboard" className="nav-link">Home</Link>
          <Link to="/post-project" className="nav-link">Post Project</Link>
          <Link to="/messages" className="nav-link messages-link">
            Messages
            {unreadCount > 0 && (
              <span className="message-badge">{unreadCount}</span>
            )}
          </Link>
          
          <div className="navbar-user">
            <span className="user-avatar">{user?.name?.charAt(0).toUpperCase()}</span>
            <span className="user-name">{user?.name}</span>
            <button onClick={handleLogout} className="logout-btn">Logout</button>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
