(() => {
  "use strict";

  const FALLBACK_CITY = {
    lat: 37.5665,
    lon: 126.9780,
    name: "서울 (기본 위치)",
    source: "기본값",
  };

  const state = {
    unit: localStorage.getItem("skyview_unit") === "F" ? "F" : "C",
    weatherData: null,
    airData: null,
    locationInfo: null,
  };

  const els = {
    body: document.body,
    dashboard: document.getElementById("dashboard"),
    statusBadge: document.getElementById("status-badge"),
    statusText: document.getElementById("status-text"),
    errorBanner: document.getElementById("error-banner"),
    errorTitle: document.getElementById("error-title"),
    errorDetail: document.getElementById("error-detail"),
    errorFallbackBtn: document.getElementById("error-fallback-btn"),
    searchForm: document.getElementById("search-form"),
    cityInput: document.getElementById("city-input"),
    searchResults: document.getElementById("search-results"),
    locateBtn: document.getElementById("locate-btn"),
    unitC: document.getElementById("unit-c"),
    unitF: document.getElementById("unit-f"),
    locationName: document.getElementById("location-name"),
    locationSource: document.getElementById("location-source"),
    locationMeta: document.getElementById("location-meta"),
    updatedTime: document.getElementById("updated-time"),
    heroIcon: document.getElementById("hero-icon"),
    currentTemp: document.getElementById("current-temp"),
    weatherDesc: document.getElementById("weather-desc"),
    tempRange: document.getElementById("temp-range"),
    apparentTemp: document.getElementById("apparent-temp"),
    humidity: document.getElementById("humidity"),
    precipProb: document.getElementById("precip-prob"),
    hourlyList: document.getElementById("hourly-list"),
    dailyList: document.getElementById("daily-list"),
    windSpeed: document.getElementById("wind-speed"),
    windDirArrow: document.getElementById("wind-dir-arrow"),
    windDirText: document.getElementById("wind-dir-text"),
    uvIndex: document.getElementById("uv-index"),
    uvBadge: document.getElementById("uv-badge"),
    uvAdvice: document.getElementById("uv-advice"),
    pm25Value: document.getElementById("pm25-value"),
    aqiBadge: document.getElementById("aqi-badge"),
    pm10Value: document.getElementById("pm10-value"),
    pressureValue: document.getElementById("pressure-value"),
    precipAmount: document.getElementById("precip-amount"),
    sunriseTime: document.getElementById("sunrise-time"),
    sunsetTime: document.getElementById("sunset-time"),
    sunProgress: document.getElementById("sun-progress"),
    daylightDuration: document.getElementById("daylight-duration"),
  };

  const WMO_WEATHER_MAP = {
    0: { label: "맑음", icon: "clear", theme: "clear" },
    1: { label: "대체로 맑음", icon: "partly-cloudy", theme: "clear" },
    2: { label: "구름 조금", icon: "partly-cloudy", theme: "cloudy" },
    3: { label: "흐림", icon: "cloudy", theme: "cloudy" },
    45: { label: "안개", icon: "fog", theme: "cloudy" },
    48: { label: "짙은 안개", icon: "fog", theme: "cloudy" },
    51: { label: "약한 이슬비", icon: "rain", theme: "rain" },
    53: { label: "이슬비", icon: "rain", theme: "rain" },
    55: { label: "강한 이슬비", icon: "rain", theme: "rain" },
    56: { label: "약한 어는 이슬비", icon: "rain", theme: "rain" },
    57: { label: "어는 이슬비", icon: "rain", theme: "rain" },
    61: { label: "약한 비", icon: "rain", theme: "rain" },
    63: { label: "비", icon: "rain", theme: "rain" },
    65: { label: "강한 비", icon: "rain", theme: "rain" },
    66: { label: "약한 어는 비", icon: "rain", theme: "rain" },
    67: { label: "어는 비", icon: "rain", theme: "rain" },
    71: { label: "약한 눈", icon: "snow", theme: "snow" },
    73: { label: "눈", icon: "snow", theme: "snow" },
    75: { label: "강한 눈", icon: "snow", theme: "snow" },
    77: { label: "싸라기눈", icon: "snow", theme: "snow" },
    80: { label: "약한 소나기", icon: "rain", theme: "rain" },
    81: { label: "소나기", icon: "rain", theme: "rain" },
    82: { label: "강한 소나기", icon: "rain", theme: "rain" },
    85: { label: "약한 눈보라", icon: "snow", theme: "snow" },
    86: { label: "강한 눈보라", icon: "snow", theme: "snow" },
    95: { label: "뇌우", icon: "thunder", theme: "rain" },
    96: { label: "우박을 동반한 뇌우", icon: "thunder", theme: "rain" },
    99: { label: "강한 우박 뇌우", icon: "thunder", theme: "rain" },
  };

  function getWeatherMeta(code, isDay = 1) {
    const entry = WMO_WEATHER_MAP[code] || { label: "알 수 없음", icon: "cloudy", theme: "cloudy" };
    let iconKey = entry.icon;
    if (iconKey === "clear") {
      iconKey = isDay ? "clear-day" : "clear-night";
    } else if (iconKey === "partly-cloudy") {
      iconKey = isDay ? "partly-cloudy-day" : "partly-cloudy-night";
    }
    return {
      label: entry.label,
      iconKey,
      theme: entry.theme,
    };
  }

  function createWeatherSvg(iconKey) {
    const icons = {
      "clear-day": `
        <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
          <circle cx="32" cy="32" r="14" fill="#FFD95A"/>
          <g stroke="#FFD95A" stroke-width="3.2" stroke-linecap="round">
            <line x1="32" y1="6" x2="32" y2="12"/>
            <line x1="32" y1="52" x2="32" y2="58"/>
            <line x1="6" y1="32" x2="12" y2="32"/>
            <line x1="52" y1="32" x2="58" y2="32"/>
            <line x1="13.6" y1="13.6" x2="17.9" y2="17.9"/>
            <line x1="46.1" y1="46.1" x2="50.4" y2="50.4"/>
            <line x1="50.4" y1="13.6" x2="46.1" y2="17.9"/>
            <line x1="17.9" y1="46.1" x2="13.6" y2="50.4"/>
          </g>
        </svg>`,
      "clear-night": `
        <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M42.5 40.5A17 17 0 0 1 23.5 21.5a16.9 16.9 0 0 1 2.2-8.3A18 18 0 1 0 50.8 38.3a16.9 16.9 0 0 1-8.3 2.2Z" fill="#FDE68A"/>
          <circle cx="47" cy="17" r="2" fill="#FEF3C7"/>
          <circle cx="52" cy="25" r="1.4" fill="#FEF3C7"/>
        </svg>`,
      "partly-cloudy-day": `
        <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
          <circle cx="24" cy="24" r="10" fill="#FFD95A"/>
          <g stroke="#FFD95A" stroke-width="2.6" stroke-linecap="round">
            <line x1="24" y1="7" x2="24" y2="11"/>
            <line x1="7" y1="24" x2="11" y2="24"/>
            <line x1="12" y1="12" x2="15" y2="15"/>
            <line x1="36" y1="12" x2="33" y2="15"/>
          </g>
          <path d="M21 48h25a9 9 0 0 0 1.4-17.9A12 12 0 0 0 24.5 27a10.5 10.5 0 0 0-3.5 21Z" fill="#F8FAFC"/>
        </svg>`,
      "partly-cloudy-night": `
        <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M29 29a11 11 0 0 1-11-11c0-1.6.3-3.1.9-4.5A12 12 0 1 0 33.5 28c-1.4.6-2.9 1-4.5 1Z" fill="#FDE68A"/>
          <path d="M21 49h25a9 9 0 0 0 1.4-17.9A12 12 0 0 0 24.5 28a10.5 10.5 0 0 0-3.5 21Z" fill="#E2E8F0"/>
        </svg>`,
      cloudy: `
        <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M18 46h28a10 10 0 0 0 1.6-19.9A13.5 13.5 0 0 0 21.8 22.5 11.5 11.5 0 0 0 18 46Z" fill="#F1F5F9"/>
        </svg>`,
      fog: `
        <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M18 36h28a8.5 8.5 0 0 0 1.4-16.9A11.5 11.5 0 0 0 25 16.5 9.8 9.8 0 0 0 18 36Z" fill="#E2E8F0"/>
          <g stroke="#CBD5E1" stroke-width="3.2" stroke-linecap="round">
            <line x1="14" y1="43" x2="50" y2="43"/>
            <line x1="19" y1="50" x2="45" y2="50"/>
          </g>
        </svg>`,
      rain: `
        <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M18 38h28a9 9 0 0 0 1.4-17.9A12.5 12.5 0 0 0 23.5 17 10.5 10.5 0 0 0 18 38Z" fill="#E2E8F0"/>
          <g stroke="#7DD3FC" stroke-width="3.2" stroke-linecap="round">
            <line x1="23" y1="44" x2="20" y2="53"/>
            <line x1="33" y1="44" x2="30" y2="53"/>
            <line x1="43" y1="44" x2="40" y2="53"/>
          </g>
        </svg>`,
      snow: `
        <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M18 37h28a9 9 0 0 0 1.4-17.9A12.5 12.5 0 0 0 23.5 16 10.5 10.5 0 0 0 18 37Z" fill="#F8FAFC"/>
          <g fill="#E0F2FE">
            <circle cx="22" cy="46" r="2.5"/>
            <circle cx="32" cy="50" r="2.5"/>
            <circle cx="42" cy="46" r="2.5"/>
            <circle cx="27" cy="55" r="2"/>
            <circle cx="38" cy="55" r="2"/>
          </g>
        </svg>`,
      thunder: `
        <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M18 37h28a9 9 0 0 0 1.4-17.9A12.5 12.5 0 0 0 23.5 16 10.5 10.5 0 0 0 18 37Z" fill="#CBD5E1"/>
          <path d="M34 38 25 50h7l-2 10 11-14h-7l3-8Z" fill="#FACC15"/>
        </svg>`,
    };
    return icons[iconKey] || icons.cloudy;
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function formatTemp(celsiusValue, includeUnit = false) {
    if (celsiusValue === null || celsiusValue === undefined || Number.isNaN(celsiusValue)) {
      return "--°";
    }
    const val = state.unit === "F" ? (celsiusValue * 9) / 5 + 32 : celsiusValue;
    const rounded = Math.round(val);
    return includeUnit ? `${rounded}°${state.unit}` : `${rounded}°`;
  }

  function toDisplayTempNumber(celsiusValue) {
    return state.unit === "F" ? (celsiusValue * 9) / 5 + 32 : celsiusValue;
  }

  function setStatus(message, mode = "ok") {
    els.statusText.textContent = message;
    els.statusBadge.classList.remove("is-loading", "is-error");
    if (mode === "loading") {
      els.statusBadge.classList.add("is-loading");
    } else if (mode === "error") {
      els.statusBadge.classList.add("is-error");
    }
  }

  function showError(title, detail) {
    els.errorTitle.textContent = title;
    els.errorDetail.textContent = detail;
    els.errorBanner.classList.remove("hidden");
  }

  function hideError() {
    els.errorBanner.classList.add("hidden");
  }

  function applyTheme(themeType, isDay) {
    els.body.classList.remove(
      "theme-day-clear",
      "theme-day-cloudy",
      "theme-rain",
      "theme-snow",
      "theme-night"
    );

    if (!isDay && themeType !== "rain" && themeType !== "snow") {
      els.body.classList.add("theme-night");
      return;
    }

    if (themeType === "rain") {
      els.body.classList.add("theme-rain");
    } else if (themeType === "snow") {
      els.body.classList.add("theme-snow");
    } else if (themeType === "cloudy") {
      els.body.classList.add("theme-day-cloudy");
    } else {
      els.body.classList.add("theme-day-clear");
    }
  }

  function getWindDirectionText(degrees) {
    if (degrees === null || degrees === undefined) return "풍향 정보 없음";
    const dirs = ["북풍", "북동풍", "동풍", "남동풍", "남풍", "남서풍", "서풍", "북서풍"];
    const idx = Math.round(((degrees % 360) / 45)) % 8;
    return `${dirs[idx]} (${Math.round(degrees)}°)`;
  }

  function getUvInfo(uv) {
    if (uv === null || uv === undefined) {
      return { text: "--", cls: "", advice: "자외선 데이터 없음" };
    }
    if (uv < 3) return { text: "낮음", cls: "level-good", advice: "야외 활동에 무리 없어요" };
    if (uv < 6) return { text: "보통", cls: "level-moderate", advice: "선크림 사용을 권장해요" };
    if (uv < 8) return { text: "높음", cls: "level-high", advice: "모자·선글라스를 챙기세요" };
    return { text: "매우 높음", cls: "level-very-high", advice: "한낮 직사광선을 피하세요" };
  }

  function getPm25Info(pm25) {
    if (pm25 === null || pm25 === undefined) {
      return { text: "--", cls: "" };
    }
    if (pm25 <= 15) return { text: "좋음", cls: "level-good" };
    if (pm25 <= 35) return { text: "보통", cls: "level-moderate" };
    if (pm25 <= 75) return { text: "나쁨", cls: "level-high" };
    return { text: "매우 나쁨", cls: "level-very-high" };
  }

  function formatHourLabel(isoTime, index) {
    if (index === 0) return "지금";
    const hh = isoTime.slice(11, 13);
    return `${Number(hh)}시`;
  }

  function formatDayLabel(isoDate, index) {
    if (index === 0) return "오늘";
    if (index === 1) return "내일";
    const [year, month, day] = isoDate.split("-").map(Number);
    const date = new Date(year, month - 1, day);
    const weekdays = ["일", "월", "화", "수", "목", "금", "토"];
    return `${month}/${day} (${weekdays[date.getDay()]})`;
  }

  function formatTimeHHMM(isoDateTime) {
    if (!isoDateTime || isoDateTime.length < 16) return "--:--";
    return isoDateTime.slice(11, 16);
  }

  function computeSunProgress(currentIso, sunriseIso, sunsetIso) {
    if (!currentIso || !sunriseIso || !sunsetIso) {
      return { percent: 0, durationText: "낮 길이 --" };
    }
    const toMinutes = (iso) => {
      const [h, m] = iso.slice(11, 16).split(":").map(Number);
      return h * 60 + m;
    };
    const nowM = toMinutes(currentIso);
    const riseM = toMinutes(sunriseIso);
    const setM = toMinutes(sunsetIso);
    const diff = Math.max(setM - riseM, 1);
    const hours = Math.floor(diff / 60);
    const mins = diff % 60;
    const rawPct = ((nowM - riseM) / diff) * 100;
    const percent = Math.min(100, Math.max(0, rawPct));
    return {
      percent,
      durationText: `낮 길이 ${hours}시간 ${mins}분`,
    };
  }

  async function reverseGeocode(lat, lon) {
    const url = `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lon}&localityLanguage=ko`;
    const res = await fetch(url);
    if (!res.ok) throw new Error("역지오코딩 실패");
    const data = await res.json();
    const parts = [data.city || data.locality, data.principalSubdivision, data.countryName]
      .filter(Boolean)
      .filter((item, idx, arr) => arr.indexOf(item) === idx);
    if (parts.length > 0) {
      return parts.slice(0, 2).join(", ");
    }
    return `${lat.toFixed(3)}, ${lon.toFixed(3)}`;
  }

  async function fetchWeatherAndAir(lat, lon) {
    const weatherUrl =
      `https://api.open-meteo.com/v1/forecast` +
      `?latitude=${lat}&longitude=${lon}` +
      `&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,surface_pressure,wind_speed_10m,wind_direction_10m` +
      `&hourly=temperature_2m,weather_code,precipitation_probability,is_day` +
      `&daily=weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset,uv_index_max,precipitation_probability_max` +
      `&wind_speed_unit=ms&timezone=auto&forecast_days=7`;

    const airUrl =
      `https://air-quality-api.open-meteo.com/v1/air-quality` +
      `?latitude=${lat}&longitude=${lon}` +
      `&current=pm10,pm2_5,european_aqi&timezone=auto`;

    const [weatherRes, airRes] = await Promise.allSettled([fetch(weatherUrl), fetch(airUrl)]);

    if (weatherRes.status !== "fulfilled" || !weatherRes.value.ok) {
      throw new Error("날씨 API 응답을 받지 못했습니다.");
    }
    const weatherData = await weatherRes.value.json();

    let airData = null;
    if (airRes.status === "fulfilled" && airRes.value.ok) {
      airData = await airRes.value.json();
    }

    return { weatherData, airData };
  }

  async function loadLocationWeather({ lat, lon, name, source, accuracy }) {
    els.dashboard.classList.add("is-loading");
    setStatus("최신 기상 데이터를 불러오는 중...", "loading");

    try {
      const weatherPromise = fetchWeatherAndAir(lat, lon);
      const namePromise = name ? Promise.resolve(name) : reverseGeocode(lat, lon);

      const [weatherResult, nameResult] = await Promise.allSettled([weatherPromise, namePromise]);

      if (weatherResult.status !== "fulfilled") {
        throw weatherResult.reason;
      }

      const resolvedName =
        nameResult.status === "fulfilled" && nameResult.value
          ? nameResult.value
          : `${lat.toFixed(3)}°N, ${lon.toFixed(3)}°E`;

      state.weatherData = weatherResult.value.weatherData;
      state.airData = weatherResult.value.airData;
      state.locationInfo = {
        lat,
        lon,
        name: resolvedName,
        source: source || "위치 조회",
        accuracy: accuracy || null,
      };

      renderAll();
      setStatus(`${resolvedName} 날씨를 표시하고 있습니다.`, "ok");
    } catch (err) {
      setStatus("날씨 정보를 불러오지 못했습니다.", "error");
      showError(
        "날씨 데이터 조회 오류",
        err.message || "네트워크 연결 상태를 확인한 뒤 다시 시도해 주세요."
      );
    } finally {
      els.dashboard.classList.remove("is-loading");
    }
  }

  function renderAll() {
    const data = state.weatherData;
    const loc = state.locationInfo;
    if (!data || !loc) return;

    const current = data.current;
    const daily = data.daily;
    const hourly = data.hourly;
    const meta = getWeatherMeta(current.weather_code, current.is_day);

    applyTheme(meta.theme, current.is_day === 1);

    // 위치 및 기본 정보
    els.locationName.textContent = loc.name;
    els.locationSource.textContent = loc.source;
    const accText = loc.accuracy ? ` · 정확도 약 ${Math.round(loc.accuracy)}m` : "";
    els.locationMeta.textContent = `위도 ${loc.lat.toFixed(4)} · 경도 ${loc.lon.toFixed(4)}${accText}`;
    els.updatedTime.textContent = `기준 시각: ${current.time.replace("T", " ")} (${data.timezone_abbreviation || "현지"})`;

    // 히어로 카드
    els.heroIcon.innerHTML = createWeatherSvg(meta.iconKey);
    els.currentTemp.textContent = formatTemp(current.temperature_2m);
    els.weatherDesc.textContent = meta.label;
    els.tempRange.textContent = `최고 ${formatTemp(daily.temperature_2m_max[0])} · 최저 ${formatTemp(daily.temperature_2m_min[0])}`;
    els.apparentTemp.textContent = formatTemp(current.apparent_temperature);
    els.humidity.textContent = `${Math.round(current.relative_humidity_2m)}%`;
    els.precipProb.textContent = `${daily.precipitation_probability_max[0] ?? 0}%`;

    // 시간대별 예보 (현재 시각부터 24시간)
    renderHourly(hourly, current.time);

    // 7일 예보
    renderDaily(daily);

    // 상세 지표
    els.windSpeed.textContent = `${Number(current.wind_speed_10m).toFixed(1)} m/s`;
    els.windDirArrow.style.transform = `rotate(${Math.round(current.wind_direction_10m)}deg)`;
    els.windDirText.textContent = getWindDirectionText(current.wind_direction_10m);

    const uvVal = daily.uv_index_max[0];
    const uvInfo = getUvInfo(uvVal);
    els.uvIndex.textContent = uvVal !== undefined && uvVal !== null ? uvVal.toFixed(1) : "--";
    els.uvBadge.textContent = uvInfo.text;
    els.uvBadge.className = `level-badge ${uvInfo.cls}`;
    els.uvAdvice.textContent = uvInfo.advice;

    const airCur = state.airData?.current;
    const pm25 = airCur?.pm2_5;
    const pm10 = airCur?.pm10;
    const pmInfo = getPm25Info(pm25);
    els.pm25Value.textContent = pm25 !== undefined && pm25 !== null ? `${Math.round(pm25)} ㎍/㎥` : "정보 없음";
    els.aqiBadge.textContent = pmInfo.text;
    els.aqiBadge.className = `level-badge ${pmInfo.cls}`;
    els.pm10Value.textContent =
      pm10 !== undefined && pm10 !== null ? `PM10(미세먼지): ${Math.round(pm10)} ㎍/㎥` : "PM10 데이터 없음";

    els.pressureValue.textContent = `${Math.round(current.surface_pressure)} hPa`;
    els.precipAmount.textContent = `현재 강수량: ${Number(current.precipitation).toFixed(1)} mm`;

    // 일출 / 일몰
    const sunriseIso = daily.sunrise[0];
    const sunsetIso = daily.sunset[0];
    const sunInfo = computeSunProgress(current.time, sunriseIso, sunsetIso);
    els.sunriseTime.textContent = formatTimeHHMM(sunriseIso);
    els.sunsetTime.textContent = formatTimeHHMM(sunsetIso);
    els.sunProgress.style.width = `${sunInfo.percent.toFixed(1)}%`;
    els.daylightDuration.textContent = sunInfo.durationText;
  }

  function renderHourly(hourly, currentIso) {
    const currentHourPrefix = currentIso.slice(0, 13);
    let startIdx = hourly.time.findIndex((t) => t.startsWith(currentHourPrefix));
    if (startIdx < 0) startIdx = 0;

    const sliceEnd = Math.min(startIdx + 24, hourly.time.length);
    const items = [];

    for (let i = startIdx; i < sliceEnd; i++) {
      const offset = i - startIdx;
      const wMeta = getWeatherMeta(hourly.weather_code[i], hourly.is_day[i]);
      const pop = hourly.precipitation_probability[i] ?? 0;
      items.push(`
        <div class="hourly-item ${offset === 0 ? "is-now" : ""}">
          <span class="hourly-time">${formatHourLabel(hourly.time[i], offset)}</span>
          <div class="hourly-icon" aria-hidden="true">${createWeatherSvg(wMeta.iconKey)}</div>
          <span class="hourly-temp">${formatTemp(hourly.temperature_2m[i])}</span>
          <span class="hourly-pop">${pop > 0 ? `💧 ${pop}%` : "·"}</span>
        </div>
      `);
    }

    els.hourlyList.innerHTML = items.join("");
  }

  function renderDaily(daily) {
    const minList = daily.temperature_2m_min.map(toDisplayTempNumber);
    const maxList = daily.temperature_2m_max.map(toDisplayTempNumber);
    const globalMin = Math.min(...minList);
    const globalMax = Math.max(...maxList);
    const span = Math.max(globalMax - globalMin, 1);

    const rows = daily.time.map((dateStr, idx) => {
      const wMeta = getWeatherMeta(daily.weather_code[idx], 1);
      const pop = daily.precipitation_probability_max[idx] ?? 0;
      const leftPct = ((minList[idx] - globalMin) / span) * 100;
      const widthPct = Math.max(((maxList[idx] - minList[idx]) / span) * 100, 8);

      return `
        <div class="daily-item">
          <span class="daily-day">${formatDayLabel(dateStr, idx)}</span>
          <div class="daily-icon" title="${wMeta.label}" aria-hidden="true">${createWeatherSvg(wMeta.iconKey)}</div>
          <span class="daily-pop">${pop > 0 ? `${pop}%` : ""}</span>
          <div class="daily-range">
            <span class="daily-min">${formatTemp(daily.temperature_2m_min[idx])}</span>
            <div class="range-bar-track">
              <div class="range-bar-fill" style="left: ${leftPct.toFixed(1)}%; width: ${widthPct.toFixed(1)}%;"></div>
            </div>
            <span class="daily-max">${formatTemp(daily.temperature_2m_max[idx])}</span>
          </div>
        </div>
      `;
    });

    els.dailyList.innerHTML = rows.join("");
  }

  function requestBrowserLocation() {
    hideError();

    if (!("geolocation" in navigator)) {
      setStatus("브라우저가 위치 기능을 지원하지 않습니다.", "error");
      showError(
        "Geolocation API 미지원",
        "현재 브라우저는 위치 서비스를 지원하지 않습니다. 상단 검색창에서 도시를 검색하거나 서울 날씨를 확인해 보세요."
      );
      loadLocationWeather(FALLBACK_CITY);
      return;
    }

    setStatus("브라우저에서 현재 위치를 요청하는 중...", "loading");

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude, accuracy } = position.coords;
        hideError();
        loadLocationWeather({
          lat: latitude,
          lon: longitude,
          source: "브라우저 위치",
          accuracy,
        });
      },
      (error) => {
        let title = "위치 정보를 가져오지 못했습니다";
        let detail = "기본 위치(서울) 날씨를 대신 표시합니다. 도시 검색으로도 조회할 수 있습니다.";

        if (error.code === error.PERMISSION_DENIED) {
          title = "위치 접근 권한이 거부되었습니다";
          detail = window.isSecureContext
            ? "브라우저 주소창의 위치 권한을 허용한 뒤 '내 위치'를 다시 눌러 주세요. 우선 서울 날씨를 표시합니다."
            : "file:// 경로에서는 브라우저 보안 정책으로 위치 권한이 차단될 수 있습니다. 로컬 서버(localhost)로 실행하거나 도시 검색을 이용해 주세요.";
        } else if (error.code === error.POSITION_UNAVAILABLE) {
          title = "위치 신호를 찾을 수 없습니다";
          detail = "네트워크 또는 GPS 상태를 확인한 뒤 다시 시도해 주세요. 우선 서울 날씨를 표시합니다.";
        } else if (error.code === error.TIMEOUT) {
          title = "위치 확인 시간이 초과되었습니다";
          detail = "응답이 지연되어 서울 날씨를 대신 표시합니다. '내 위치' 버튼으로 다시 시도할 수 있습니다.";
        }

        setStatus("위치 확인 실패 — 기본 위치(서울)로 표시 중", "error");
        showError(title, detail);
        loadLocationWeather(FALLBACK_CITY);
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 300000,
      }
    );
  }

  async function searchCities(query) {
    const trimmed = query.trim();
    if (!trimmed) {
      els.searchResults.classList.add("hidden");
      return;
    }

    try {
      const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(trimmed)}&count=6&language=ko&format=json`;
      const res = await fetch(url);
      if (!res.ok) throw new Error("검색 요청 실패");
      const data = await res.json();
      const results = data.results || [];

      if (results.length === 0) {
        els.searchResults.innerHTML = `<li><button type="button" disabled>검색 결과가 없습니다.</button></li>`;
        els.searchResults.classList.remove("hidden");
        return;
      }

      els.searchResults.innerHTML = results
        .map((item) => {
          const safeName = escapeHtml(item.name);
          const region = escapeHtml([item.admin1, item.country].filter(Boolean).join(" · "));
          return `
            <li>
              <button type="button" data-lat="${item.latitude}" data-lon="${item.longitude}" data-name="${safeName}">
                <strong>${safeName}</strong>
                <span class="search-result-sub">${region || "지구"}</span>
              </button>
            </li>
          `;
        })
        .join("");

      els.searchResults.classList.remove("hidden");
    } catch {
      els.searchResults.innerHTML = `<li><button type="button" disabled>도시 검색 중 오류가 발생했습니다.</button></li>`;
      els.searchResults.classList.remove("hidden");
    }
  }

  function updateUnitButtons() {
    els.unitC.classList.toggle("active", state.unit === "C");
    els.unitF.classList.toggle("active", state.unit === "F");
  }

  function setUnit(nextUnit) {
    if (state.unit === nextUnit) return;
    state.unit = nextUnit;
    localStorage.setItem("skyview_unit", nextUnit);
    updateUnitButtons();
    renderAll();
  }

  function bindEvents() {
    els.locateBtn.addEventListener("click", requestBrowserLocation);

    els.errorFallbackBtn.addEventListener("click", () => {
      hideError();
      loadLocationWeather({
        lat: 37.5665,
        lon: 126.9780,
        name: "서울",
        source: "추천 도시",
      });
    });

    els.unitC.addEventListener("click", () => setUnit("C"));
    els.unitF.addEventListener("click", () => setUnit("F"));

    els.searchForm.addEventListener("submit", (e) => {
      e.preventDefault();
      searchCities(els.cityInput.value);
    });

    els.searchResults.addEventListener("click", (e) => {
      const btn = e.target.closest("button[data-lat]");
      if (!btn) return;
      hideError();
      els.searchResults.classList.add("hidden");
      els.cityInput.value = btn.dataset.name;
      loadLocationWeather({
        lat: Number(btn.dataset.lat),
        lon: Number(btn.dataset.lon),
        name: btn.dataset.name,
        source: "도시 검색",
      });
    });

    document.addEventListener("click", (e) => {
      if (!e.target.closest(".search-wrapper")) {
        els.searchResults.classList.add("hidden");
      }
    });

    document.querySelectorAll(".quick-cities .chip").forEach((chip) => {
      chip.addEventListener("click", () => {
        hideError();
        loadLocationWeather({
          lat: Number(chip.dataset.lat),
          lon: Number(chip.dataset.lon),
          name: chip.dataset.name,
          source: "빠른 선택",
        });
      });
    });
  }

  function init() {
    updateUnitButtons();
    bindEvents();
    requestBrowserLocation();
  }

  init();
})();
