import React, { useState, useEffect, useMemo } from 'react';

const STORAGE_KEY = 'idle_slayer_money_calc_v1';

// Парсинг научной нотации (поддержка запятой как десятичного разделителя)
const parseScientific = (str) => {
  if (!str) return 0;
  const normalized = String(str).replace(',', '.').trim();
  const num = parseFloat(normalized);
  return isNaN(num) ? 0 : num;
};

// Форматирование больших чисел
const formatBigNumber = (num) => {
  if (!isFinite(num)) return '∞';
  if (num === 0) return '0';
  if (num >= 1e6 || (num < 1e-3 && num > 0)) {
    return num.toExponential(2).replace('e+', 'e');
  }
  return new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 2 }).format(num);
};

// Форматирование времени (ETA)
const formatEta = (seconds) => {
  if (!isFinite(seconds) || seconds <= 0) return 'готово!';
  if (seconds > 1e15) return '∞';
  const days = Math.floor(seconds / 86400);
  const hours = Math.floor((seconds % 86400) / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  if (days > 0) return `${days}д ${hours}ч`;
  if (hours > 0) return `${hours}ч ${minutes}м`;
  return `${minutes}м`;
};

const loadState = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { goal: '', speed: '', milestones: [] };
    const data = JSON.parse(raw);
    return {
      goal: typeof data.goal === 'string' ? data.goal : '',
      speed: typeof data.speed === 'string' ? data.speed : '', // ← новое поле
      milestones: Array.isArray(data.milestones) ? data.milestones : [],
    };
  } catch {
    return { goal: '', speed: '', milestones: [] };
  }
};

export const MoneyCalculator = () => {
  const [state, setState] = useState(loadState);
  const [currentInput, setCurrentInput] = useState('');

  // Автосохранение всего состояния (включая speed)
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [state]);

  const goal = parseScientific(state.goal);
  const manualSpeed = parseScientific(state.speed);

  // Текущий прогресс = последняя контрольная точка
  const current = useMemo(() => {
    if (state.milestones.length === 0) return 0;
    return state.milestones[state.milestones.length - 1].progress;
  }, [state.milestones]);

  // Скорость по последнему промежутку
  const computedSpeed = useMemo(() => {
    if (state.milestones.length < 2) return null;
    const last = state.milestones[state.milestones.length - 1];
    const prev = state.milestones[state.milestones.length - 2];
    const progressDelta = last.progress - prev.progress;
    const timeDeltaSec = (last.timestamp - prev.timestamp) / 1000;
    if (progressDelta <= 0 || timeDeltaSec <= 0) return null;
    return progressDelta / timeDeltaSec;
  }, [state.milestones]);

  const remaining = goal - current;
  const percent = goal > 0 ? Math.min(100, (current / goal) * 100) : 0;

  const etaByManual = (manualSpeed > 0 && remaining > 0)
    ? remaining / manualSpeed
    : null;

  const etaByActual = (computedSpeed !== null && computedSpeed > 0 && remaining > 0)
    ? remaining / computedSpeed
    : null;

  const commitCurrentProgress = () => {
    const value = parseScientific(currentInput);
    if (value <= 0) return;
    setState((prev) => ({
      ...prev,
      milestones: [...prev.milestones, { progress: value, timestamp: Date.now() }],
    }));
    setCurrentInput('');
  };

  const addMilestone = () => {
    const value = parseScientific(currentInput);
    if (value <= 0) {
      alert('Введите корректное число');
      return;
    }
    setState((prev) => ({
      ...prev,
      milestones: [...prev.milestones, { progress: value, timestamp: Date.now() }],
    }));
    setCurrentInput('');
  };

  const clearMilestones = () => {
    if (!window.confirm('Очистить все контрольные точки?')) return;
    setState((prev) => ({ ...prev, milestones: [] }));
  };

  const hasAnyEta = etaByManual !== null || etaByActual !== null;

  return (
    <div className="calculator money-calculator">
      <h3 className="calc-title">💰 Калькулятор денег</h3>

      <div className="calc-layout">
        {/* === Левая часть: ввод и результат === */}
        <div className="calc-main">
          <div className="calc-inputs">
            <div className="calc-field">
              <label>Цель (сколько нужно):</label>
              <input
                type="text"
                placeholder="например, 4.50e35"
                value={state.goal}
                onChange={(e) => setState((prev) => ({ ...prev, goal: e.target.value }))}
              />
            </div>

            <div className="calc-field">
              <label>Накоплено (Enter — добавить точку):</label>
              <input
                type="text"
                placeholder="например, 1.25e30"
                value={currentInput}
                onChange={(e) => setCurrentInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && commitCurrentProgress()}
                onBlur={commitCurrentProgress}
              />
            </div>

            <div className="calc-field">
              <label>Скорость (монет/сек) — базовая:</label>
              <input
                type="text"
                placeholder="например, 1.5e20"
                value={state.speed}
                onChange={(e) => setState((prev) => ({ ...prev, speed: e.target.value }))}
              />
            </div>
          </div>

          {/* Прогресс-бар */}
          <div className="calc-progress-section">
            <div className="calc-progress-bar">
              <div className="calc-progress-fill" style={{ width: `${percent}%` }} />
              <span className="calc-progress-text">{percent.toFixed(2)}%</span>
            </div>
            <div className="calc-progress-info">
              <span>Текущий: <strong>{formatBigNumber(current)}</strong></span>
              <span>Цель: <strong>{formatBigNumber(goal)}</strong></span>
            </div>
          </div>

          {/* === Два ETA === */}
          <div className="calc-eta-block">
            {hasAnyEta ? (
              <>
                {etaByManual !== null && (
                  <div className="calc-eta calc-eta-base">
                    <div className="eta-label">⏱ По введённой скорости</div>
                    <div className="eta-value">
                      {formatEta(etaByManual)}
                      <span className="eta-speed-hint">
                        ({formatBigNumber(manualSpeed)}/сек)
                      </span>
                    </div>
                  </div>
                )}

                {etaByActual !== null && (
                  <div className="calc-eta calc-eta-actual">
                    <div className="eta-label">📊 По факту (последний промежуток)</div>
                    <div className="eta-value">
                      {formatEta(etaByActual)}
                      <span className="eta-speed-hint">
                        ({formatBigNumber(computedSpeed)}/сек)
                      </span>
                    </div>
                  </div>
                )}
              </>
            ) : (
              <div className="calc-eta">
                <span className="calc-hint">
                  {state.milestones.length < 2
                    ? 'Введите скорость вручную или добавьте минимум 2 точки для расчёта'
                    : 'Скорость не задана'}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* === Правая часть: контрольные точки === */}
        <div className="calc-milestones">
          <div className="calc-milestones-header">
            <h4>📍 Контрольные точки ({state.milestones.length})</h4>
            {state.milestones.length > 0 && (
              <button className="btn-small btn-danger" onClick={clearMilestones}>
                Очистить
              </button>
            )}
          </div>

          <div className="calc-milestones-list">
            {state.milestones.length === 0 ? (
              <div className="empty-hint-small">Пока нет точек</div>
            ) : (
              [...state.milestones].reverse().map((m, i) => (
                <div key={m.timestamp + '-' + i} className="calc-milestone-item">
                  <span className="milestone-progress">{formatBigNumber(m.progress)}</span>
                  <span className="milestone-time">
                    {new Date(m.timestamp).toLocaleString('ru-RU', {
                      day: '2-digit', month: '2-digit',
                      hour: '2-digit', minute: '2-digit', second: '2-digit',
                    })}
                  </span>
                </div>
              ))
            )}
          </div>

          <div className="calc-milestone-input">
            <input
              type="text"
              placeholder="Прогресс"
              value={currentInput}
              onChange={(e) => setCurrentInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && addMilestone()}
            />
            <button onClick={addMilestone}>+ Точка</button>
          </div>
        </div>
      </div>
    </div>
  );
};