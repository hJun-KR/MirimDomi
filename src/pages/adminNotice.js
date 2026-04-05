import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import './css/notice.css';

// 로컬 이미지 경로
// 로컬 이미지 경로
const arrowRightIcon = "/img/arrow-right.svg";

function AdminNotice() {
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


  // 공지사항 데이터 가져오기 (하드코딩)
  const fetchNotices = async () => {
    setLoading(true);
    try {
      const now = new Date();
      // 하드코딩된 더미 데이터 (현재 날짜 기준)
      const dummyNotices = [
        // 최근 (지난 한 달 이내)
        { 
          id: 1, 
          title: '[최근 와이파이 오류 관련 안내]', 
          date: '2025.03.21',
          description: '최근 와이파이가 끊기는 일이 많다고 제보가 들어오는데, 그거 다음주 금요일에 함기훈 선생님이 오셔서 고쳐주신다고..',
          content: '나는 아무 걱정도 없이 가을 속의 별들을 다 헬 듯합니다.\n\n아침에도 이렇게 별이 떠 있는 것을 보았습니다.\n\n나는 아무 걱정도 없이 가을 속의 별들을 다 헬 듯합니다.\n\n아침에도 이렇게 별이 떠 있는 것을 보았습니다.\n\n나는 아무 걱정도 없이 가을 속의 별들을 다 헬 듯합니다.\n\n아침에도 이렇게 별이 떠 있는 것을 보았습니다.',
          author: '사감 선생님',
          createdAt: new Date(now.getFullYear(), now.getMonth() - 1, 21)
        },
        { 
          id: 2, 
          title: '[최근 와이파이 오류 관련 안내]', 
          date: '2025.03.21',
          description: '최근 와이파이가 끊기는 일이 많다고 제보가 들어오는데, 그거 다음주 금요일에 함기훈 선생님이 오셔서 고쳐주신다고..',
          content: '나는 아무 걱정도 없이 가을 속의 별들을 다 헬 듯합니다.\n\n아침에도 이렇게 별이 떠 있는 것을 보았습니다.',
          author: '사감 선생님',
          createdAt: new Date(now.getFullYear(), now.getMonth() - 1, 20)
        },
        { 
          id: 3, 
          title: '[최근 와이파이 오류 관련 안내]', 
          date: '2025.03.21',
          description: '최근 와이파이가 끊기는 일이 많다고 제보가 들어오는데, 그거 다음주 금요일에 함기훈 선생님이 오셔서 고쳐주신다고..',
          content: '나는 아무 걱정도 없이 가을 속의 별들을 다 헬 듯합니다.\n\n아침에도 이렇게 별이 떠 있는 것을 보았습니다.',
          author: '사감 선생님',
          createdAt: new Date(now.getFullYear(), now.getMonth() - 1, 19)
        },
        // 지난 한 달 (한 달 전 ~ 두 달 전)
        { 
          id: 4, 
          title: '[최근 와이파이 오류 관련 안내]', 
          date: '2025.02.15',
          description: '최근 와이파이가 끊기는 일이 많다고 제보가 들어오는데, 그거 다음주 금요일에 함기훈 선생님이 오셔서 고쳐주신다고..',
          content: '나는 아무 걱정도 없이 가을 속의 별들을 다 헬 듯합니다.\n\n아침에도 이렇게 별이 떠 있는 것을 보았습니다.',
          author: '사감 선생님',
          createdAt: new Date(now.getFullYear(), now.getMonth() - 2, 15)
        },
        { 
          id: 5, 
          title: '[최근 와이파이 오류 관련 안내]', 
          date: '2025.02.10',
          description: '최근 와이파이가 끊기는 일이 많다고 제보가 들어오는데, 그거 다음주 금요일에 함기훈 선생님이 오셔서 고쳐주신다고..',
          content: '나는 아무 걱정도 없이 가을 속의 별들을 다 헬 듯합니다.\n\n아침에도 이렇게 별이 떠 있는 것을 보았습니다.',
          author: '사감 선생님',
          createdAt: new Date(now.getFullYear(), now.getMonth() - 2, 10)
        },
        { 
          id: 6, 
          title: '[최근 와이파이 오류 관련 안내]', 
          date: '2025.02.05',
          description: '최근 와이파이가 끊기는 일이 많다고 제보가 들어오는데, 그거 다음주 금요일에 함기훈 선생님이 오셔서 고쳐주신다고..',
          content: '나는 아무 걱정도 없이 가을 속의 별들을 다 헬 듯합니다.\n\n아침에도 이렇게 별이 떠 있는 것을 보았습니다.',
          author: '사감 선생님',
          createdAt: new Date(now.getFullYear(), now.getMonth() - 2, 5)
        },
      ];
      
      setNotices(dummyNotices);
    } catch (error) {
      console.error('공지사항 가져오기 중 오류:', error);
      setNotices([]);
    } finally {
      setLoading(false);
    }
  };

  // 공지사항을 날짜별로 섹션 구분
  const categorizeNotices = (notices) => {
    const now = new Date();
    const oneMonthAgo = new Date(now);
    oneMonthAgo.setMonth(oneMonthAgo.getMonth() - 1);
    const twoMonthsAgo = new Date(now);
    twoMonthsAgo.setMonth(twoMonthsAgo.getMonth() - 2);

    const recent = notices.filter(notice => notice.createdAt >= oneMonthAgo);
    const lastMonth = notices.filter(notice => 
      notice.createdAt >= twoMonthsAgo && notice.createdAt < oneMonthAgo
    );
    const lastTwoMonths = notices.filter(notice => notice.createdAt < twoMonthsAgo);

    return { recent, lastMonth, lastTwoMonths };
  };

  // 컴포넌트 마운트 시 공지사항 가져오기
  useEffect(() => {
    fetchNotices();
  }, []);

  const handleNoticeClick = (notice) => {
    setSelectedNotice(notice);
  };

  // 공지사항 섹션별 분류
  const { recent, lastMonth, lastTwoMonths } = categorizeNotices(notices);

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
            {/* 최근 */}
            {recent.length > 0 && (
              <div className="notice-section">
                <h3 className="notice-section-title">최근</h3>
                {recent.map((notice) => (
                  <div 
                    key={notice.id} 
                    className="notice-item"
                    onClick={() => handleNoticeClick(notice)}
                  >
                    <div className="notice-item-content">
                      <div className="notice-content">
                        <div className="notice-dot"></div>
                        <div className="notice-text-content">
                          <p className="notice-title-text">{notice.title}</p>
                          <p className="notice-description">{notice.description}</p>
                        </div>
                      </div>
                      <p className="notice-date-text">{notice.date}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* 지난 한 달 */}
            {lastMonth.length > 0 && (
              <div className="notice-section">
                <h3 className="notice-section-title">지난 한 달</h3>
                {lastMonth.map((notice) => (
                  <div 
                    key={notice.id} 
                    className="notice-item"
                    onClick={() => handleNoticeClick(notice)}
                  >
                    <div className="notice-item-content">
                      <div className="notice-content">
                        <div className="notice-dot"></div>
                        <div className="notice-text-content">
                          <p className="notice-title-text">{notice.title}</p>
                          <p className="notice-description">{notice.description}</p>
                        </div>
                      </div>
                      <p className="notice-date-text">{notice.date}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* 지난 두 달 */}
            {lastTwoMonths.length > 0 && (
              <div className="notice-section">
                <h3 className="notice-section-title">지난 두 달</h3>
                {lastTwoMonths.map((notice) => (
                  <div 
                    key={notice.id} 
                    className="notice-item"
                    onClick={() => handleNoticeClick(notice)}
                  >
                    <div className="notice-item-content">
                      <div className="notice-content">
                        <div className="notice-dot"></div>
                        <div className="notice-text-content">
                          <p className="notice-title-text">{notice.title}</p>
                          <p className="notice-description">{notice.description}</p>
                        </div>
                      </div>
                      <p className="notice-date-text">{notice.date}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {notices.length === 0 && (
              <div style={{ padding: '20px', textAlign: 'center' }}>공지사항이 없습니다.</div>
            )}
          </div>
        )}
      </div>

      {/* 공지사항 상세 */}
      <div className="notice-detail-container">
        <div className="notice-detail-header">
          <button 
            className="notice-write-button" 
            onClick={() => navigate('/notice/post')}
          >
            <span>+</span> 작성
          </button>
        </div>
        {selectedNotice && (
          <>
            <div className="notice-detail-title-section">
              <h2 className="notice-detail-title">{selectedNotice.title}</h2>
              <div className="notice-detail-meta">
                <p className="notice-detail-author">{selectedNotice.author}</p>
                <p className="notice-detail-date">{selectedNotice.date}</p>
              </div>
            </div>
            <div className="notice-detail-content">
              <p>{selectedNotice.content}</p>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default AdminNotice;

