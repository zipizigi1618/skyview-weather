# 하늘뷰 (SkyView)

브라우저의 **Geolocation API**를 이용해 현재 위치 기반 실시간 날씨와 예보, 대기질 정보를 보여주는 순수 HTML / CSS / JavaScript 웹 앱입니다.

## 주요 기능

- **브라우저 위치 기반 조회 (`navigator.geolocation`)**: 현재 위도·경도와 정확도를 확인하고, 한국어 지역명으로 역지오코딩하여 날씨를 표시합니다.
- **시간대별 & 주간 예보**: 현재 시각 기준 24시간 예보와 7일 최저·최고 기온 범위 막대를 제공합니다.
- **상세 기상 및 대기질 지표**: 체감 온도, 습도, 강수확률, 풍속·풍향, 자외선 지수, 미세먼지(`PM2.5`, `PM10`), 기압, 일출·일몰 및 낮 길이 진행 바를 표시합니다.
- **도시 검색 & 단위 전환**: 국내외 도시 검색, 빠른 지역 선택(`서울`, `부산`, `제주`, `도쿄`), `°C` / `°F` 전환 및 날씨·낮/밤에 따른 자동 테마 변경을 지원합니다.

## 사용 기술 및 API

- **Frontend**: Vanilla HTML5, CSS3 (Glassmorphism), JavaScript (ES6+)
- **날씨·지오코딩·대기질**: [Open-Meteo API](https://open-meteo.com/)
- **역지오코딩**: [BigDataCloud Reverse Geocoding API](https://www.bigdatacloud.com/)

## 실행 안내

브라우저의 `Geolocation API`는 보안 정책상 `http://localhost` 또는 `https://` 환경에서 정상 동작합니다. 로컬 서버를 통해 여는 것을 권장합니다.
