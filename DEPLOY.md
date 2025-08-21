# GitHub Pages 배포 가이드

이 프로젝트는 GitHub Actions를 통해 자동으로 GitHub Pages에 배포됩니다.

## 🚀 자동 배포 설정

### 1. GitHub 저장소 설정
1. GitHub 저장소의 **Settings** 탭으로 이동
2. 왼쪽 메뉴에서 **Pages** 클릭
3. **Source**를 **GitHub Actions**로 선택

### 2. 배포 트리거
- `main` 브랜치에 푸시할 때마다 자동 배포
- 수동 배포도 가능 (Actions 탭에서 실행)

### 3. 배포 과정
1. **Build 단계**: 
   - Node.js 18 환경에서 실행
   - 의존성 설치 (`npm ci`)
   - 프로덕션 빌드 (`npm run build`)
   - 빌드 결과물 업로드

2. **Deploy 단계**:
   - GitHub Pages에 자동 배포
   - 배포 완료 후 URL 제공

## 🔧 로컬 테스트

프로덕션 빌드를 로컬에서 테스트하려면:

```bash
# 프로덕션 빌드
npm run build

# 빌드 결과 미리보기
npm run preview
```

## 🌐 배포 URL

배포가 완료되면 다음 URL에서 접근 가능:
- https://junglesub.github.io/gcp-geo-dns-generator/

## 📝 주의사항

- `vite.config.js`에서 base path가 올바르게 설정되어야 함
- GitHub 저장소명이 변경되면 `package.json`의 homepage와 `vite.config.js`의 base 경로도 함께 수정 필요
