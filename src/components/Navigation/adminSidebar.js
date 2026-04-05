import React from 'react';
import { NavLink, Link, useLocation } from 'react-router-dom';
import './Sidebar.css';

// 로컬 이미지 경로
const homeIconActive = "/img/home-icon-active.svg";
const homeIcon = "/img/home-icon.svg";

const applicationIconActive = "/img/application-icon-active.svg";
const applicationIcon = "/img/application-icon.svg";

const communityIconActive = "/img/community-icon-active.svg";
const communityIcon = "/img/community-icon.svg";

const noticeIconActive = "/img/notice-icon-active.svg";
const noticeIcon = "/img/notice-icon.svg";

function Sidebar({ userInfo, onLogout }) {
  const location = useLocation();

  const isActive = (path, exact) => {
    if (path === '/admin') {
      return location.pathname === '/admin';
    }
    if (exact) {
      return location.pathname === path;
    }
    return location.pathname.startsWith(path);
  };

  const menuItems = [
    { path: '/admin', label: '홈', iconActive: homeIconActive, icon: homeIcon, exact: true },
    { path: '/admin/application', label: '신청 관리', iconActive: applicationIconActive, icon: applicationIcon, exact: false },
    { path: '/admin/notice', label: '공지사항', iconActive: noticeIconActive, icon: noticeIcon, exact: false },
    { path: '/admin/management', label: '학생 관리', iconActive: communityIconActive, icon: communityIcon, exact: false }
  ];

  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <Link to="/admin" className="sidebar-brand">
          미림도미
        </Link>
      </div>
      <nav className="sidebar-nav">
        {menuItems.map((item) => {
          const active = isActive(item.path, item.exact);
          const isNotice = item.path === '/admin/notice';
          return (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.exact}
              className={`sidebar-item ${active ? 'active' : ''} ${isNotice ? 'notice-item' : ''}`}
              style={isNotice ? { gap: '12px' } : {}}
            >
              <div className="sidebar-icon-wrapper">
                <img 
                  src={active ? item.iconActive : item.icon} 
                  alt={item.label} 
                  className={`sidebar-icon ${isNotice ? 'notice-icon' : ''}`}
                />
              </div>
              <span className="sidebar-label">{item.label}</span>
            </NavLink>
          );
        })}
      </nav>
      <div className="sidebar-footer">
        <div className="sidebar-user">
          <span className="sidebar-user-name">{userInfo?.name || '사용자'}</span>
        </div>
        <button onClick={onLogout} className="sidebar-logout">
          로그아웃
        </button>
      </div>
    </aside>
  );
}

export default Sidebar;

