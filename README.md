# GCP GEO DNS Record Generator

Google Cloud Platform의 GEO DNS 레코드 생성 명령어를 쉽게 만들 수 있는 React + Vite 기반 웹 애플리케이션입니다.

## 🌟 주요 기능

### 🔧 작업 모드
- **생성 (Create)**: 새로운 DNS 레코드 생성
- **수정 (Update)**: 기존 DNS 레코드 수정 (geo-fencing, health-checking 자동 비활성화)

### 🌍 주소 설정 모드
- **수동 설정 (Manual)**: 대륙별로 주소를 직접 입력
- **자동 생성 (Region)**: 지역 코드 기반 주소 자동 생성

### 🎯 지원하는 지역
- **Americas**: 북미, 남미 지역 (16개 지역)
- **Europe**: 유럽 지역 (10개 지역)  
- **Asia Pacific**: 아시아 태평양 지역 (11개 지역)
- **Middle East**: 중동 지역 (3개 지역)
- **Others**: 기타 지역 (아프리카 등, 1개 지역)

## 🚀 시작하기

### 설치

```bash
# 의존성 설치
npm install

# 개발 서버 실행
npm run dev

# 빌드
npm run build
```

### 배포

```bash
# 미리보기
npm run preview
```

## 📖 사용법

### 1. 기본 설정
- **작업 모드**: 생성(create) 또는 수정(update) 선택
- **Project ID**: GCP 프로젝트 ID 입력
- **Domain**: 생성할 도메인 입력 (점이 자동 추가됨)
- **DNS Zone**: Cloud DNS 존 이름
- **Record Type**: CNAME 또는 A 레코드
- **TTL**: Time To Live 값

### 2. 주소 설정

#### 수동 설정 모드
- 대륙별로 하나의 주소를 입력
- 해당 대륙의 모든 지역에 동일한 주소 적용

#### 자동 생성 모드
- **Base URL**: 기본 도메인 입력 (예: `example.com`)
- **구분자**: 지역코드와 Base URL 사이 구분자 (`.`, `-`, `_`)
- 각 지역별로 `{region-code}{separator}{base-url}` 형태로 자동 생성

### 3. Global 주소 (선택사항)
- 모든 지역에 대한 기본 주소 설정
- 다른 지역 설정이 없는 경우 fallback으로 사용

### 4. 명령어 생성
- **통합 명령어**: 모든 지역을 한번에 설정하는 단일 명령어
- **개별 명령어**: 각 지역별로 실행할 수 있는 개별 명령어들

## 💡 사용 예시

### 수동 설정 예시
```
Global: global-lb.example.com
Americas: us-lb.example.com
Europe: eu-lb.example.com
Asia Pacific: ap-lb.example.com
```

**생성되는 통합 명령어:**
```bash
gcloud dns --project=my-project record-sets create api.example.com. \
  --zone="example-com" --type="CNAME" --ttl="60" \
  --routing-policy-type="GEO" \
  --routing-policy-item="location=global,rrdatas=global-lb.example.com." \
  --routing-policy-item="location=us-east1,rrdatas=us-lb.example.com." \
  --routing-policy-item="location=europe-west1,rrdatas=eu-lb.example.com." \
  --routing-policy-item="location=asia-northeast1,rrdatas=ap-lb.example.com."
```

### 자동 생성 예시
```
Base URL: lb.example.com
구분자: . (점)
```

**생성되는 주소들:**
- `us-east1.lb.example.com`
- `europe-west1.lb.example.com`
- `asia-northeast1.lb.example.com`
- `australia-southeast1.lb.example.com`

## 🎨 기술 스택

- **Frontend**: React 18 + Vite
- **Styling**: CSS3 (Custom styling)
- **Build Tool**: Vite
- **Package Manager**: npm

## 📁 프로젝트 구조

```
route-picker/
├── src/
│   ├── App.jsx          # 메인 애플리케이션 컴포넌트
│   ├── App.css          # 애플리케이션 스타일
│   ├── main.jsx         # 앱 진입점
│   ├── index.css        # 글로벌 스타일
│   └── regions.json     # GCP 지역 데이터
├── public/
├── index.html
├── package.json
├── vite.config.js
└── README.md
```

## 🔍 지원하는 GCP 지역

### Americas (16개)
- northamerica-northeast1 (Montréal)
- northamerica-northeast2 (Toronto)
- us-central1 (Iowa)
- us-east1 (South Carolina)
- us-west1 (Oregon)
- 등...

### Europe (10개)
- europe-west1 (Belgium)
- europe-west2 (London)  
- europe-west3 (Frankfurt)
- europe-north1 (Finland)
- 등...

### Asia Pacific (11개)
- asia-east1 (Taiwan)
- asia-northeast1 (Tokyo)
- asia-southeast1 (Singapore)
- australia-southeast1 (Sydney)
- 등...

## 🤝 기여하기

1. Fork the Project
2. Create your Feature Branch (`git checkout -b feature/AmazingFeature`)
3. Commit your Changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the Branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📝 라이선스

이 프로젝트는 MIT 라이선스를 따릅니다.

## 🙋‍♂️ 지원

문제가 있거나 기능 요청이 있으시면 GitHub Issues를 통해 알려주세요.

---

**Made with ❤️ for easier GCP DNS management**

**Vibe Coding 👍**