import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import './css/notice.css';
import { supabase, ensureValidSession } from '../supabaseClient';

// 로컬 이미지 경로
// 로컬 이미지 경로
const arrowRightIcon = "/img/arrow-right.svg";

function Notice() {
  const navigate = useNavigate();
  const [selectedNotice, setSelectedNotice] = useState(null);
  const [notices, setNotices] = useState([]);
  const [loading, setLoading] = useState(true);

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

  // 더미 공지사항 데이터
  const dummyNotices = [
    { id: 'n1', title: '2026학년도 기숙사 입사 안내', date: '2026.03.01', content: '2026학년도 신입생 및 재학생 기숙사 입사를 환영합니다. 입사 시 준비물과 주의사항을 확인해 주세요.' },
    { id: 'n2', title: '기숙사 소방 대피 훈련 실시 안내', date: '2026.03.15', content: '이번 주 금요일 오후 7시에 전 관생 대상 소방 대피 훈련이 있습니다. 한 분도 빠짐없이 참여 바랍니다.' },
    { id: 'n3', title: '세탁실 이용 에티켓 준수 요청', date: '2026.03.20', content: '최근 세탁 완료 후 세탁물을 장시간 방치하는 사례가 빈번합니다. 다음 사용자를 위해 시간을 엄수해 주세요.' },
    { id: 'n4', title: '봄맞이 기숙사 대청소 안내', date: '2026.03.25', content: '다음 주 수요일은 기숙사 대청소의 날입니다. 각자 호실 내부 청소 및 개인 짐 정리를 완료해 주시기 바랍니다.' },
  ];

  // 공지사항 데이터 가져오기
  const fetchNotices = async () => {
    setLoading(true);
    try {
      // 세션 확인 및 갱신 시도
      try {
        await ensureValidSession();
      } catch (e) {
        console.warn('세션 없음, 더미 공지사항 사용');
        setNotices(dummyNotices);
        setLoading(false);
        return;
      }
      
      console.log('공지사항 데이터 가져오기 시작...');
      
      // 먼저 'notice' 테이블 시도
      let { data, error } = await supabase
        .from('notice')
        .select('*')
        .order('created_at', { ascending: false });

      // 에러가 있고 테이블을 찾을 수 없다면 'notices' 시도
      if (error && (error.message?.includes('relation') || error.message?.includes('does not exist'))) {
        const result = await supabase
          .from('notices')
          .select('*')
          .order('created_at', { ascending: false });
        data = result.data;
        error = result.error;
      }

      if (error || !data || data.length === 0) {
        console.log('DB에 데이터가 없거나 오류 발생, 더미 공지사항 사용');
        setNotices(dummyNotices);
      } else {
        // 데이터 포맷 변환
        const formattedNotices = (data || []).map(notice => ({
          id: notice.id,
          title: notice.title || '(제목 없음)',
          date: formatDate(notice.created_at),
          content: notice.content || '',
        }));
        setNotices(formattedNotices);
      }
    } catch (error) {
      console.error('공지사항 가져오기 중 오류, 더미 공지사항 사용:', error);
      setNotices(dummyNotices);
    } finally {
      setLoading(false);
    }
  };

  // 컴포넌트 마운트 시 공지사항 가져오기
  useEffect(() => {
    fetchNotices();
  }, []);

  const handleNoticeClick = (notice) => {
    setSelectedNotice(notice);
  };

  // 디버깅: 렌더링 시 notices 상태 확인
  console.log('Notice 컴포넌트 렌더링:', { loading, noticesCount: notices.length, notices });

  return (
    <div className="notice">
      <div className="notice-header">
        <button className="back-button" onClick={() => navigate('/')}>
          <img src={arrowRightIcon} alt="뒤로가기" className="back-icon" />
        </button>
        <div className="notice-header-content">
          <h1 className="notice-title">공지사항</h1>
          <p className="notice-date">{getCurrentDate()}</p>
        </div>
      </div>

      <div className="notice-list-container">
        {loading ? (
          <div style={{ padding: '20px', textAlign: 'center' }}>로딩 중...</div>
        ) : (
          <div className="notice-list">
            {notices.length === 0 ? (
              <div style={{ padding: '20px', textAlign: 'center' }}>공지사항이 없습니다.</div>
            ) : (
              notices.map((notice) => {
                console.log('공지사항 렌더링:', notice);
                return (
                  <div 
                    key={notice.id} 
                    className="notice-item"
                    onClick={() => handleNoticeClick(notice)}
                  >
                    <div className="notice-content">
                      <div className="notice-dot"></div>
                      <p className="notice-title-text">{notice.title}</p>
                    </div>
                    <p className="notice-date-text">{notice.date}</p>
                  </div>
                );
              })
            )}
          </div>
        )}
      </div>

      {/* 공지사항 상세 */}
      {selectedNotice && (
        <div className="notice-detail-container">
          <div className="notice-detail-header">
            <div className="notice-detail-title-section">
              <div className="notice-detail-title-row">
                <h2 className="notice-detail-title">{selectedNotice.title}</h2>
                <p className="notice-detail-date">{selectedNotice.date}</p>
              </div>
            </div>
          </div>
          <div className="notice-detail-content">
            <p>{selectedNotice.content}</p>
          </div>
        </div>
      )}
    </div>
  );
}

export default Notice;
