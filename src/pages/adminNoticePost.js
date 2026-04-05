import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './css/notice.css';

// 로컬 이미지 경로
const arrowRightIcon = "/img/arrow-right.svg";

function AdminNoticePost() {
  const navigate = useNavigate();
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // 현재 날짜 포맷팅
  const getCurrentDate = () => {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');
    return `${year}.${month}.${day}`;
  };

  // 공지사항 게시 (하드코딩 - 실제로는 저장하지 않음)
  const handlePost = async () => {
    if (!title.trim()) {
      alert('제목을 입력해주세요.');
      return;
    }

    if (!content.trim()) {
      alert('공지사항 내용을 입력해주세요.');
      return;
    }

    setIsSubmitting(true);

    try {
      // 하드코딩: 실제로는 DB에 저장하지 않고 성공 메시지만 표시
      // 나중에 Supabase 연결 시 실제 저장 로직 추가
      console.log('공지사항 게시 (더미):', { title: title.trim(), content: content.trim() });
      
      // 시뮬레이션을 위한 약간의 지연
      await new Promise(resolve => setTimeout(resolve, 500));
      
      alert('공지사항이 성공적으로 게시되었습니다. (더미 데이터)');
      navigate('/notice'); // 공지사항 목록으로 이동
    } catch (error) {
      console.error('공지사항 게시 중 오류:', error);
      alert('공지사항 게시 중 오류가 발생했습니다: ' + (error.message || '알 수 없는 오류'));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="notice">
      <div className="notice-header notice-post-header">
        <button className="back-button" onClick={() => navigate('/notice')}>
          <img src={arrowRightIcon} alt="뒤로가기" className="back-icon" />
        </button>
        <div className="notice-header-content">
          <h1 className="notice-title">공지사항 작성</h1>
          <p className="notice-date">{getCurrentDate()}</p>
        </div>
        <button 
          className="notice-post-button" 
          onClick={handlePost}
          disabled={isSubmitting}
        >
          <span>+</span> 게시
        </button>
      </div>

      <div className="notice-post-container">
        <div className="notice-post-form">
          <input
            type="text"
            className="notice-post-title-input"
            placeholder="제목을 작성해주세요"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
          <textarea
            className="notice-post-content-input"
            placeholder="공지사항을 작성해주세요"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            rows={20}
          />
        </div>
      </div>
    </div>
  );
}

export default AdminNoticePost;

