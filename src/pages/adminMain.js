import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import './css/main.css';

// 로컬 이미지 경로
const arrowRightIcon = "/img/arrow-right.svg";

function AdminMain({ userInfo }) {
  const navigate = useNavigate();

  // 현재 날짜 포맷팅
  const getCurrentDate = () => {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');
    return `${year}.${month}.${day}`;
  };

  // 날짜 포맷팅 함수 (created_at을 YYYY.MM.DD 형식으로 변환)
  const formatDate = useCallback((dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}.${month}.${day}`;
  }, []);

  // 공지사항 데이터
  const [notices, setNotices] = useState([]);
  const [noticesLoading, setNoticesLoading] = useState(true);

  // 공지사항 데이터 가져오기 (하드코딩)
  const fetchNotices = useCallback(async () => {
    setNoticesLoading(true);
    try {
      // 하드코딩된 더미 데이터
      const dummyNotices = [
        { id: 1, title: '금주 금요일 위생검사 안내', date: '2025.03.21' },
        { id: 2, title: '금주 금요일 위생검사 안내', date: '2025.03.21' },
        { id: 3, title: '금주 금요일 위생검사 안내', date: '2025.03.21' },
        { id: 4, title: '금주 금요일 위생검사 안내', date: '2025.03.21' },
      ];
      
      setNotices(dummyNotices);
    } catch (error) {
      console.error('공지사항 가져오기 중 오류:', error);
      setNotices([]);
    } finally {
      setNoticesLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchNotices();
  }, [fetchNotices]);

  // 알람 데이터
  const [alarms, setAlarms] = useState([]);
  const [alarmsLoading, setAlarmsLoading] = useState(true);

  // 상대 시간 계산 함수
  const getRelativeTime = useCallback((createdAt) => {
    if (!createdAt) return '방금';
    
    const now = new Date();
    const created = new Date(createdAt);
    const diffMs = now - created;
    const diffMins = Math.floor(diffMs / 60000);

    if (diffMins < 1) return '방금';
    if (diffMins < 60) return `${diffMins}분 전`;
    return formatDate(createdAt);
  }, [formatDate]);

  // 알람 데이터 가져오기 (하드코딩)
  const fetchAlarms = useCallback(async () => {
    setAlarmsLoading(true);
    try {
      // 하드코딩된 더미 데이터
      const dummyAlarms = [
        { id: 1, type: '세탁', message: '오늘 9:20 세탁 예약이 있어요!', time: '방금' },
        { id: 2, type: '세탁', message: '오늘 9:20 세탁 예약이 있어요!', time: '방금' },
        { id: 3, type: '세탁', message: '오늘 9:20 세탁 예약이 있어요!', time: '방금' },
        { id: 4, type: '세탁', message: '오늘 9:20 세탁 예약이 있어요!', time: '방금' },
      ];
      
      setAlarms(dummyAlarms);
    } catch (error) {
      console.error('알람 가져오기 중 오류:', error);
      setAlarms([]);
    } finally {
      setAlarmsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAlarms();
  }, [fetchAlarms]);

  // 규정 위반 데이터
  const [violations, setViolations] = useState([]);
  const [violationsLoading, setViolationsLoading] = useState(true);

  // 규정 위반 데이터 가져오기 (하드코딩)
  const fetchViolations = useCallback(async () => {
    setViolationsLoading(true);
    try {
      // 하드코딩된 더미 데이터
      const dummyViolations = [
        { id: 1, name: '홍길동', roomNumber: '401호', detail: '타호실 출입 적발' },
        { id: 2, name: '홍길동', roomNumber: '401호', detail: '타호실 출입 적발' },
        { id: 3, name: '홍길동', roomNumber: '401호', detail: '타호실 출입 적발' },
        { id: 4, name: '홍길동', roomNumber: '401호', detail: '타호실 출입 적발' },
      ];
      
      setViolations(dummyViolations);
    } catch (error) {
      console.error('규정 위반 가져오기 중 오류:', error);
      setViolations([]);
    } finally {
      setViolationsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchViolations();
  }, [fetchViolations]);

  // 신청 관리 데이터
  const [applications, setApplications] = useState([]);
  const [applicationsLoading, setApplicationsLoading] = useState(true);

  // 신청 관리 데이터 가져오기 (하드코딩)
  const fetchApplications = useCallback(async () => {
    setApplicationsLoading(true);
    try {
      // 하드코딩된 더미 데이터
      const dummyApplications = [
        { id: 1, name: '주다인', roomNumber: '417호', type: '잔류', location: '전라남도 광양시' },
        { id: 2, name: '주다인', roomNumber: '417호', type: '외박', location: '전라남도 광양시' },
        { id: 3, name: '주다인', roomNumber: '417호', type: '외박', location: '전라남도 광양시' },
        { id: 4, name: '주다인', roomNumber: '417호', type: '잔류', location: '전라남도 광양시' },
      ];
      
      setApplications(dummyApplications);
    } catch (error) {
      console.error('신청 관리 가져오기 중 오류:', error);
      setApplications([]);
    } finally {
      setApplicationsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchApplications();
  }, [fetchApplications]);

  // 커뮤니티 데이터
  const [communityPosts, setCommunityPosts] = useState([]);
  const [communityLoading, setCommunityLoading] = useState(true);

  // 커뮤니티 게시글 가져오기 (하드코딩)
  const fetchCommunityPosts = useCallback(async () => {
    setCommunityLoading(true);
    try {
      // 하드코딩된 더미 데이터
      const dummyPosts = [
        { id: 1, category: '분실', title: '분실 노란색 충전기 잃어버리신 분', time: '03:14' },
        { id: 2, category: '분실', title: '분실 노란색 충전기 잃어버리신 분', time: '03:14' },
        { id: 3, category: '분실', title: '분실 노란색 충전기 잃어버리신 분', time: '03:14' },
        { id: 4, category: '분실', title: '분실 노란색 충전기 잃어버리신 분', time: '03:14' },
      ];
      
      setCommunityPosts(dummyPosts);
    } catch (error) {
      console.error('커뮤니티 게시글 가져오기 중 오류:', error);
      setCommunityPosts([]);
    } finally {
      setCommunityLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCommunityPosts();
  }, [fetchCommunityPosts]);

  return (
    <div className="home">
      <div className="home-header">
        <h1 className="home-title">홈</h1>
        <p className="home-date">{getCurrentDate()}</p>
      </div>

      <div className="home-grid">
        {/* 사감 프로필 카드 */}
        <div className="home-card user-summary-card">
          <div className="user-summary-content">
            <div className="user-avatar" style={userInfo?.profile_image ? { backgroundImage: `url(${userInfo.profile_image})`, backgroundSize: 'cover', backgroundPosition: 'center' } : {}}></div>
            <div className="user-info">
              <p className="user-room">사감</p>
              <p className="user-name">{userInfo?.name || '홍길동'}</p>
              <p className="user-phone">{userInfo?.phone || '010-1234-5678'}</p>
              <p className="user-schedule">근무 {userInfo?.work_schedule || '월·수·금'}</p>
            </div>
          </div>
        </div>

        {/* 공지사항 */}
        <div className="home-card notice-card">
          <div className="card-header" style={{ cursor: 'pointer' }} onClick={() => navigate('/notice')}>
            <h3 className="card-title">공지사항</h3>
            <img src={arrowRightIcon} alt="더보기" className="arrow-icon" />
          </div>
          <div className="notice-list">
            {noticesLoading ? (
              <div style={{ padding: '10px', textAlign: 'center', fontSize: '14px' }}>로딩 중...</div>
            ) : notices.length === 0 ? (
              <div style={{ padding: '10px', textAlign: 'center', fontSize: '14px' }}>공지사항이 없습니다.</div>
            ) : (
              notices.map((notice) => (
                <div key={notice.id} className="notice-item">
                  <div className="notice-content">
                    <div className="notice-dot"></div>
                    <p className="notice-title">{notice.title}</p>
                  </div>
                  <p className="notice-date">{notice.date}</p>
                </div>
              ))
            )}
          </div>
        </div>

        {/* 알람 */}
        <div className="home-card alarm-card">
          <div className="card-header" style={{ cursor: 'pointer' }} onClick={() => navigate('/alarm')}>
            <h3 className="card-title">알람</h3>
            <img src={arrowRightIcon} alt="더보기" className="arrow-icon" />
          </div>
          <div className="alarm-list">
            {alarmsLoading ? (
              <div style={{ padding: '10px', textAlign: 'center', fontSize: '14px' }}>로딩 중...</div>
            ) : alarms.length === 0 ? (
              <div style={{ padding: '10px', textAlign: 'center', fontSize: '14px' }}>알람이 없습니다.</div>
            ) : (
              alarms.map((alarm) => (
                <div key={alarm.id} className="alarm-item">
                  <div className="alarm-content">
                    <span className="alarm-type">{alarm.type}</span>
                    <p className="alarm-message">{alarm.message}</p>
                  </div>
                  <p className="alarm-time">{alarm.time}</p>
                </div>
              ))
            )}
          </div>
        </div>

        {/* 규정 위반 */}
        <div className="home-card violation-card">
          <div className="card-header" style={{ cursor: 'pointer' }} onClick={() => navigate('/management')}>
            <h3 className="card-title">규정 위반</h3>
            <img src={arrowRightIcon} alt="더보기" className="arrow-icon" />
          </div>
          <div className="violation-list">
            {violationsLoading ? (
              <div style={{ padding: '10px', textAlign: 'center', fontSize: '14px' }}>로딩 중...</div>
            ) : violations.length === 0 ? (
              <div style={{ padding: '10px', textAlign: 'center', fontSize: '14px' }}>규정 위반 내역이 없습니다.</div>
            ) : (
              violations.map((violation) => (
                <div key={violation.id} className="violation-item">
                  <div className="violation-avatar"></div>
                  <div className="violation-content">
                    <p className="violation-name">{violation.name}</p>
                    <p className="violation-room">{violation.roomNumber}</p>
                    <p className="violation-detail">{violation.detail}</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* 신청 관리 */}
        <div className="home-card application-card">
          <div className="card-header" style={{ cursor: 'pointer' }} onClick={() => navigate('/application')}>
            <h3 className="card-title">신청관리</h3>
            <img src={arrowRightIcon} alt="더보기" className="arrow-icon" />
          </div>
          <div className="application-list">
            {applicationsLoading ? (
              <div style={{ padding: '10px', textAlign: 'center', fontSize: '14px' }}>로딩 중...</div>
            ) : applications.length === 0 ? (
              <div style={{ padding: '10px', textAlign: 'center', fontSize: '14px' }}>신청 내역이 없습니다.</div>
            ) : (
              applications.map((app) => (
                <div key={app.id} className="application-item">
                  <div className="application-avatar"></div>
                  <div className="application-content">
                    <p className="application-name">{app.name}</p>
                    <p className="application-room">{app.roomNumber}</p>
                    <p className="application-location">{app.location}</p>
                  </div>
                  <button className={`application-status ${app.type === '외박' ? 'out' : 'stay'}`}>
                    {app.type}
                  </button>
                </div>
              ))
            )}
          </div>
        </div>

        {/* 커뮤니티 */}
        <div className="home-card community-card">
          <div className="card-header" style={{ cursor: 'pointer' }} onClick={() => navigate('/community')}>
            <h3 className="card-title">커뮤니티</h3>
            <img src={arrowRightIcon} alt="더보기" className="arrow-icon" />
          </div>
          <div className="community-list">
            {communityLoading ? (
              <div style={{ padding: '20px', textAlign: 'center', color: '#999' }}>
                커뮤니티 게시글을 불러오는 중...
              </div>
            ) : communityPosts.length > 0 ? (
              communityPosts.map((post) => (
                <div key={post.id} className="community-item">
                  <div className="community-content">
                    <span className="community-category">{post.category}</span>
                    <p className="community-title">{post.title}</p>
                  </div>
                  <p className="community-time">{post.time}</p>
                </div>
              ))
            ) : (
              <div style={{ padding: '20px', textAlign: 'center', color: '#999' }}>
                커뮤니티 게시글이 없습니다.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default AdminMain;

