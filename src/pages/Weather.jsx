import { useCallback, useEffect, useMemo, useState } from "react";

const PRESET_CITIES = [
  { name: "Москва", country: "Россия", latitude: 55.7558, longitude: 37.6173 },
  { name: "Санкт-Петербург", country: "Россия", latitude: 59.9343, longitude: 30.3351 },
  { name: "Казань", country: "Россия", latitude: 55.7961, longitude: 49.1064 },
  { name: "Сочи", country: "Россия", latitude: 43.5855, longitude: 39.7231 },
  { name: "Екатеринбург", country: "Россия", latitude: 56.8389, longitude: 60.6057 },
];

const WMO_WEATHER = {
  0: { label: "Ясно", icon: "☀️" },
  1: { label: "Преимущественно ясно", icon: "🌤️" },
  2: { label: "Переменная облачность", icon: "⛅" },
  3: { label: "Пасмурно", icon: "☁️" },
  45: { label: "Туман", icon: "🌫️" },
  48: { label: "Изморозь", icon: "🌫️" },
  51: { label: "Лёгкая морось", icon: "🌦️" },
  53: { label: "Морось", icon: "🌦️" },
  55: { label: "Сильная морось", icon: "🌧️" },
  56: { label: "Ледяная морось", icon: "🌧️" },
  57: { label: "Сильная ледяная морось", icon: "🌧️" },
  61: { label: "Небольшой дождь", icon: "🌦️" },
  63: { label: "Дождь", icon: "🌧️" },
  65: { label: "Сильный дождь", icon: "🌧️" },
  66: { label: "Ледяной дождь", icon: "🌧️" },
  67: { label: "Сильный ледяной дождь", icon: "🌧️" },
  71: { label: "Небольшой снег", icon: "🌨️" },
  73: { label: "Снег", icon: "❄️" },
  75: { label: "Сильный снег", icon: "❄️" },
  77: { label: "Снежные зёрна", icon: "❄️" },
  80: { label: "Кратковременный дождь", icon: "🌦️" },
  81: { label: "Ливень", icon: "🌧️" },
  82: { label: "Сильный ливень", icon: "⛈️" },
  85: { label: "Снегопад", icon: "🌨️" },
  86: { label: "Сильный снегопад", icon: "❄️" },
  95: { label: "Гроза", icon: "⛈️" },
  96: { label: "Гроза с градом", icon: "⛈️" },
  99: { label: "Сильная гроза с градом", icon: "⛈️" },
};

function getWeatherInfo(code) {
  return WMO_WEATHER[code] || { label: "Неизвестно", icon: "🌡️" };
}

function formatDayName(dateStr, index) {
  if (index === 0) return "Сегодня";
  if (index === 1) return "Завтра";
  const date = new Date(`${dateStr}T00:00:00`);
  return date.toLocaleDateString("ru-RU", { weekday: "short" });
}

function formatShortDate(dateStr) {
  const date = new Date(`${dateStr}T00:00:00`);
  return date.toLocaleDateString("ru-RU", { day: "numeric", month: "short" });
}

function Weather() {
  const [city, setCity] = useState(PRESET_CITIES[0]);
  const [searchQuery, setSearchQuery] = useState("");
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(true);
  const [searching, setSearching] = useState(false);
  const [error, setError] = useState("");
  const [searchError, setSearchError] = useState("");

  const [refreshTick, setRefreshTick] = useState(0);

  useEffect(() => {
    let cancelled = false;

    async function loadWeather() {
      try {
        const params = new URLSearchParams({
          latitude: String(city.latitude),
          longitude: String(city.longitude),
          current:
            "temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m,surface_pressure",
          hourly: "temperature_2m,weather_code",
          daily:
            "weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max",
          timezone: "auto",
          forecast_days: "7",
        });

        const response = await fetch(
          `https://api.open-meteo.com/v1/forecast?${params.toString()}`
        );
        if (!response.ok) {
          throw new Error(`Ошибка HTTP: ${response.status}`);
        }
        const data = await response.json();
        if (!cancelled) {
          setWeather(data);
          setError("");
          setLoading(false);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? `Не удалось загрузить погоду (${err.message}). Для работы Open-Meteo может потребоваться включённый VPN.`
              : "Не удалось загрузить погоду. Проверьте соединение или включите VPN."
          );
          setLoading(false);
        }
      }
    }

    loadWeather();
    return () => {
      cancelled = true;
    };
  }, [city, refreshTick]);

  const selectCity = useCallback((nextCity) => {
    setLoading(true);
    setError("");
    setCity(nextCity);
  }, []);

  const handleRefresh = useCallback(() => {
    setLoading(true);
    setError("");
    setRefreshTick((prev) => prev + 1);
  }, []);

  async function handleCitySearch(e) {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    if (!trimmed) return;

    setSearching(true);
    setSearchError("");
    try {
      const params = new URLSearchParams({
        name: trimmed,
        count: "1",
        language: "ru",
        format: "json",
      });
      const response = await fetch(
        `https://geocoding-api.open-meteo.com/v1/search?${params.toString()}`
      );
      if (!response.ok) {
        throw new Error(`Ошибка HTTP: ${response.status}`);
      }
      const data = await response.json();
      const found = data.results?.[0];
      if (!found) {
        setSearchError(`Город «${trimmed}» не найден.`);
        return;
      }
      selectCity({
        name: found.name,
        country: found.country || found.admin1 || "",
        latitude: found.latitude,
        longitude: found.longitude,
      });
      setSearchQuery("");
    } catch {
      setSearchError("Ошибка поиска города. Проверьте подключение или VPN.");
    } finally {
      setSearching(false);
    }
  }

  const upcomingHours = useMemo(() => {
    const hourly = weather?.hourly;
    const current = weather?.current;
    if (!hourly?.time || !current?.time) return [];
    const currentIso = current.time.slice(0, 13);
    const startIdx = hourly.time.findIndex((t) => t.startsWith(currentIso));
    const from = startIdx >= 0 ? startIdx : 0;
    return hourly.time.slice(from, from + 8).map((time, idx) => {
      const realIdx = from + idx;
      return {
        time: time.slice(11, 16),
        temp: Math.round(hourly.temperature_2m[realIdx]),
        info: getWeatherInfo(hourly.weather_code[realIdx]),
      };
    });
  }, [weather]);

  const dailyList = useMemo(() => {
    if (!weather?.daily?.time) return [];
    return weather.daily.time.map((date, idx) => ({
      date,
      dayName: formatDayName(date, idx),
      shortDate: formatShortDate(date),
      max: Math.round(weather.daily.temperature_2m_max[idx]),
      min: Math.round(weather.daily.temperature_2m_min[idx]),
      precip: weather.daily.precipitation_probability_max?.[idx],
      info: getWeatherInfo(weather.daily.weather_code[idx]),
    }));
  }, [weather]);

  const currentInfo = weather?.current
    ? getWeatherInfo(weather.current.weather_code)
    : null;

  return (
    <section className="widget-page">
      <div className="page-header-row">
        <div>
          <h1>Погода</h1>
          <p className="page-subtitle">
            Актуальный прогноз погоды по данным Open-Meteo
          </p>
        </div>
        <button
          type="button"
          className="accent-btn"
          onClick={handleRefresh}
          disabled={loading}
        >
          {loading ? "Загрузка..." : "Обновить"}
        </button>
      </div>

      <article className="post weather-controls-card">
        <form className="weather-search-form" onSubmit={handleCitySearch}>
          <input
            type="text"
            className="pill-input"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Введите город (например, Токио, Лондон)..."
          />
          <button type="submit" className="accent-btn" disabled={searching}>
            {searching ? "Поиск..." : "Найти"}
          </button>
        </form>
        {searchError && <p className="error-text">{searchError}</p>}

        <div className="city-chips">
          {PRESET_CITIES.map((preset) => (
            <button
              key={preset.name}
              type="button"
              className={`city-chip ${
                city.name === preset.name ? "is-active" : ""
              }`}
              onClick={() => {
                setSearchError("");
                selectCity(preset);
              }}
            >
              {preset.name}
            </button>
          ))}
        </div>
      </article>

      {error && (
        <div className="post error-card">
          <h2>Не удалось получить данные</h2>
          <p className="post-text">{error}</p>
          <button
            type="button"
            className="accent-btn"
            onClick={handleRefresh}
          >
            Повторить попытку
          </button>
        </div>
      )}

      {loading && !weather && (
        <div className="post loading-card">
          <p className="post-text">Загружаем прогноз погоды для {city.name}...</p>
        </div>
      )}

      {weather?.current && currentInfo && (
        <>
          <article className="post weather-hero-card">
            <div className="weather-hero-main">
              <div>
                <div className="weather-city-title">
                  {city.name}
                  {city.country ? `, ${city.country}` : ""}
                </div>
                <div className="weather-temp-big">
                  {Math.round(weather.current.temperature_2m)}°C
                </div>
                <div className="weather-condition-text">
                  {currentInfo.label} · ощущается как{" "}
                  {Math.round(weather.current.apparent_temperature)}°C
                </div>
              </div>
              <div className="weather-hero-icon" aria-hidden="true">
                {currentInfo.icon}
              </div>
            </div>

            <div className="weather-metrics-grid">
              <div className="weather-metric">
                <span className="metric-label">💨 Ветер</span>
                <span className="metric-value">
                  {weather.current.wind_speed_10m} км/ч
                </span>
              </div>
              <div className="weather-metric">
                <span className="metric-label">💧 Влажность</span>
                <span className="metric-value">
                  {weather.current.relative_humidity_2m}%
                </span>
              </div>
              <div className="weather-metric">
                <span className="metric-label">🧭 Давление</span>
                <span className="metric-value">
                  {Math.round(weather.current.surface_pressure * 0.75006)} мм рт. ст.
                </span>
              </div>
            </div>
          </article>

          {upcomingHours.length > 0 && (
            <article className="post">
              <h2>Почасовой прогноз</h2>
              <div className="hourly-strip">
                {upcomingHours.map((item) => (
                  <div key={item.time} className="hourly-item">
                    <span className="hourly-time">{item.time}</span>
                    <span className="hourly-icon">{item.info.icon}</span>
                    <span className="hourly-temp">{item.temp}°</span>
                  </div>
                ))}
              </div>
            </article>
          )}

          {dailyList.length > 0 && (
            <article className="post">
              <h2>Прогноз на 7 дней</h2>
              <div className="daily-list">
                {dailyList.map((day) => (
                  <div key={day.date} className="daily-row">
                    <div className="daily-day">
                      <strong>{day.dayName}</strong>
                      <span>{day.shortDate}</span>
                    </div>
                    <div className="daily-condition">
                      <span className="daily-icon">{day.info.icon}</span>
                      <span>{day.info.label}</span>
                    </div>
                    <div className="daily-temps">
                      {typeof day.precip === "number" && (
                        <span className="daily-precip">💧 {day.precip}%</span>
                      )}
                      <span className="temp-max">{day.max}°</span>
                      <span className="temp-min">{day.min}°</span>
                    </div>
                  </div>
                ))}
              </div>
            </article>
          )}
        </>
      )}
    </section>
  );
}

export default Weather;
