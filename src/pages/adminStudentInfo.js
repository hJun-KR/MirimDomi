import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import './css/main.css';

function AdminStudentInfo({ userInfo }) {
  const navigate = useNavigate();
  const [selectedTab, setSelectedTab] = useState('학생 정보');
  const [students, setStudents] = useState([]);
  const [filteredStudents, setFilteredStudents] = useState([]);
  const [loading, setLoading] = useState(true);

  // 규정 위반 관련 상태
  const [violations, setViolations] = useState([]);
  const [filteredViolations, setFilteredViolations] = useState([]);
  const [violationsLoading, setViolationsLoading] = useState(true);
  const [selectedViolations, setSelectedViolations] = useState(new Set());

  // 필터 상태
  const [searchName, setSearchName] = useState('');
  const [selectedGrade, setSelectedGrade] = useState(null);
  const [selectedClass, setSelectedClass] = useState(null);
  const [selectedMajor, setSelectedMajor] = useState(null);
  const [selectedRegion, setSelectedRegion] = useState(null);

  // 현재 날짜 포맷팅
  const getCurrentDate = () => {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');
    return `${year}.${month}.${day}`;
  };

  // 학번에서 학년과 반 추출 (예: 2501 → 2학년 5반)
  const getGradeAndClass = (studentId) => {
    if (!studentId || studentId.length < 2) {
      return { grade: null, class: null };
    }
    const grade = parseInt(studentId[0]); // 첫 번째 자리: 학년
    const classNum = parseInt(studentId[1]); // 두 번째 자리: 반
    return { grade, class: classNum };
  };

  // 주소에서 지역 분류
  const getRegionCategory = (address) => {
    if (!address) return '지방';
    const seoulGyeonggi = ['서울', '경기', '인천'];
    const isSeoulGyeonggi = seoulGyeonggi.some(region => address.includes(region));
    return isSeoulGyeonggi ? '서울/경기' : '지방';
  };

  // 학생 데이터 가져오기 (하드코딩)
  const fetchStudents = useCallback(async () => {
    setLoading(true);
    try {
      // 하드코딩된 더미 데이터
      const dummyStudents = Array.from({ length: 150 }, (_, index) => {
        const studentId = `250${String(index + 1).padStart(2, '0')}`;
        const { grade, class: classNum } = getGradeAndClass(studentId);
        const majors = ['디자인과', '개발과'];
        const regions = ['서울/경기', '지방'];
        const addresses = ['서울특별시', '경기도', '전라남도 광양시', '부산광역시'];
        
        return {
          id: `student-${index + 1}`,
          name: '홍길동',
          roomNumber: '401호',
          studentId: studentId,
          grade: grade || 2,
          class: classNum || 5,
          major: majors[index % 2],
          region: regions[index % 2],
          address: addresses[index % 4],
          profileImage: null,
        };
      });
      
      setStudents(dummyStudents);
      setFilteredStudents(dummyStudents);
    } catch (error) {
      console.error('학생 정보 가져오기 중 오류:', error);
      setStudents([]);
      setFilteredStudents([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStudents();
  }, [fetchStudents]);

  // 필터 적용
  useEffect(() => {
    let filtered = [...students];

    // 이름 검색
    if (searchName.trim()) {
      filtered = filtered.filter(student =>
        student.name.toLowerCase().includes(searchName.toLowerCase())
      );
    }

    // 학년 필터
    if (selectedGrade !== null) {
      filtered = filtered.filter(student => student.grade === selectedGrade);
    }

    // 반 필터
    if (selectedClass !== null) {
      filtered = filtered.filter(student => student.class === selectedClass);
    }

    // 학과 필터
    if (selectedMajor) {
      filtered = filtered.filter(student => student.major === selectedMajor);
    }

    // 지역 필터
    if (selectedRegion) {
      filtered = filtered.filter(student => student.region === selectedRegion);
    }

    setFilteredStudents(filtered);
  }, [students, searchName, selectedGrade, selectedClass, selectedMajor, selectedRegion]);

  // 규정 위반 데이터 가져오기 (하드코딩)
  const fetchViolations = useCallback(async () => {
    setViolationsLoading(true);
    try {
      // 하드코딩된 더미 데이터
      const dummyViolations = Array.from({ length: 150 }, (_, index) => {
        const studentId = `250${String(index + 1).padStart(2, '0')}`;
        const { grade, class: classNum } = getGradeAndClass(studentId);
        const majors = ['디자인과', '개발과'];
        const regions = ['서울/경기', '지방'];
        
        return {
          id: `violation-${index + 1}`,
          studentId: studentId,
          name: '홍길동',
          roomNumber: '401',
          profileImage: null,
          grade: grade || 2,
          class: classNum || 5,
          major: majors[index % 2],
          region: regions[index % 2],
          address: '전라남도 광양시',
          violationDate: getCurrentDate(),
          violationDescription: '타호실 출입 적발',
        };
      });
      
      setViolations(dummyViolations);
      setFilteredViolations(dummyViolations);
    } catch (error) {
      console.error('규정 위반 가져오기 중 오류:', error);
      setViolations([]);
      setFilteredViolations([]);
    } finally {
      setViolationsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (selectedTab === '규정 위반') {
      fetchViolations();
    }
  }, [selectedTab, fetchViolations]);

  // 규정 위반 필터 적용
  useEffect(() => {
    if (selectedTab !== '규정 위반') return;

    let filtered = [...violations];

    // 이름 검색
    if (searchName.trim()) {
      filtered = filtered.filter(violation =>
        violation.name.toLowerCase().includes(searchName.toLowerCase())
      );
    }

    // 학년 필터
    if (selectedGrade !== null) {
      filtered = filtered.filter(violation => violation.grade === selectedGrade);
    }

    // 반 필터
    if (selectedClass !== null) {
      filtered = filtered.filter(violation => violation.class === selectedClass);
    }

    // 학과 필터
    if (selectedMajor) {
      filtered = filtered.filter(violation => violation.major === selectedMajor);
    }

    // 지역 필터
    if (selectedRegion) {
      filtered = filtered.filter(violation => violation.region === selectedRegion);
    }

    setFilteredViolations(filtered);
  }, [violations, selectedTab, searchName, selectedGrade, selectedClass, selectedMajor, selectedRegion]);

  // 체크박스 선택/해제
  const handleViolationCheck = (violationId) => {
    setSelectedViolations(prev => {
      const newSet = new Set(prev);
      if (newSet.has(violationId)) {
        newSet.delete(violationId);
      } else {
        newSet.add(violationId);
      }
      return newSet;
    });
  };

  // 전체 선택/해제
  const handleSelectAll = () => {
    if (selectedViolations.size === filteredViolations.length) {
      setSelectedViolations(new Set());
    } else {
      setSelectedViolations(new Set(filteredViolations.map(v => v.id)));
    }
  };

  // 엑셀 다운로드
  const handleExcelDownload = () => {
    const dataToExport = filteredViolations.map(v => ({
      이름: v.name,
      호실: v.roomNumber,
      학번: v.studentId,
      위반일자: v.violationDate,
      위반내용: v.violationDescription,
    }));

    // CSV 형식으로 변환
    const headers = Object.keys(dataToExport[0] || {});
    const csvContent = [
      headers.join(','),
      ...dataToExport.map(row => headers.map(header => row[header] || '').join(','))
    ].join('\n');

    // BOM 추가 (한글 깨짐 방지)
    const BOM = '\uFEFF';
    const blob = new Blob([BOM + csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `규정위반_${getCurrentDate().replace(/\./g, '')}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // 필터 초기화
  const handleResetFilters = () => {
    setSearchName('');
    setSelectedGrade(null);
    setSelectedClass(null);
    setSelectedMajor(null);
    setSelectedRegion(null);
  };

  return (
    <div className="student-info">
      <div className="student-info-header">
        <h1 className="student-info-title">{selectedTab === '학생 정보' ? '학생 정보' : '규정 위반'}</h1>
        <p className="student-info-date">{getCurrentDate()}</p>
      </div>

      {/* 탭 */}
      <div className="student-info-tabs">
        <button
          className={`student-info-tab ${selectedTab === '학생 정보' ? 'active' : ''}`}
          onClick={() => setSelectedTab('학생 정보')}
        >
          학생 정보
        </button>
        <button
          className={`student-info-tab ${selectedTab === '규정 위반' ? 'active' : ''}`}
          onClick={() => setSelectedTab('규정 위반')}
        >
          규정 위반
        </button>
      </div>

      {selectedTab === '학생 정보' ? (
        <div className="student-info-content">
          {/* 메인 콘텐츠 영역 */}
          <div className="student-info-main">
            <div className="student-count">
              학생 {filteredStudents.length}명
            </div>

            {/* 학생 목록 */}
            <div className="student-list-container">
              {loading ? (
                <div style={{ padding: '20px', textAlign: 'center' }}>로딩 중...</div>
              ) : filteredStudents.length === 0 ? (
                <div style={{ padding: '20px', textAlign: 'center' }}>학생 정보가 없습니다.</div>
              ) : (
                <div className="student-list">
                  {filteredStudents.map((student) => (
                    <div key={student.id} className="student-item">
                      <div 
                        className="student-avatar"
                        style={student.profileImage ? {
                          backgroundImage: `url(${student.profileImage})`,
                          backgroundSize: 'cover',
                          backgroundPosition: 'center'
                        } : {}}
                      ></div>
                      <div className="student-details">
                        <p className="student-name">{student.name}</p>
                        <p className="student-room">{student.roomNumber}</p>
                        <p className="student-id">{student.studentId}</p>
                        <p className="student-major">{student.major}</p>
                      </div>
                      <button className={`student-region-btn ${student.region === '서울/경기' ? 'seoul' : 'local'}`}>
                        {student.region === '서울/경기' ? '서울/경기' : '지방'}
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* 필터 패널 */}
          <div className="student-info-filter">
            <div className="filter-header">
              <h3 className="filter-title">필터</h3>
              <button className="filter-reset-btn" onClick={handleResetFilters}>
                초기화
              </button>
            </div>

            {/* 이름 검색 */}
            <div className="filter-section">
              <div className="search-input-wrapper">
                <input
                  type="text"
                  className="search-input"
                  placeholder="이름을 입력해주세요"
                  value={searchName}
                  onChange={(e) => setSearchName(e.target.value)}
                />
                <img src="/img/Vector.svg" alt="검색" className="search-icon" />
              </div>
            </div>

            {/* 학년 필터 */}
            <div className="filter-section">
              <label className="filter-label">학년</label>
              <div className="filter-buttons">
                {[1, 2, 3].map((grade) => (
                  <button
                    key={grade}
                    className={`filter-btn ${selectedGrade === grade ? 'active' : ''}`}
                    onClick={() => setSelectedGrade(selectedGrade === grade ? null : grade)}
                  >
                    {grade}
                  </button>
                ))}
              </div>
            </div>

            {/* 반 필터 */}
            <div className="filter-section">
              <label className="filter-label">반</label>
              <div className="filter-buttons">
                {[1, 2, 3, 4, 5, 6].map((classNum) => (
                  <button
                    key={classNum}
                    className={`filter-btn ${selectedClass === classNum ? 'active' : ''}`}
                    onClick={() => setSelectedClass(selectedClass === classNum ? null : classNum)}
                  >
                    {classNum}
                  </button>
                ))}
              </div>
            </div>

            {/* 학과 필터 */}
            <div className="filter-section">
              <label className="filter-label">학과</label>
              <div className="filter-buttons">
                {['디자인과', '개발과'].map((major) => (
                  <button
                    key={major}
                    className={`filter-btn ${selectedMajor === major ? 'active' : ''}`}
                    onClick={() => setSelectedMajor(selectedMajor === major ? null : major)}
                  >
                    {major}
                  </button>
                ))}
              </div>
            </div>

            {/* 지역 필터 */}
            <div className="filter-section">
              <label className="filter-label">지역</label>
              <div className="filter-buttons">
                {['서울/경기', '지방'].map((region) => (
                  <button
                    key={region}
                    className={`filter-btn ${selectedRegion === region ? 'active' : ''}`}
                    onClick={() => setSelectedRegion(selectedRegion === region ? null : region)}
                  >
                    {region}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="violation-tab-content">
          <div className="violation-main">
            <div className="student-count">
              학생 {filteredViolations.length}명
            </div>

            {/* 위반 목록 */}
            <div className="violation-list-container">
              {violationsLoading ? (
                <div style={{ padding: '20px', textAlign: 'center' }}>로딩 중...</div>
              ) : filteredViolations.length === 0 ? (
                <div style={{ padding: '20px', textAlign: 'center' }}>규정 위반 내역이 없습니다.</div>
              ) : (
                <div className="violation-list">
                  {filteredViolations.map((violation) => (
                    <div key={violation.id} className="violation-item">
                      <input
                        type="checkbox"
                        className="violation-checkbox"
                        checked={selectedViolations.has(violation.id)}
                        onChange={() => handleViolationCheck(violation.id)}
                      />
                      <div 
                        className="violation-avatar"
                        style={violation.profileImage ? {
                          backgroundImage: `url(${violation.profileImage})`,
                          backgroundSize: 'cover',
                          backgroundPosition: 'center'
                        } : {}}
                      ></div>
                      <div className="violation-details">
                        <p className="violation-name">{violation.name}</p>
                        <p className="violation-room">{violation.roomNumber}</p>
                        <p className="violation-id">{violation.studentId}</p>
                        <p className="violation-major">{violation.major}</p>
                        <div className="violation-description">
                          <span className="violation-text">
                            {violation.violationDate} - {violation.violationDescription}
                          </span>
                          <span className="violation-info-icon">ℹ️</span>
                        </div>
                      </div>
                      <button className="violation-add-btn" title="추가">
                        <span>+</span>
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* 필터 패널 */}
          <div className="student-info-filter">
            <div className="filter-header">
              <h3 className="filter-title">필터</h3>
              <button className="filter-reset-btn" onClick={handleResetFilters}>
                초기화
              </button>
            </div>

            {/* 이름 검색 */}
            <div className="filter-section">
              <div className="search-input-wrapper">
                <input
                  type="text"
                  className="search-input"
                  placeholder="이름을 입력해주세요"
                  value={searchName}
                  onChange={(e) => setSearchName(e.target.value)}
                />
                <img src="/img/Vector.svg" alt="검색" className="search-icon" />
              </div>
            </div>

            {/* 학년 필터 */}
            <div className="filter-section">
              <label className="filter-label">학년</label>
              <div className="filter-buttons">
                {[1, 2, 3].map((grade) => (
                  <button
                    key={grade}
                    className={`filter-btn ${selectedGrade === grade ? 'active' : ''}`}
                    onClick={() => setSelectedGrade(selectedGrade === grade ? null : grade)}
                  >
                    {grade}
                  </button>
                ))}
              </div>
            </div>

            {/* 반 필터 */}
            <div className="filter-section">
              <label className="filter-label">반</label>
              <div className="filter-buttons">
                {[1, 2, 3, 4, 5, 6].map((classNum) => (
                  <button
                    key={classNum}
                    className={`filter-btn ${selectedClass === classNum ? 'active' : ''}`}
                    onClick={() => setSelectedClass(selectedClass === classNum ? null : classNum)}
                  >
                    {classNum}
                  </button>
                ))}
              </div>
            </div>

            {/* 학과 필터 */}
            <div className="filter-section">
              <label className="filter-label">학과</label>
              <div className="filter-buttons">
                {['디자인과', '개발과'].map((major) => (
                  <button
                    key={major}
                    className={`filter-btn ${selectedMajor === major ? 'active' : ''}`}
                    onClick={() => setSelectedMajor(selectedMajor === major ? null : major)}
                  >
                    {major}
                  </button>
                ))}
              </div>
            </div>

            {/* 지역 필터 */}
            <div className="filter-section">
              <label className="filter-label">지역</label>
              <div className="filter-buttons">
                {['서울/경기', '지방'].map((region) => (
                  <button
                    key={region}
                    className={`filter-btn ${selectedRegion === region ? 'active' : ''}`}
                    onClick={() => setSelectedRegion(selectedRegion === region ? null : region)}
                  >
                    {region}
                  </button>
                ))}
              </div>
            </div>

            {/* 내보내기 섹션 */}
            <div className="filter-section">
              <label className="filter-label">내보내기</label>
              <button className="excel-download-btn" onClick={handleExcelDownload}>
                엑셀 다운로드
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminStudentInfo;

