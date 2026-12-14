import { useCallback, useEffect, useMemo, useState } from "react";

const CBR_API_URL = "https://www.cbr-xml-daily.ru/daily_json.js";
const FEATURED_CODES = ["USD", "EUR", "CNY", "GBP"];

const CURRENCY_FLAGS = {
  USD: "🇺🇸",
  EUR: "🇪🇺",
  CNY: "🇨🇳",
  GBP: "🇬🇧",
  JPY: "🇯🇵",
  CHF: "🇨🇭",
  TRY: "🇹🇷",
  KZT: "🇰🇿",
  BYN: "🇧🇾",
  AED: "🇦🇪",
  CAD: "🇨🇦",
  AUD: "🇦🇺",
  PLN: "🇵🇱",
  INR: "🇮🇳",
  KRW: "🇰🇷",
  THB: "🇹🇭",
  UZS: "🇺🇿",
  GEL: "🇬🇪",
  AMD: "🇦🇲",
  AZN: "🇦🇿",
};

function formatDate(isoString) {
  if (!isoString) return "";
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleString("ru-RU", {
    day: "2-digit",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function getUnitRate(item) {
  return item.Value / item.Nominal;
}

function getPreviousUnitRate(item) {
  return item.Previous / item.Nominal;
}

function Currency() {
  const [ratesData, setRatesData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [amount, setAmount] = useState("100");
  const [selectedCode, setSelectedCode] = useState("USD");
  const [direction, setDirection] = useState("toRub"); // "toRub" | "fromRub"

  const [refreshTick, setRefreshTick] = useState(0);

  useEffect(() => {
    let cancelled = false;

    async function loadRates() {
      try {
        const response = await fetch(CBR_API_URL);
        if (!response.ok) {
          throw new Error(`Ошибка HTTP: ${response.status}`);
        }
        const data = await response.json();
        if (!cancelled) {
          setRatesData(data);
          setError("");
          setLoading(false);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? `Не удалось загрузить курсы ЦБ РФ (${err.message}). Проверьте подключение к интернету.`
              : "Не удалось загрузить курсы ЦБ РФ."
          );
          setLoading(false);
        }
      }
    }

    loadRates();
    return () => {
      cancelled = true;
    };
  }, [refreshTick]);

  const handleRefresh = useCallback(() => {
    setLoading(true);
    setError("");
    setRefreshTick((prev) => prev + 1);
  }, []);

  const valutesList = useMemo(() => {
    if (!ratesData?.Valute) return [];
    const items = Object.values(ratesData.Valute);
    return items.sort((a, b) => {
      const aIdx = FEATURED_CODES.indexOf(a.CharCode);
      const bIdx = FEATURED_CODES.indexOf(b.CharCode);
      if (aIdx !== -1 && bIdx !== -1) return aIdx - bIdx;
      if (aIdx !== -1) return -1;
      if (bIdx !== -1) return 1;
      return a.CharCode.localeCompare(b.CharCode);
    });
  }, [ratesData]);

  const featuredRates = useMemo(() => {
    if (!ratesData?.Valute) return [];
    return FEATURED_CODES.map((code) => ratesData.Valute[code]).filter(Boolean);
  }, [ratesData]);

  const filteredRates = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return valutesList;
    return valutesList.filter(
      (item) =>
        item.CharCode.toLowerCase().includes(query) ||
        item.Name.toLowerCase().includes(query)
    );
  }, [valutesList, search]);

  const convertedValue = useMemo(() => {
    const numeric = parseFloat(amount.replace(",", "."));
    if (Number.isNaN(numeric) || !ratesData?.Valute?.[selectedCode]) return null;
    const rate = getUnitRate(ratesData.Valute[selectedCode]);
    if (direction === "toRub") {
      return (numeric * rate).toFixed(2);
    }
    return (numeric / rate).toFixed(2);
  }, [amount, selectedCode, direction, ratesData]);

  return (
    <section className="widget-page">
      <div className="page-header-row">
        <div>
          <h1>Курс валют</h1>
          <p className="page-subtitle">
            Официальные курсы Центрального банка Российской Федерации
          </p>
        </div>
        <button
          type="button"
          className="accent-btn"
          onClick={handleRefresh}
          disabled={loading}
        >
          {loading ? "Обновление..." : "Обновить"}
        </button>
      </div>

      {ratesData?.Date && (
        <div className="info-banner">
          <span>📅 Актуально на: {formatDate(ratesData.Date)}</span>
          <span className="muted-tag">Источник: ЦБ РФ</span>
        </div>
      )}

      {error && (
        <div className="post error-card">
          <h2>Ошибка загрузки</h2>
          <p className="post-text">{error}</p>
          <button type="button" className="accent-btn" onClick={handleRefresh}>
            Повторить попытку
          </button>
        </div>
      )}

      {loading && !ratesData && (
        <div className="post loading-card">
          <p className="post-text">Загружаем актуальные курсы валют ЦБ РФ...</p>
        </div>
      )}

      {ratesData && (
        <>
          <div className="featured-grid">
            {featuredRates.map((item) => {
              const diff = item.Value - item.Previous;
              const isUp = diff > 0;
              const isDown = diff < 0;
              return (
                <article
                  key={item.ID}
                  className={`post featured-rate-card ${
                    selectedCode === item.CharCode ? "is-selected" : ""
                  }`}
                  onClick={() => setSelectedCode(item.CharCode)}
                >
                  <div className="rate-card-top">
                    <span className="rate-code">
                      {CURRENCY_FLAGS[item.CharCode] || "💱"} {item.CharCode}
                    </span>
                    <span
                      className={`rate-diff ${
                        isUp ? "diff-up" : isDown ? "diff-down" : "diff-neutral"
                      }`}
                    >
                      {isUp ? "▲" : isDown ? "▼" : "•"}{" "}
                      {diff >= 0 ? "+" : ""}
                      {diff.toFixed(2)} ₽
                    </span>
                  </div>
                  <div className="rate-value">{item.Value.toFixed(2)} ₽</div>
                  <p className="rate-name">
                    за {item.Nominal} {item.Name}
                  </p>
                </article>
              );
            })}
          </div>

          <article className="post converter-card">
            <h2>Конвертер валют</h2>
            <div className="converter-row">
              <input
                type="number"
                min="0"
                step="any"
                className="pill-input"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="Сумма"
              />
              <select
                className="pill-select"
                value={selectedCode}
                onChange={(e) => setSelectedCode(e.target.value)}
              >
                {valutesList.map((item) => (
                  <option key={item.ID} value={item.CharCode}>
                    {item.CharCode} — {item.Name}
                  </option>
                ))}
              </select>
              <button
                type="button"
                className="swap-btn"
                onClick={() =>
                  setDirection((prev) =>
                    prev === "toRub" ? "fromRub" : "toRub"
                  )
                }
                title="Поменять направление конвертации"
              >
                ⇄
              </button>
            </div>
            <div className="converter-result">
              {convertedValue !== null ? (
                direction === "toRub" ? (
                  <>
                    <span>
                      {amount || 0} {selectedCode} =
                    </span>
                    <strong>{convertedValue} ₽</strong>
                  </>
                ) : (
                  <>
                    <span>{amount || 0} ₽ =</span>
                    <strong>
                      {convertedValue} {selectedCode}
                    </strong>
                  </>
                )
              ) : (
                <span className="post-text">Введите корректную сумму</span>
              )}
            </div>
          </article>

          <article className="post rates-table-card">
            <div className="rates-table-header">
              <h2>Все валюты ({filteredRates.length})</h2>
              <input
                type="text"
                className="pill-input search-input"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Поиск по коду или названию..."
              />
            </div>

            {filteredRates.length === 0 ? (
              <p className="post-text">Валюта по запросу «{search}» не найдена.</p>
            ) : (
              <div className="rates-list">
                {filteredRates.map((item) => {
                  const unitNow = getUnitRate(item);
                  const unitPrev = getPreviousUnitRate(item);
                  const diff = item.Value - item.Previous;
                  const pct = unitPrev ? ((unitNow - unitPrev) / unitPrev) * 100 : 0;
                  const isUp = diff > 0;
                  const isDown = diff < 0;

                  return (
                    <div key={item.ID} className="rate-row">
                      <div className="rate-row-left">
                        <span className="rate-flag">
                          {CURRENCY_FLAGS[item.CharCode] || "💱"}
                        </span>
                        <div>
                          <div className="rate-row-code">
                            {item.CharCode}{" "}
                            <span className="rate-nominal">
                              × {item.Nominal}
                            </span>
                          </div>
                          <div className="rate-row-name">{item.Name}</div>
                        </div>
                      </div>
                      <div className="rate-row-right">
                        <div className="rate-row-value">
                          {item.Value.toFixed(4)} ₽
                        </div>
                        <div
                          className={`rate-row-diff ${
                            isUp
                              ? "diff-up"
                              : isDown
                              ? "diff-down"
                              : "diff-neutral"
                          }`}
                        >
                          {isUp ? "▲" : isDown ? "▼" : "•"}{" "}
                          {diff >= 0 ? "+" : ""}
                          {diff.toFixed(2)} ({pct >= 0 ? "+" : ""}
                          {pct.toFixed(2)}%)
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </article>
        </>
      )}
    </section>
  );
}

export default Currency;
