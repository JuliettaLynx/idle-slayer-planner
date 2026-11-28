import React, { useState } from 'react';

const formatDuration = (ms) => {
  if (ms <= 0) return 'готово!';
  const totalMinutes = Math.floor(ms / (1000 * 60));
  const days = Math.floor(totalMinutes / (60 * 24));
  const hours = Math.floor((totalMinutes % (60 * 24)) / 60);
  const minutes = totalMinutes % 60;
  if (days > 0) return `${days}д ${hours}ч`;
  if (hours > 0) return `${hours}ч ${minutes}м`;
  return `${minutes}м`;
};

const formatSpeed = (perHour) => {
  if (perHour >= 1000000) return `${(perHour / 1000000).toFixed(1)}M/ч`;
  if (perHour >= 1000) return `${(perHour / 1000).toFixed(1)}K/ч`;
  return `${perHour.toFixed(0)}/ч`;
};

const formatNumber = (num) => new Intl.NumberFormat('ru-RU').format(num);

export const ActiveQuestCard = ({ quest, state, onAddMilestone, onComplete, onCancel }) => {
  const [inputValue, setInputValue] = useState('');
  const milestones = state.milestones || [];

  const currentProgress = milestones.length > 0 ? milestones[milestones.length - 1].progress : 0;
  const percent = Math.min(100, (currentProgress / quest.goalNumber) * 100);

  let speed = null;
  let eta = null;
  if (milestones.length >= 2) {
    const first = milestones[milestones.length - 2];
    const last = milestones[milestones.length - 1];
    const progressDelta = last.progress - first.progress;
    const timeDeltaMs = last.timestamp - first.timestamp;
    if (progressDelta > 0 && timeDeltaMs > 0) {
      const speedPerMs = progressDelta / timeDeltaMs;
      speed = speedPerMs * 1000 * 60 * 60;
      const remaining = quest.goalNumber - last.progress;
      eta = remaining > 0 ? remaining / speedPerMs : 0;
    }
  }

  const handleAddMilestone = () => {
    const value = Number(inputValue);
    if (isNaN(value) || value < 0) {
      alert('Введите корректное число прогресса');
      return;
    }
    onAddMilestone(quest.id, value);
    setInputValue('');
  };

  return (
    <div className="active-quest-card">
      <div className="quest-card-header">
        <div className="quest-card-info">
          <div className="quest-card-name">{quest.name}</div>
          <div className="quest-card-goal">
            {quest.goalText}: <strong>{formatNumber(currentProgress)}</strong> / {formatNumber(quest.goalNumber)}
          </div>
        </div>
        <div className="quest-card-actions">
          <button className="btn-cancel" onClick={() => onCancel(quest.id)}>
            ❌ Отменить
          </button>
          <button className="btn-complete" onClick={() => onComplete(quest.id)}>
            ✅ Выполнено
          </button>
        </div>
      </div>

      <div className="quest-progress-bar">
        <div className="quest-progress-fill" style={{ width: `${percent}%` }} />
        <span className="quest-progress-text">{percent.toFixed(1)}%</span>
      </div>

      <div className="quest-stats">
        {speed !== null ? (
          <>
            <span className="stat">⚡ {formatSpeed(speed)}</span>
            {eta !== null && (
              <span className="stat">⏱ До конца: <strong>{formatDuration(eta)}</strong></span>
            )}
          </>
        ) : (
          <span className="stat stat-hint">Добавьте минимум 2 точки для расчёта скорости</span>
        )}
      </div>

      {milestones.length > 0 && (
        <div className="quest-milestones">
          <div className="milestones-list">
            {milestones.map((m, i) => (
              <div key={i} className="milestone-item">
                <span>{formatNumber(m.progress)}</span>
                <span className="milestone-time">
                  {new Date(m.timestamp).toLocaleString('ru-RU', {
                    day: '2-digit', month: '2-digit',
                    hour: '2-digit', minute: '2-digit',
                  })}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="quest-input-row">
        <input
          type="number"
          placeholder="Текущий прогресс"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleAddMilestone()}
        />
        <button onClick={handleAddMilestone}>+ Добавить точку</button>
      </div>
    </div>
  );
};