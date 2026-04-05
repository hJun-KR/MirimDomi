import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import './css/application.css';

function AdminApplication({ userInfo }) {
  const navigate = useNavigate();
  const [selectedMainTab, setSelectedMainTab] = useState('외박/잔류');
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // 현재 날짜 상태
  const [currentDate, setCurrentDate] = useState(new Date());

  // 현재 날짜 포맷팅
  const getCurrentDate = () => {
    const year = currentDate.getFullYear();
    const month = String(currentDate.getMonth() + 1).padStart(2, '0');
    const day = String(currentDate.getDate()).padStart(2, '0');
    return `${year}.${month}.${day}`;
  };

  // 요일 이름 가져오기
  const getDayName = (date) => {
    const days = ['일', '월', '화', '수', '목', '금', '토'];
    return days[date.getDay()];
  };

  // 날짜 포맷팅 함수
  const formatDate = useCallback((dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}.${month}.${day}`;
  }, []);

  // 현재 달 이름 가져오기 (사용되지 않지만 호환성을 위해 유지)
  const getCurrentMonthName = () => {
    const month = currentDate.getMonth() + 1;
    return `${month}월`;
  };

  // 날짜 이동 함수
  const handleDatePrev = () => {
    const newDate = new Date(currentDate);
    newDate.setDate(newDate.getDate() - 1);
    setCurrentDate(newDate);
  };

  const handleDateNext = () => {
    const newDate = new Date(currentDate);
    newDate.setDate(newDate.getDate() + 1);
    setCurrentDate(newDate);
  };

  // 외박/잔류 신청 데이터 가져오기 (하드코딩)
  const fetchLeaveApplications = useCallback(async () => {
    setLoading(true);
    try {
      // 하드코딩된 더미 데이터
      const dummyApplications = [
        { id: 1, name: '주다인', roomNumber: '417호', address: '전라남도 광양시', type: '외박', date: '2025-11-09', status: 'pending' },
        { id: 2, name: '주다인', roomNumber: '417호', address: '전라남도 광양시', type: '잔류', date: '2025-11-09', status: 'pending' },
        { id: 3, name: '주다인', roomNumber: '417호', address: '전라남도 광양시', type: '외박', date: '2025-11-09', status: 'pending' },
        { id: 4, name: '주다인', roomNumber: '417호', address: '전라남도 광양시', type: '외박', date: '2025-11-09', status: 'pending' },
        { id: 5, name: '주다인', roomNumber: '417호', address: '전라남도 광양시', type: '외박', date: '2025-11-09', status: 'pending' },
        { id: 6, name: '주다인', roomNumber: '417호', address: '전라남도 광양시', type: '잔류', date: '2025-11-09', status: 'pending' },
        { id: 7, name: '주다인', roomNumber: '417호', address: '전라남도 광양시', type: '외박', date: '2025-11-09', status: 'pending' },
        { id: 8, name: '주다인', roomNumber: '417호', address: '전라남도 광양시', type: '외박', date: '2025-11-09', status: 'pending' },
        { id: 9, name: '주다인', roomNumber: '417호', address: '전라남도 광양시', type: '잔류', date: '2025-11-09', status: 'pending' },
      ];
      
      setApplications(dummyApplications);
    } catch (error) {
      console.error('외박/잔류 신청 가져오기 중 오류:', error);
      setApplications([]);
    } finally {
      setLoading(false);
    }
  }, [currentDate]);

  // 외출 신청 데이터 가져오기 (하드코딩)
  const fetchExitApplications = useCallback(async () => {
    setLoading(true);
    try {
      // 하드코딩된 더미 데이터
      const dummyApplications = [
        { id: 1, name: '주다인', roomNumber: '417호', address: '전라남도 광양시', reason: '외출 사유', date: '2025-11-09', status: 'pending' },
        { id: 2, name: '주다인', roomNumber: '417호', address: '전라남도 광양시', reason: '외출 사유', date: '2025-11-09', status: 'pending' },
        { id: 3, name: '주다인', roomNumber: '417호', address: '전라남도 광양시', reason: '외출 사유', date: '2025-11-09', status: 'pending' },
        { id: 4, name: '주다인', roomNumber: '417호', address: '전라남도 광양시', reason: '외출 사유', date: '2025-11-09', status: 'pending' },
        { id: 5, name: '주다인', roomNumber: '417호', address: '전라남도 광양시', reason: '외출 사유', date: '2025-11-09', status: 'pending' },
        { id: 6, name: '주다인', roomNumber: '417호', address: '전라남도 광양시', reason: '외출 사유', date: '2025-11-09', status: 'pending' },
        { id: 7, name: '주다인', roomNumber: '417호', address: '전라남도 광양시', reason: '외출 사유', date: '2025-11-09', status: 'pending' },
        { id: 8, name: '주다인', roomNumber: '417호', address: '전라남도 광양시', reason: '외출 사유', date: '2025-11-09', status: 'pending' },
        { id: 9, name: '주다인', roomNumber: '417호', address: '전라남도 광양시', reason: '외출 사유', date: '2025-11-09', status: 'pending' },
      ];
      
      setApplications(dummyApplications);
    } catch (error) {
      console.error('외출 신청 가져오기 중 오류:', error);
      setApplications([]);
    } finally {
      setLoading(false);
    }
  }, [currentDate]);

  // 외출 신청 승인 처리 (하드코딩 - 목록에서만 제거)
  const handleApproveExit = async (applicationId) => {
    try {
      // 하드코딩: 목록에서만 제거 (나중에 Supabase 연결 시 DB 업데이트 추가)
      setApplications(prev => prev.filter(app => app.id !== applicationId));
    } catch (error) {
      console.error('외출 신청 승인 중 오류:', error);
      alert('승인 처리 중 오류가 발생했습니다: ' + (error.message || '알 수 없는 오류'));
    }
  };

  // 탭 변경 시 데이터 가져오기
  useEffect(() => {
    if (selectedMainTab === '외박/잔류') {
      fetchLeaveApplications();
    } else {
      fetchExitApplications();
    }
  }, [selectedMainTab, currentDate, fetchLeaveApplications, fetchExitApplications]);

  return (
    <div className="application">
      <div className="application-header">
        <h1 className="application-title">신청 관리</h1>
        <p className="application-date">{getCurrentDate()}</p>
      </div>

      {/* 날짜 네비게이션 */}
      <div className="date-navigation">
        <button className="date-nav-btn" onClick={handleDatePrev}>←</button>
        <span className="date-display">
          {getCurrentDate()} {getDayName(currentDate)}
        </span>
        <button className="date-nav-btn" onClick={handleDateNext}>→</button>
      </div>

      {/* 상단 탭 */}
      <div className="main-tabs">
        <button
          className={`main-tab ${selectedMainTab === '외박/잔류' ? 'active' : ''}`}
          onClick={() => setSelectedMainTab('외박/잔류')}
        >
          외박/잔류
        </button>
        <button
          className={`main-tab ${selectedMainTab === '외출' ? 'active' : ''}`}
          onClick={() => setSelectedMainTab('외출')}
        >
          외출
        </button>
      </div>

      {/* 신청 목록 */}
      <div className="application-list-container">
        {loading ? (
          <div style={{ padding: '20px', textAlign: 'center' }}>로딩 중...</div>
        ) : applications.length === 0 ? (
          <div style={{ padding: '20px', textAlign: 'center' }}>신청 내역이 없습니다.</div>
        ) : (
          <div className="application-list">
            {applications.map((app) => (
              <div key={app.id} className="application-list-item">
                <div className="application-avatar"></div>
                <div className="application-info">
                  <p className="application-name">{app.name}</p>
                  <p className="application-room">{app.roomNumber}</p>
                  <p className="application-address">{app.address}</p>
                  {selectedMainTab === '외출' && app.reason && (
                    <p className="application-reason">{app.reason}</p>
                  )}
                </div>
                {selectedMainTab === '외박/잔류' && (
                  <button className={`application-status-btn ${app.type === '외박' ? 'out' : 'stay'}`}>
                    {app.type}
                  </button>
                )}
                {selectedMainTab === '외출' && (
                  <button 
                    className="application-check-btn"
                    onClick={() => handleApproveExit(app.id)}
                    title="승인"
                  >
                    <img src="/img/check-icon.svg" alt="승인" />
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default AdminApplication;

