import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import './css/alarm.css';

// 로컬 이미지 경로
const arrowRightIcon = "/img/arrow-right.svg";

function Alarm({ userInfo }) {
  const navigate = useNavigate();
  const [selectedAlarm, setSelectedAlarm] = useState(null);
  const [alarms, setAlarms] = useState([]);
  const [alarmsLoading, setAlarmsLoading] = useState(true);

  // 현재 날짜 포맷팅
  const getCurrentDate = () => {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');
    return `${year}.${month}.${day}`;
  };

  // 날짜 포맷팅 함수 (created_at을 YYYY.MM.DD 형식으로 변환)
  const formatDate = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}.${month}.${day}`;
  };

  // 시간:분 형식으로 변환하는 함수
  const getTimeFormat = (createdAt) => {
    if (!createdAt) return '';
    
    const date = new Date(createdAt);
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    return `${hours}:${minutes}`;
  };

  // 알람 데이터 가져오기 (하드코딩)
  const fetchAlarms = async () => {
    setAlarmsLoading(true);
    try {
      // 하드코딩된 더미 데이터
      const dummyAlarms = [
        {
          id: 1,
          type: '세탁',
          message: '오늘 9:20 세탁 예약이 있어요!',
          time: '09:20',
          detail: '오늘 오전 9시 20분에 세탁기 예약이 있습니다. 세탁물을 미리 준비해주세요.',
          created_at: new Date().toISOString(),
          is_read: false,
        },
        {
          id: 2,
          type: '외출',
          message: '외출 신청이 승인되었습니다.',
          time: '08:15',
          detail: '2025년 3월 21일 외출 신청이 승인되었습니다. 외출 시간을 준수해주세요.',
          created_at: new Date().toISOString(),
          is_read: false,
        },
        {
          id: 3,
          type: '공지',
          message: '새로운 공지사항이 등록되었습니다.',
          time: '07:30',
          detail: '금주 금요일 위생검사 안내 공지사항이 등록되었습니다. 확인해주세요.',
          created_at: new Date().toISOString(),
          is_read: false,
        },
        {
          id: 4,
          type: '세탁',
          message: '세탁 예약 시간이 다가옵니다.',
          time: '06:45',
          detail: '세탁 예약 시간 30분 전입니다. 세탁물을 준비해주세요.',
          created_at: new Date().toISOString(),
          is_read: false,
        },
        {
          id: 5,
          type: '외박',
          message: '외박 신청이 승인되었습니다.',
          time: '어제',
          detail: '2025년 3월 20일 외박 신청이 승인되었습니다. 복귀 시간을 준수해주세요.',
          created_at: new Date().toISOString(),
          is_read: false,
        },
      ];

      setAlarms(dummyAlarms);
    } catch (error) {
      console.error('알람 가져오기 중 오류:', error);
      setAlarms([]);
    } finally {
      setAlarmsLoading(false);
    }
  };

  // 컴포넌트 마운트 시 알람 가져오기
  useEffect(() => {
    fetchAlarms();
  }, []);

  const handleAlarmClick = (alarm) => {
    setSelectedAlarm(alarm);
  };

  return (
    <div className="alarm">
      <div className="alarm-header">
        <button className="back-button" onClick={() => navigate('/')}>
          <img src={arrowRightIcon} alt="뒤로가기" className="back-icon" />
        </button>
        <div className="alarm-header-content">
          <h1 className="alarm-title">알람</h1>
          <p className="alarm-date">{getCurrentDate()}</p>
        </div>
      </div>

      <div className="alarm-list-container">
        <div className="alarm-list">
          {alarmsLoading ? (
            <div style={{ padding: '20px', textAlign: 'center', fontSize: '14px', color: '#999' }}>
              알람을 불러오는 중...
            </div>
          ) : alarms.length === 0 ? (
            <div style={{ padding: '20px', textAlign: 'center', fontSize: '14px', color: '#999' }}>
              알람이 없습니다.
            </div>
          ) : (
            alarms.map((alarm) => (
              <div 
                key={alarm.id} 
                className="alarm-item"
                onClick={() => handleAlarmClick(alarm)}
              >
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

      {/* 알람 상세 */}
      {selectedAlarm && (
        <div className="alarm-detail-container">
          <div className="alarm-detail-header">
            <div className="alarm-detail-title-section">
              <div className="alarm-detail-title-row">
                <div className="alarm-detail-type-time">
                  <span className="alarm-detail-type">{selectedAlarm.type}</span>
                  <p className="alarm-detail-time">{selectedAlarm.time}</p>
                </div>
              </div>
            </div>
          </div>
          <div className="alarm-detail-content">
            <h3 className="alarm-detail-message">{selectedAlarm.message}</h3>
            <div className="alarm-detail-text">
              <p>{selectedAlarm.detail}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Alarm;
