import React, { useState, useEffect, useMemo } from 'react';
import { QUESTS_DATA } from '../data/quests';
import { ActiveQuestCard } from '../components/ActiveQuestCard';

const STORAGE_KEY = 'idle_slayer_quests_v1';

const loadQuestStates = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
};

const formatNumber = (num) => new Intl.NumberFormat('ru-RU').format(num);

const computeInitialExpanded = () => {
  const states = loadQuestStates();
  const cats = new Set();
  QUESTS_DATA.forEach((q) => {
    const state = states[q.id];
    if (state?.isActive || (state?.milestones?.length > 0)) {
      cats.add(q.category);
    }
  });
  return cats;
};

export default function QuestsPage() {
  const [questStates, setQuestStates] = useState(loadQuestStates);
  const [expandedCategories, setExpandedCategories] = useState(computeInitialExpanded);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(questStates));
  }, [questStates]);

  const categories = useMemo(() => {
    const cats = {};
    QUESTS_DATA.forEach((q) => {
      if (!cats[q.category]) cats[q.category] = [];
      cats[q.category].push(q);
    });
    return cats;
  }, []);

  const activeQuests = useMemo(() => {
    return Object.entries(questStates)
      .filter(([_, state]) => state.isActive)
      .map(([id, state]) => {
        const quest = QUESTS_DATA.find((q) => q.id === id);
        const milestones = state.milestones || [];
        const currentProgress = milestones.length > 0 ? milestones[milestones.length - 1].progress : 0;
        const percent = quest ? (currentProgress / quest.goalNumber) * 100 : 0;
        return { id, state, quest, percent };
      })
      .filter((x) => x.quest)
      .sort((a, b) => b.percent - a.percent);
  }, [questStates]);

  const toggleCategory = (cat) => {
    const next = new Set(expandedCategories);
    if (next.has(cat)) next.delete(cat);
    else next.add(cat);
    setExpandedCategories(next);
  };

  const startQuest = (questId) => {
    setQuestStates((prev) => ({
      ...prev,
      [questId]: { isActive: true, isCompleted: false, milestones: [] },
    }));
  };

  const cancelQuest = (questId) => {
    setQuestStates((prev) => {
      const next = { ...prev };
      delete next[questId];
      return next;
    });
  };

  const addMilestone = (questId, progress) => {
    setQuestStates((prev) => {
      const current = prev[questId] || { isActive: true, isCompleted: false, milestones: [] };
      const newMilestones = [...(current.milestones || []), { progress, timestamp: Date.now() }];
      newMilestones.sort((a, b) => a.timestamp - b.timestamp);
      return {
        ...prev,
        [questId]: { ...current, milestones: newMilestones },
      };
    });
  };

  const completeQuest = (questId) => {
    setQuestStates((prev) => ({
      ...prev,
      [questId]: { isActive: false, isCompleted: true, milestones: [] },
    }));
  };

  // Переключение чекбокса в списке
  const toggleCompleted = (questId) => {
    setQuestStates((prev) => {
      const current = prev[questId];
      // Если квест активен — деактивируем и помечаем выполненным
      if (current?.isActive) {
        return {
          ...prev,
          [questId]: { isActive: false, isCompleted: true, milestones: [] },
        };
      }
      // Если уже выполнен — снимаем отметку
      if (current?.isCompleted) {
        const next = { ...prev };
        delete next[questId];
        return next;
      }
      // Иначе — помечаем выполненным
      return {
        ...prev,
        [questId]: { isActive: false, isCompleted: true, milestones: [] },
      };
    });
  };

  // Отметить все квесты категории как выполненные
  const markAllInCategory = (catName) => {
    setQuestStates((prev) => {
      const next = { ...prev };
      const quests = categories[catName] || [];
      quests.forEach((q) => {
        next[q.id] = { isActive: false, isCompleted: true, milestones: [] };
      });
      return next;
    });
  };

  // Снять отметки со всех квестов категории
  const unmarkAllInCategory = (catName) => {
    setQuestStates((prev) => {
      const next = { ...prev };
      const quests = categories[catName] || [];
      quests.forEach((q) => {
        const state = next[q.id];
        if (state?.isCompleted) {
          delete next[q.id];
        }
        // Активные квесты не трогаем
      });
      return next;
    });
  };

  return (
    <div className="quests-page">
      {/* === Секция активных квестов === */}
      <section className="active-quests-section">
        <div className="section-header">
          <h2>🎯 Текущие достижения ({activeQuests.length})</h2>
        </div>
        {activeQuests.length === 0 ? (
          <div className="empty-hint">Нет активных квестов. Выберите из списка ниже 👇</div>
        ) : (
          <div className="active-quests-grid">
            {activeQuests.map(({ id, state, quest }) => (
              <ActiveQuestCard
                key={id}
                quest={quest}
                state={state}
                onAddMilestone={addMilestone}
                onComplete={completeQuest}
                onCancel={cancelQuest}
              />
            ))}
          </div>
        )}
      </section>

      {/* === Список всех квестов по категориям === */}
      <section className="all-quests-section">
        <h2>📜 Все квесты</h2>
        <div className="quest-categories">
          {Object.entries(categories).map(([catName, quests]) => {
            const isExpanded = expandedCategories.has(catName);
            return (
              <div key={catName} className="quest-category">
                <div className="category-header" onClick={() => toggleCategory(catName)}>
                  <span className="category-arrow">{isExpanded ? '▼' : '▶'}</span>
                  <strong>{catName}</strong>
                  <span className="category-count">{quests.length}</span>
                  {isExpanded && (
                    <div className="category-actions" onClick={(e) => e.stopPropagation()}>
                      <button
                        className="btn-cat-action"
                        onClick={() => markAllInCategory(catName)}
                        title="Отметить все квесты категории как выполненные"
                      >
                        ✓ Всё
                      </button>
                      <button
                        className="btn-cat-action btn-cat-action-undo"
                        onClick={() => unmarkAllInCategory(catName)}
                        title="Снять отметки со всех квестов категории"
                      >
                        ✕ Всё
                      </button>
                    </div>
                  )}
                </div>
                {isExpanded && (
                  <div className="category-quests">
                    {quests.map((quest) => {
                      const state = questStates[quest.id];
                      const isActive = state?.isActive;
                      const isCompleted = state?.isCompleted;

                      let statusClass = '';
                      if (isCompleted) statusClass = 'completed';
                      else if (isActive) statusClass = 'active';

                      return (
                        <div key={quest.id} className={`quest-item ${statusClass}`}>
                          <label className="quest-checkbox" title={isCompleted ? 'Снять отметку' : 'Отметить выполненным'}>
                            <input
                              type="checkbox"
                              checked={!!isCompleted}
                              onChange={() => toggleCompleted(quest.id)}
                            />
                            <span className="checkbox-mark"></span>
                          </label>
                          <div className="quest-item-info">
                            <div className="quest-item-name">{quest.name}</div>
                            <div className="quest-item-goal">
                              {quest.goalText}: <strong>{formatNumber(quest.goalNumber)}</strong>
                            </div>
                            <div className="quest-item-reward">
                              🎁 {quest.reward}
                              <span className="reward-cost"> ({quest.rewardCost} монет)</span>
                            </div>
                          </div>
                          <div className="quest-item-actions">
                            {!isActive && !isCompleted && (
                              <button className="btn-start" onClick={() => startQuest(quest.id)}>
                                ▶ Приступить
                              </button>
                            )}
                            {isActive && (
                              <span className="active-label">В работе ↑</span>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}