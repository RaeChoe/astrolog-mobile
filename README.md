# ✦ AstroLog Mobile

> 오늘의 밤하늘을 탐색하고, 관측하고, 기록하는 개인 천문 관측 서비스

AstroLog Mobile은 기존 AstroLog 웹 서비스를 기반으로 개발한 **React Native 기반 모바일 천문 관측 애플리케이션**입니다.

사용자의 현재 위치와 기상 정보를 기반으로 관측하기 좋은 천체를 추천하고, 실제 관측 경험을 기록하며 나만의 천체 도감을 완성할 수 있습니다.

웹과 모바일이 동일한 Supabase 백엔드와 천문 데이터 API를 공유하여 플랫폼에 관계없이 관측 기록을 관리할 수 있도록 구현했습니다.

---

## 🔗 배포 링크

- [Android APK 다운로드](https://github.com/RaeChoe/astrolog-mobile/releases/latest)
- [AstroLog 웹 서비스](https://astrol-log-woad.vercel.app)
- [웹 프로젝트 GitHub](https://github.com/RaeChoe/astrol-log)
- [모바일 프로젝트 GitHub](https://github.com/RaeChoe/astrolog-mobile)

---

## 📌 프로젝트 개요

| 항목 | 내용 |
| :--- | :--- |
| 프로젝트명 | AstroLog Mobile |
| 프로젝트 유형 | 개인 프로젝트 |
| 개발 플랫폼 | React Native / Expo |
| 개발 언어 | JavaScript |
| 배포 플랫폼 | Android APK |
| 출시 버전 | v1.0.0 |
| 개발 환경 | Windows, VS Code, Android Studio |

AstroLog는 다음과 같은 사용자 경험을 중심으로 기획했습니다.

**오늘의 밤하늘 → 천체 탐색 → 관측 → 기록 → 도감 완성**

기존 웹 서비스의 기능을 모바일 환경으로 확장하면서, 실제 야외 관측 상황에서 스마트폰으로 간편하게 천체 정보를 확인하고 관측 경험을 기록할 수 있도록 구성했습니다.

---

## 📷 주요 화면

### 오늘의 밤하늘

| Today | Tonight's Highlights | Weekly Events |
| :---: | :---: | :---: |
| <img src="./docs/screenshots/today.png" width="240" alt="오늘의 관측 환경" /> | <img src="./docs/screenshots/tonight-highlights.png" width="240" alt="추천 천체" /> | <img src="./docs/screenshots/weekly-events.png" width="240" alt="주간 천문 이벤트" /> |

### 천체 탐색 및 관측 정보

| Explore | Object Detail | Current Observation |
| :---: | :---: | :---: |
| <img src="./docs/screenshots/explore.png" width="240" alt="천체 목록" /> | <img src="./docs/screenshots/object-detail.png" width="240" alt="천체 상세 정보" /> | <img src="./docs/screenshots/current-observation.png" width="240" alt="천체 방위 및 고도" /> |

### 관측 기록 및 천체 도감

| Records | Collection |
| :---: | :---: |
| <img src="./docs/screenshots/records.png" width="240" alt="관측 기록 목록" /> | <img src="./docs/screenshots/collection.png" width="240" alt="천체 도감" /> |

### 나의 관측소

| My Observatory | Statistics | Monthly Chart |
| :---: | :---: | :---: |
| <img src="./docs/screenshots/observatory.png" width="240" alt="개인 프로필" /> | <img src="./docs/screenshots/statistics.png" width="240" alt="관측 통계" /> | <img src="./docs/screenshots/monthly-chart.png" width="240" alt="월별 관측 기록과 관심 천체" /> |

### 스플래시 및 인증

| Splash | Login | Sign Up |
| :---: | :---: | :---: |
| <img src="./docs/screenshots/splash.png" width="240" alt="스플래시 화면" /> | <img src="./docs/screenshots/login.png" width="240" alt="로그인 화면" /> | <img src="./docs/screenshots/signup.png" width="240" alt="회원가입 화면" /> |

> Android Release Build 실행 화면입니다. 프로필 스크린샷의 이메일은 개인정보 보호를 위해 가렸습니다.

---

## 🛠 Tech Stack

### Frontend

- React Native 0.88
- React 19
- Expo SDK 58
- Expo Router
- JavaScript
- React Context API
- React Native StyleSheet
- Expo Vector Icons

### Native Features

- Expo Location
- Expo Image Picker
- Expo File System
- Expo Web Browser
- Expo Linking
- Expo Splash Screen
- Expo System UI
- AsyncStorage

### Backend / Database

- Supabase
  - Authentication
  - PostgreSQL Database
  - Private Storage
  - Row Level Security

### Astronomy / Weather

- Next.js Route Handler 기반 API
- Astronomy Engine
- SunCalc
- 기상청 단기예보 API

### Build / Deployment

- Android Studio
- Android SDK
- Android NDK
- Gradle
- CMake / Ninja
- Git / GitHub
- GitHub Releases

---

## 🏗 System Architecture

기존 AstroLog 웹 서비스와 모바일 앱은 동일한 Supabase 데이터베이스 및 천문 API를 공유합니다.

```mermaid
flowchart LR
    Web["AstroLog Web<br/>Next.js"]
    Mobile["AstroLog Mobile<br/>React Native / Expo"]
    API["Next.js API<br/>Vercel"]
    Supabase["Supabase"]
    Auth["Authentication"]
    DB["PostgreSQL"]
    Storage["Storage"]
    Weather["기상청 API"]
    Astronomy["Astronomy Engine<br/>SunCalc"]
    Web --> API
    Mobile --> API
    Web --> Supabase
    Mobile --> Supabase
    Supabase --> Auth
    Supabase --> DB
    Supabase --> Storage
    API --> Weather
    API --> Astronomy
```

천문 및 기상 계산 로직을 모바일 앱에서 별도로 구현하지 않고, 기존 웹 프로젝트의 서버 API를 재사용했습니다.

이를 통해 두 플랫폼에서 동일한 데이터와 추천 기준을 사용할 수 있으며, 외부 기상 API의 인증 키를 모바일 앱에 직접 포함하지 않도록 구성했습니다.

---

## ✨ 주요 기능

### 1. Today — 오늘의 밤하늘

현재 위치를 기반으로 오늘의 관측 환경을 제공합니다.

- GPS 기반 현재 위치 조회
- 서울 기준 기본 관측 환경
- 현재 기온 및 하늘 상태
- 달 위상 및 조명률 시각화
- 일몰 및 월출 시간
- 습도 / 풍속 / 강수확률
- 관측 적합도
- 추천 관측 시간대
- Pull to Refresh
- 관측 환경 정보 접기 / 펼치기

기상 정보를 불러오지 못하는 경우에도 서버에서 계산 가능한 천문 정보를 제공하도록 구성했습니다.

### 2. Tonight's Highlights

오늘 밤 관측하기 좋은 천체를 추천합니다. 추천 계산에는 다음 요소를 반영합니다.

- 천체 고도 및 겉보기 등급
- 관측 가능 시간
- 구름량 및 강수확률
- 습도 및 풍속
- 달의 조명률
- 대상 천체와 달 사이의 각거리

별점은 천문학적 관측 가치를 나타내며, 기상 조건은 추천 순위 및 추천 관측 시간에 반영합니다.

### 3. Explore — 천체 탐색

40개의 천체를 탐색할 수 있습니다.

- 천체 이름 검색
- 카테고리 필터
- 태양계 / 별 / 성단 / 성운 / 은하
- 관심 천체 등록 및 해제
- 관심 천체 필터
- 천체 상세 페이지 연결

모바일 화면에 맞는 카드형 UI와 스크롤 구조를 적용했습니다.

### 4. Object Detail — 천체 상세

천체의 기본 정보와 현재 관측 정보를 제공합니다.

- 천체 이름 및 설명
- 천체 분류 및 카탈로그 정보
- 거리 및 겉보기 등급
- 현재 방위각
- 현재 고도
- 관측 가능 여부
- 관심 천체 등록
- 해당 천체 관측 기록 작성

현재 관측 위치를 기반으로 계산한 방위와 고도를 시각화하여 관측자가 천체의 대략적인 위치를 확인할 수 있도록 구현했습니다.

현재 나침반 UI는 천체의 계산된 방위를 표현하며, 스마트폰 방향 센서와 실시간으로 연동되지는 않습니다.

### 5. Records — 관측 기록

실제 천체 관측 경험을 기록하고 관리할 수 있습니다.

- 관측 천체 선택
- 관측 일시 및 장소
- 관측 장비 및 상세 정보
- 관측 시간 및 만족도
- 관측 메모
- 관측 기록 CRUD
- 월별 기록 그룹화
- 천체 카테고리 필터
- 관측 사진 갤러리 및 스와이프

기기에 저장된 사진을 선택하여 관측 기록에 첨부할 수 있습니다.

- 최대 5장
- 장당 최대 5MB
- JPG / PNG / WEBP 지원

관측 사진은 Supabase Private Storage에 저장하며, Signed URL을 통해 접근할 수 있도록 구성했습니다.

### 6. Collection — 나의 천체 도감

사용자의 실제 관측 기록을 기반으로 천체 수집 현황을 계산합니다.

- 전체 천체 수집 진행률
- Solar System
- Messier Objects
- Stars
- 관측 완료 / 미관측 상태
- 천체별 관측 여부 확인

별도의 도감 상태를 직접 저장하지 않고 관측 기록을 기반으로 계산하여, 관측 기록이 추가되거나 삭제되는 경우 도감 상태에도 반영되도록 구현했습니다.

### 7. My Observatory — 나의 관측소

사용자의 관측 활동을 확인할 수 있는 개인 대시보드입니다.

- 닉네임 및 프로필 사진 변경
- 총 관측 횟수
- 관측한 천체 수
- 관심 천체 수
- 누적 관측 시간
- 평균 만족도
- 천체 도감 진행률
- 월별 관측 통계 차트
- 최근 관측 기록

### 8. 주간 천문 이벤트

앞으로 7일 동안 발생하는 주요 천문 이벤트를 제공합니다.

- 달 위상
- 근지점 / 원지점
- 일식 / 월식
- 행성 충
- 최대이각
- 최대광도
- 주요 유성우
- 절기

특별한 천문 이벤트는 일반 이벤트와 구분하여 강조 표시합니다. 실제 관측 가능 여부는 위치 및 기상 조건에 따라 달라집니다.

---

## 🔐 Authentication

Supabase Authentication을 이용해 사용자 인증을 구현했습니다.

- 이메일 / 비밀번호 로그인
- 회원가입
- Google OAuth
- 로그아웃
- 로그인 세션 유지
- 로그인 사용자 전용 기능

### Google OAuth 인증 흐름

```mermaid
sequenceDiagram
    participant App as Mobile App
    participant Supabase as Supabase Auth
    participant Google as Google OAuth
    App->>Supabase: Google 로그인 요청
    Supabase-->>App: OAuth 인증 URL
    App->>Google: 외부 인증 브라우저 실행
    Google->>Supabase: 인증 완료
    Supabase-->>App: 딥링크 및 인증 정보
    App->>Supabase: setSession()
    Supabase-->>App: 사용자 세션
```

Expo Web Browser를 이용해 외부 인증 브라우저를 실행하고, 커스텀 URL Scheme을 통해 앱으로 복귀하도록 구현했습니다.

```text
astrolog://observatory
```

AsyncStorage를 활용해 앱 재실행 시에도 로그인 세션을 유지하며, AuthContext를 통해 전역 인증 상태를 관리합니다.

---

## 🗄 Database Structure

웹과 모바일은 동일한 Supabase Database를 사용합니다.

```mermaid
erDiagram
    USERS ||--o| PROFILES : has
    USERS ||--o{ OBSERVATIONS : records
    USERS ||--o{ FAVORITES : saves
    CELESTIAL_OBJECTS ||--o{ OBSERVATIONS : observed
    CELESTIAL_OBJECTS ||--o{ FAVORITES : favorited
    OBSERVATIONS ||--o{ OBSERVATION_IMAGES : contains
```

| 테이블 | 역할 |
| :--- | :--- |
| `profiles` | 사용자 프로필 |
| `celestial_objects` | 천체 정보 |
| `observations` | 관측 기록 |
| `observation_images` | 관측 사진 |
| `favorites` | 관심 천체 |

RLS 정책을 통해 사용자별 데이터 접근 권한을 관리하며, 개인 관측 사진은 Private Storage를 활용합니다.

### 웹 · 모바일 데이터 연동

- 동일한 계정으로 로그인
- 관측 기록 공유
- 관심 천체 공유
- 천체 도감 진행 상태 공유
- 프로필 및 관측 통계 공유

별도의 데이터 복제나 동기화 서버 없이 공통 데이터베이스를 통해 동일한 정보를 조회하고 관리합니다.

---

## 💡 주요 트러블슈팅

### 1. Android 네이티브 빌드 실패

#### 문제

Expo Development Build를 생성하는 과정에서 Gradle, CMake 및 네이티브 라이브러리 관련 빌드 오류가 발생했습니다.

#### 원인 분석 및 해결

빌드 로그를 기반으로 프로젝트 경로, Android SDK 및 NDK 환경, CMake와 Ninja 버전, 라이브러리 의존성을 단계적으로 확인했습니다.

- 프로젝트 경로를 `C:\dev\astrolog-mobile`로 변경
- CMake 3.31.6 설치 및 버전 설정
- Ninja 실행 여부 확인
- Expo SDK와 네이티브 라이브러리 호환성 확인
- Gradle 빌드 환경 점검

Windows 사용자 Gradle 설정(`%USERPROFILE%\.gradle\gradle.properties`)에 CMake 버전을 지정했습니다.

```properties
android.cmakeVersion=3.31.6
```

환경 및 의존성 정리 이후 Development Build와 Release APK 빌드를 완료했습니다.

### 2. Reanimated 및 Worklets 버전 호환 문제

#### 문제

설치된 react-native-reanimated 및 react-native-worklets 버전이 Expo SDK에서 사용하는 권장 버전과 일치하지 않았습니다.

#### 해결

Expo에 포함된 `bundledNativeModules.json`을 확인하고, `npm ls`를 통해 실제 의존성 트리를 비교했습니다.

```text
react-native-reanimated
4.9.0 → 4.7.1

react-native-worklets
0.15.0 → 0.13.3
```

Expo SDK 58에 맞는 버전으로 통일하여 SDK 권장 의존성 구성과의 불일치를 해소했습니다.

### 3. 네이티브 모듈 추가 후 실행 오류

#### 문제

expo-image-picker 설치 이후 앱에서 다음 오류가 발생했습니다.

```text
Cannot find native module 'ExponentImagePicker'
```

#### 원인

JavaScript 패키지는 설치되었지만, 기존 Development Build에는 추가한 네이티브 모듈이 포함되지 않았습니다.

#### 해결

Android 네이티브 앱을 다시 빌드하여 새로운 모듈을 포함시켰습니다.

```bash
npx expo run:android
```

JavaScript 코드 변경과 네이티브 의존성 변경의 차이를 이해하고, 변경 범위에 따라 적절한 빌드 방식을 선택하도록 했습니다.

### 4. 모바일 Google OAuth 인증 및 앱 복귀

#### 문제

Google 계정 선택 이후 앱이 정상적으로 복귀하지 않거나, 개발용 런처 화면으로 이동하는 문제가 발생했습니다.

#### 해결

- Supabase OAuth Redirect URL 확인
- 커스텀 URL Scheme 설정
- ADB를 이용한 딥링크 테스트
- OAuth 결과 URL 검증
- 인증 결과를 기반으로 Supabase Session 설정
- 인증 상태 및 세션 유지 여부 검증

외부 인증 브라우저에서 앱으로 복귀하는 과정과 모바일 인증 상태 관리 방식을 이해했습니다. 로그인, 로그아웃 및 앱 재실행 후 세션 유지 여부를 확인했습니다.

### 5. 모바일 이미지 업로드 및 Storage 관리

#### 문제

모바일에서는 웹 브라우저와 동일한 방식으로 로컬 사진 파일을 처리하기 어려웠습니다. 또한 사진 업로드 중 오류가 발생하거나 관측 기록을 삭제할 때 Storage에 불필요한 파일이 남을 수 있었습니다.

#### 해결

Expo Image Picker와 Expo File System을 사용하여 사진 선택 및 로컬 파일 읽기 기능을 구현했습니다.

```text
Image Picker
    ↓
로컬 이미지 URI
    ↓
파일 형식 및 크기 검증
    ↓
ArrayBuffer 변환
    ↓
Supabase Storage 업로드
    ↓
observation_images 테이블 연결
```

사진 업로드 실패 시 이미 업로드된 파일의 정리를 시도하며, 관측 기록 삭제 및 사진 삭제 시에도 Storage 파일을 함께 정리합니다.

Storage 정리 실패는 별도로 처리하여 데이터 변경 결과와 파일 정리 결과를 구분할 수 있도록 구현했습니다.

### 6. GPS 위치 조회 및 지역명 표시

#### 문제

Android Emulator에서 현재 위치 조회가 지연되거나 기본 해외 좌표가 반환되는 문제가 발생했습니다. 또한 역지오코딩으로 조회한 지역명이 영문으로 표시되는 경우가 있었습니다.

#### 해결

- 위치 접근 권한 확인
- 기기의 위치 서비스 활성화 여부 확인
- 위치 조회 제한 시간 설정
- 에뮬레이터 GPS 좌표 변경 및 검증
- 국내 지원 좌표 범위 확인
- 역지오코딩 결과의 한글 지역명 매핑
- 서울 기준 관측 환경으로 전환하는 기능 제공

LocationContext를 통해 Today 화면과 천체 상세 화면에서 동일한 관측 위치를 사용할 수 있도록 구성했습니다.

### 7. 앱 실행 시 흰 화면 노출

#### 문제

다크 테마 앱의 스플래시 화면과 메인 화면 사이에 일시적으로 흰 화면이 표시되는 문제가 발생했습니다.

#### 개선

- 스플래시와 앱 기본 배경색 통일
- 다크 테마 설정
- 스플래시 종료 시점 제어
- Development Build와 Release Build의 실행 환경 비교

개발용 런처와 실제 배포 환경의 차이를 고려하여 Release APK를 생성하고 독립 실행 상태를 확인했습니다. 시작 화면 전환은 향후 다양한 기기에서도 검증할 예정입니다.

---

## 🧪 QA / Testing

Android Emulator를 이용하여 기능별 테스트 및 회귀 테스트를 수행했습니다.

| 테스트 항목 | 검증 내용 |
| :--- | :--- |
| 인증 | 로그인, 로그아웃, 세션 유지 |
| Google OAuth | 계정 선택 및 앱 복귀 |
| 관측 기록 | 작성, 조회, 수정, 삭제 |
| 사진 관리 | 업로드, 갤러리, 삭제, Storage 정리 |
| 데이터 연동 | 웹과 모바일 간 관측 기록 공유 |
| 도감 | 관측 기록에 따른 수집 상태 반영 |
| 관심 천체 | 등록, 해제 및 필터 |
| 프로필 | 닉네임 및 프로필 이미지 수정 |
| 위치 | 권한 처리, GPS 조회, 기본 위치 전환 |
| 천문 정보 | 기상 정보, 추천 천체, 방위 및 고도 표시 |
| 네이티브 빌드 | Development / Release Build |
| APK 설치 | Metro 서버 없이 독립 실행 |

개발 과정에서 오류 상황과 예외 케이스를 함께 검토하고, 기능 구현 이후 기존 기능에 대한 영향 여부를 확인했습니다.

---

## 📂 주요 폴더 구조

```text
astrolog-mobile/
├── app/
│   ├── (tabs)/
│   │   ├── _layout.jsx
│   │   ├── index.jsx
│   │   ├── explore.jsx
│   │   ├── observations.jsx
│   │   ├── collection.jsx
│   │   └── observatory.jsx
│   ├── objects/
│   │   └── [id].jsx
│   ├── observations/
│   └── _layout.jsx
├── assets/
├── components/
├── constants/
│   └── theme.js
├── contexts/
│   ├── AuthContext.jsx
│   └── LocationContext.jsx
├── docs/
│   └── screenshots/
├── lib/
│   ├── astronomy/
│   ├── celestial/
│   ├── supabase/
│   ├── location.js
│   ├── observationImages.js
│   ├── observations.js
│   ├── observatory.js
│   └── profiles.js
├── screens/
│   ├── ExploreScreen.jsx
│   └── TodayScreen.jsx
├── app.json
├── package.json
└── README.md
```

Expo Router의 파일 기반 라우팅을 이용하여 탭 화면과 천체 상세, 관측 기록 화면을 구성했습니다.

UI 컴포넌트, 외부 데이터 조회, 전역 상태 관리 및 화면 구성의 역할을 분리했습니다.

---

## 🚀 실행 방법

### 1. Android APK 설치

[GitHub Releases](https://github.com/RaeChoe/astrolog-mobile/releases/latest)에서 최신 APK를 다운로드할 수 있습니다.

1. `AstroLog-v1.0.0.apk`를 다운로드합니다.
2. Android 기기에서 APK를 실행합니다.
3. 필요한 경우 해당 출처의 앱 설치를 허용합니다.
4. 설치가 완료되면 AstroLog를 실행합니다.

- ARM64 / x86_64 지원
- Metro 개발 서버 없이 실행 가능
- 서비스 데이터 및 인증 기능 이용 시 인터넷 연결 필요

### 2. 개발 환경 실행

Android Studio, Android SDK, JDK 및 Node.js가 필요합니다.

```bash
git clone https://github.com/RaeChoe/astrolog-mobile.git
cd astrolog-mobile
npm ci
```

프로젝트 최상위 경로에 `.env.local` 파일을 생성합니다.

```env
EXPO_PUBLIC_SUPABASE_URL=
EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY=
EXPO_PUBLIC_ASTROLOG_API_URL=https://astrol-log-woad.vercel.app
```

자체 Supabase 프로젝트를 사용하는 경우 웹 프로젝트와 동일한 DB 스키마, RLS 정책, Storage Bucket 및 Google OAuth 설정이 필요합니다. `EXPO_PUBLIC_` 환경 변수에는 공개 가능한 값만 지정하고 서비스 역할 키나 비밀 API 키를 포함하지 않습니다.

Supabase Auth Redirect URLs에는 아래 앱 주소를 등록합니다.

```text
astrolog://observatory
```

Android Development Build를 생성합니다.

```bash
npx expo run:android
```

이후 JavaScript 코드만 변경한 경우:

```bash
npx expo start --dev-client
```

네이티브 모듈 또는 Expo 네이티브 설정을 변경한 경우에는 필요에 따라 prebuild 및 네이티브 앱 재빌드를 수행합니다.

### 3. Release APK 빌드

Windows PowerShell 기준. `android` 디렉터리가 없다면 먼저 `npx expo prebuild --platform android`를 실행합니다.

```powershell
cd android
.\gradlew.bat :app:assembleRelease "-PreactNativeArchitectures=arm64-v8a,x86_64"
```

생성 경로:

```text
android/app/build/outputs/apk/release/app-release.apk
```

Android Emulator 또는 연결된 기기에 설치:

```powershell
adb install -r .\app\build\outputs\apk\release\app-release.apk
```

현재 릴리즈는 포트폴리오 및 기능 체험을 위한 Android APK이며, Google Play Store 정식 출시 버전은 아닙니다.

---

## 📈 향후 발전 방향

### Sky Finder — 기기 방향 센서 기반 천체 탐색

현재는 사용자의 위치를 기반으로 천체의 방위각과 고도를 계산하여 시각적으로 표시합니다.

향후 스마트폰의 방향 및 자세 센서를 연동하여 실제 관측 환경에서 천체를 찾을 수 있도록 발전시킬 계획입니다.

- 스마트폰 회전에 따른 나침반 방향 변경
- 천체가 위치한 방향으로 회전 안내
- 스마트폰을 들어 올려야 하는 각도 표시
- 기기 방향과 천체 방향이 일치할 때 시각적 피드백
- 기기 센서 보정 및 측정 오차 처리
- AR 기반 천체 위치 표시 검토

### 서비스 확장

- 천문 이벤트 및 관측 가능 시간 알림
- 관심 천체 기반 개인화 추천
- 관측 장소 즐겨찾기
- 네트워크 연결이 없는 환경을 위한 임시 기록 저장
- 국내 외 지역 지원 확대
- 다양한 Android 실기기 및 iOS 환경 검증

---

## 📝 프로젝트를 통해 경험한 것

AstroLog Mobile을 개발하며 기존 웹 서비스의 기능을 모바일 환경으로 확장하는 경험을 얻었습니다.

웹과 모바일에서 공통 백엔드 및 API를 재사용하고, 플랫폼별 인증 방식과 데이터 관리 방식을 고려하여 일관된 서비스 경험을 제공하도록 구현했습니다.

특히 React Native의 네이티브 모듈, GPS 위치 정보, 모바일 사진 파일 처리, Google OAuth 딥링크 및 세션 관리 등을 경험했습니다.

Android 빌드 과정에서는 Gradle, CMake, Android SDK 및 라이브러리 호환 문제를 분석하고 해결하면서 JavaScript 개발 환경과 네이티브 빌드 환경의 차이를 이해했습니다.

또한 QA 실무에서의 경험을 바탕으로 기능별 테스트와 회귀 테스트를 수행하여 구현 과정에서 발생하는 문제 및 예외 상황을 검증했습니다.

최종적으로 독립 실행 가능한 Android Release APK를 생성하고, GitHub Releases를 통해 배포했습니다.
