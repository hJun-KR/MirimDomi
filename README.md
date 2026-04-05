# MirimDomi

## 프로젝트 개요

기존의 기숙사 관리 방식은 공지 전달, 신청서 제출, 시설 이용 관리 등이 분산되어 있어 학생과 관리자 모두에게 비효율적인 구조를 가지고 있습니다. 특히 세탁 예약이나 외박 신청과 같은 반복적인 업무는 수기로 처리되거나 여러 시스템을 거쳐야 하는 불편함이 존재합니다.

MirimDomi는 이러한 문제를 해결하기 위해 기숙사 생활에 필요한 기능을 하나의 웹 애플리케이션으로 통합하였습니다. 학생은 다양한 활동을 한 곳에서 처리할 수 있고, 관리자는 이를 효율적으로 검토하고 관리할 수 있도록 설계되었습니다.

이를 통해 기숙사 운영의 효율성을 높이고, 학생과 관리자 간의 상호작용을 간소화하는 것을 목표로 합니다.

## 기술 스택

* React (v19.2)
* React Router DOM (v7.9)
* Vanilla CSS
* Supabase (PostgreSQL, Auth, Storage, Edge Functions)
* Axios
* NEIS Open API
* Node.js

## 실행 방법

```bash id="x2m9qp"
git clone <repository_url>
```

```bash id="f8z3kl"
npm install
```

```bash id="v1c7dn"
# .env 설정 예시
REACT_APP_GOOGLE_CLIENT_ID=your_client_id
REACT_APP_SUPABASE_URL=your_supabase_url
REACT_APP_SUPABASE_ANON_KEY=your_anon_key
REACT_APP_NEIS_API_KEY=your_neis_api_key
```

```bash id="q4n8ys"
npm run dev
```

## 주요 기능

### 학생 기능

세탁기 사용 시간을 예약하고 관리할 수 있습니다. 외박, 지각 귀가 등 다양한 기숙사 관련 신청서를 제출할 수 있으며, 공지사항과 커뮤니티를 통해 학교 및 기숙사 정보를 확인하고 소통할 수 있습니다. 또한 개인 프로필 관리와 알림 기능을 통해 자신의 상태를 지속적으로 확인할 수 있습니다.

### 관리자 기능

학생 정보를 조회하고 관리할 수 있으며, 제출된 신청서를 검토하여 승인 또는 반려 처리를 수행합니다. 공지사항을 작성하고 관리하며, 대시보드를 통해 기숙사 전반의 상태를 한눈에 파악할 수 있도록 구성되어 있습니다.

### 외부 데이터 연동

NEIS 오픈 API를 활용하여 급식 등 학교 관련 데이터를 실시간으로 조회하고 제공합니다.

## 프로젝트 구조

```bash id="m7q2pl"
src/
├── components/     # 재사용 가능한 UI 컴포넌트
├── pages/          # 주요 화면 구성 (학생/관리자 페이지)
├── contexts/       # 전역 상태 및 인증 관리
├── hooks/          # 커스텀 React 훅
├── utils/          # API 클라이언트 및 유틸 함수
supabase/
├── functions/      # Edge Functions
public/
└── assets/         # 정적 리소스 (아이콘 등)
```

## 주요 특징

* 학생과 관리자를 분리한 역할 기반 UI 및 기능 구성
* Supabase를 활용한 인증, 데이터베이스, 스토리지 통합 관리
* 기숙사 생활 전반을 하나의 플랫폼으로 통합한 구조
* 외부 공공 API 연동을 통한 실시간 데이터 제공