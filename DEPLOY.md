# Vercel 배포 가이드

## 1. GitHub에 프로젝트 업로드

```bash
git init
git add .
git commit -m "Initial commit: 데이터 탐험가 인터랙티브 학습 플랫폼"
git branch -M main
git remote add origin [YOUR_GITHUB_REPO_URL]
git push -u origin main
```

## 2. Vercel에서 배포

### 방법 1: Vercel 웹사이트 사용

1. https://vercel.com 접속
2. GitHub 계정으로 로그인
3. "Add New" → "Project" 클릭
4. GitHub 저장소에서 이 프로젝트 선택
5. 프로젝트 설정 확인:
   - Framework Preset: Next.js
   - Root Directory: ./
   - Build Command: `npm run build`
   - Output Directory: `.next`
6. "Deploy" 클릭

### 방법 2: Vercel CLI 사용

```bash
# Vercel CLI 설치
npm i -g vercel

# 로그인
vercel login

# 배포 (미리보기)
vercel

# 프로덕션 배포
vercel --prod
```

## 3. 환경 변수 (필요시)

Vercel 대시보드에서 Environment Variables 추가:

```
# 예시 (현재 프로젝트는 환경변수 불필요)
# NEXT_PUBLIC_API_URL=https://api.example.com
```

## 4. 커스텀 도메인 연결 (선택사항)

1. Vercel 프로젝트 대시보드
2. "Settings" → "Domains"
3. 도메인 입력 및 DNS 설정

## 5. 자동 배포 설정

- GitHub에 push하면 자동으로 배포됨
- Pull Request마다 미리보기 URL 생성
- main 브랜치 → 프로덕션 자동 배포

## 배포 후 확인사항

- ✅ 모든 페이지가 정상 작동하는지 확인
- ✅ 차트와 인터랙티브 요소 작동 확인
- ✅ 모바일 반응형 디자인 확인
- ✅ 로딩 속도 확인

## 문제 해결

### 빌드 에러
```bash
# 로컬에서 빌드 테스트
npm run build

# 에러 확인 후 수정
npm run dev
```

### 의존성 문제
```bash
# package-lock.json 삭제 후 재설치
rm package-lock.json
rm -rf node_modules
npm install
```

## 성능 최적화 팁

1. **이미지 최적화**: Next.js Image 컴포넌트 사용
2. **코드 분할**: 동적 import 활용
3. **캐싱**: Vercel의 자동 캐싱 활용
4. **Analytics**: Vercel Analytics 활성화

## 유용한 Vercel 기능

- **Analytics**: 실시간 방문자 추적
- **Speed Insights**: 성능 모니터링
- **Logs**: 에러 로그 확인
- **Preview Deployments**: PR마다 미리보기 생성

배포 후 URL: `https://your-project.vercel.app`
