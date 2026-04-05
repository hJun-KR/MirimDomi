// NEIS API 관련 유틸리티 함수
// 실제 API 연동이 필요하면 여기에 구현

/**
 * 시간표 조회 함수
 * @param {number} grade - 학년
 * @param {number} classNum - 반
 * @param {string} date - 날짜 (YYYY.MM.DD 형식)
 * @returns {Promise<Array>} 시간표 배열
 */
export const getTimetable = async (grade, classNum, date) => {
  // 실제 API 연동이 필요하면 여기에 구현
  // 현재는 빈 배열 반환 (더미 데이터는 Main.js에서 처리)
  return [];
};

/**
 * 급식 메뉴 조회 함수
 * @param {string} date - 날짜 (YYYY.MM.DD 형식)
 * @returns {Promise<Object>} 급식 메뉴 객체 { 조식: [], 중식: [], 석식: [] }
 */
export const getMealMenu = async (date) => {
  // 실제 API 연동이 필요하면 여기에 구현
  // 현재는 빈 객체 반환 (더미 데이터는 Main.js에서 처리)
  return {
    조식: [],
    중식: [],
    석식: [],
  };
};


