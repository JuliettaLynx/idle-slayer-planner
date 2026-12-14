import React, { useState, useEffect, useMemo } from 'react';
import { CRAFTS_DATA, MATERIALS_LIST } from '../data/crafts';

const STORAGE_KEY = 'idle_slayer_crafts_v1';

const loadState = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { completed: [], todo: [], materials: {} };
    const data = JSON.parse(raw);
    return {
      completed: Array.isArray(data.completed) ? data.completed : [],
      todo: Array.isArray(data.todo) ? data.todo : [],
      materials: data.materials && typeof data.materials === 'object' ? data.materials : {},
    };
  } catch {
    return { completed: [], todo: [], materials: {} };
  }
};

const formatCost = (costStr) => {
  try {
    const num = parseFloat(costStr);
    if (isNaN(num)) return costStr;
    if (num >= 1e6) return num.toExponential(2).replace('e+', 'e');
    return new Intl.NumberFormat('ru-RU').format(num);
  } catch {
    return costStr;
  }
};

const formatNumber = (num) => new Intl.NumberFormat('ru-RU').format(num);

export default function CraftsPage() {
  const initial = useMemo(loadState, []);
  const [completed, setCompleted] = useState(new Set(initial.completed));
  const [todo, setTodo] = useState(new Set(initial.todo));
  const [myMaterials, setMyMaterials] = useState(initial.materials);
  const [materialFilter, setMaterialFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [showMaterialsPanel, setShowMaterialsPanel] = useState(false);

  // Автосохранение
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
      completed: [...completed],
      todo: [...todo],
      materials: myMaterials,
    }));
  }, [completed, todo, myMaterials]);

  // Проверка: хватает ли конкретного материала
  const isMaterialSufficient = (material, requiredAmount) => {
    const have = Number(myMaterials[material] || 0);
    return have >= requiredAmount;
  };

  // Проверка: хватает ли всех материалов для крафта
  const isCraftFullyAvailable = (craft) => {
    return craft.materials.every((m) => isMaterialSufficient(m.material, m.amount));
  };

  // Отфильтрованный список крафтов
  const filteredCrafts = useMemo(() => {
    return CRAFTS_DATA.filter((craft) => {
      if (materialFilter) {
        const hasMaterial = craft.materials.some((m) => m.material === materialFilter);
        if (!hasMaterial) return false;
      }
      if (statusFilter === 'completed' && !completed.has(craft.id)) return false;
      if (statusFilter === 'todo' && !todo.has(craft.id)) return false;
      if (statusFilter === 'available' && (completed.has(craft.id) || todo.has(craft.id))) return false;
      if (statusFilter === 'active' && completed.has(craft.id)) return false;
      if (statusFilter === 'craftable' && !isCraftFullyAvailable(craft)) return false;
      if (searchQuery) {
        const q = searchQuery.toLowerCase();
        if (!craft.name.toLowerCase().includes(q) && !craft.nameEn.toLowerCase().includes(q)) {
          return false;
        }
      }
      return true;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [materialFilter, statusFilter, searchQuery, completed, todo, myMaterials]);

  // Агрегация материалов из todo
  const todoMaterials = useMemo(() => {
    const totals = {};
    todo.forEach((craftId) => {
      const craft = CRAFTS_DATA.find((c) => c.id === craftId);
      if (!craft) return;
      craft.materials.forEach((m) => {
        totals[m.material] = (totals[m.material] || 0) + m.amount;
      });
    });
    return Object.entries(totals)
      .map(([material, amount]) => ({ material, amount }))
      .sort((a, b) => a.material.localeCompare(b.material, 'ru'));
  }, [todo]);

  // Действия
  const toggleTodo = (craftId) => {
    setTodo((prev) => {
      const next = new Set(prev);
      if (next.has(craftId)) {
        next.delete(craftId);
      } else {
        next.add(craftId);
        setCompleted((prevC) => {
          const nextC = new Set(prevC);
          nextC.delete(craftId);
          return nextC;
        });
      }
      return next;
    });
  };

  const toggleCompleted = (craftId) => {
    setCompleted((prev) => {
      const next = new Set(prev);
      if (next.has(craftId)) {
        next.delete(craftId);
      } else {
        next.add(craftId);
        setTodo((prevT) => {
          const nextT = new Set(prevT);
          nextT.delete(craftId);
          return nextT;
        });
      }
      return next;
    });
  };

  const clearTodo = () => {
    if (todo.size === 0) return;
    if (!window.confirm('Очистить весь todo-лист?')) return;
    setTodo(new Set());
  };

  const updateMaterial = (material, value) => {
    const num = parseInt(value, 10);
    setMyMaterials((prev) => {
      const next = { ...prev };
      if (isNaN(num) || num <= 0) {
        delete next[material];
      } else {
        next[material] = num;
      }
      return next;
    });
  };

  const clearAllMaterials = () => {
    if (!window.confirm('Очистить все значения материалов?')) return;
    setMyMaterials({});
  };

  // Подсчёт: сколько материалов задано
  const filledMaterialsCount = Object.keys(myMaterials).length;

  return (
    <div className="crafts-page">
      {/* === Панель "Мои материалы" === */}
      <div className="my-materials-section">
        <div
          className="my-materials-header"
          onClick={() => setShowMaterialsPanel(!showMaterialsPanel)}
        >
          <span className="materials-arrow">{showMaterialsPanel ? '▼' : '▶'}</span>
          <strong>🎒 Мои материалы</strong>
          <span className="materials-count">
            {filledMaterialsCount} / {MATERIALS_LIST.length} заполнено
          </span>
          {showMaterialsPanel && (
            <button
              className="btn-clear-materials"
              onClick={(e) => {
                e.stopPropagation();
                clearAllMaterials();
              }}
            >
              Очистить всё
            </button>
          )}
        </div>

        {showMaterialsPanel && (
          <div className="my-materials-grid">
            {MATERIALS_LIST.map((material) => (
              <div key={material} className="material-input-wrapper">
                <label className="material-label">{material}</label>
                <input
                  type="number"
                  min="0"
                  placeholder="0"
                  value={myMaterials[material] || ''}
                  onChange={(e) => updateMaterial(material, e.target.value)}
                />
              </div>
            ))}
          </div>
        )}
      </div>

      {/* === Панель фильтров === */}
      <div className="crafts-filters">
        <div className="filter-group">
          <label>Материал:</label>
          <select
            value={materialFilter}
            onChange={(e) => setMaterialFilter(e.target.value)}
          >
            <option value="">Все материалы</option>
            {MATERIALS_LIST.map((m) => (
              <option key={m} value={m}>{m}</option>
            ))}
          </select>
        </div>

        <div className="filter-group">
          <label>Статус:</label>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="all">Все</option>
            <option value="active">Активные (без выполненных)</option>
            <option value="available">Не начатые</option>
            <option value="todo">В плане</option>
            <option value="completed">Завершённые</option>
            <option value="craftable">Доступные для крафта</option>
          </select>
        </div>

        <div className="filter-group filter-search">
          <label>Поиск:</label>
          <input
            type="text"
            placeholder="Название крафта..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        <div className="filter-stats">
          Найдено: <strong>{filteredCrafts.length}</strong> / {CRAFTS_DATA.length}
        </div>
      </div>

      <div className="crafts-layout">
        {/* === Список крафтов === */}
        <div className="crafts-list">
          <h2>🔨 Крафты</h2>
          {filteredCrafts.length === 0 ? (
            <div className="empty-hint">Нет крафтов по заданным фильтрам</div>
          ) : (
            <div className="crafts-grid">
              {filteredCrafts.map((craft) => {
                const isCompleted = completed.has(craft.id);
                const isInTodo = todo.has(craft.id);
                const isCraftable = isCraftFullyAvailable(craft);

                let statusClass = '';
                if (isCompleted) statusClass = 'completed';
                else if (isInTodo) statusClass = 'in-todo';
                else if (isCraftable) statusClass = 'craftable';

                return (
                  <div key={craft.id} className={`craft-card ${statusClass}`}>
                    {isCraftable && !isCompleted && (
                      <div className="craftable-badge" title="Материалов достаточно">✅</div>
                    )}

                    <div className="craft-header">
                      <div className="craft-title">
                        <div className="craft-name">{craft.name}</div>
                        <div className="craft-name-en">{craft.nameEn}</div>
                      </div>
                      <div className="craft-cost">💰 {formatCost(craft.cost)}</div>
                    </div>

                    <div className="craft-materials">
                      {craft.materials.map((m, i) => {
                        const sufficient = isMaterialSufficient(m.material, m.amount);
                        const have = Number(myMaterials[m.material] || 0);
                        const isHighlighted = materialFilter === m.material;
                        let chipClass = 'craft-material-chip';
                        if (isHighlighted) chipClass += ' highlighted';
                        else if (sufficient) chipClass += ' sufficient';
                        else chipClass += ' insufficient';

                        return (
                          <span
                            key={i}
                            className={chipClass}
                            title={`У вас: ${formatNumber(have)} / Нужно: ${formatNumber(m.amount)}`}
                          >
                            {formatNumber(m.amount)} {m.material}
                          </span>
                        );
                      })}
                    </div>

                    <div className="craft-bonus">{craft.bonus}</div>

                    <div className="craft-actions">
                      <button
                        className={`btn-todo ${isInTodo ? 'active' : ''}`}
                        onClick={() => toggleTodo(craft.id)}
                      >
                        {isInTodo ? '✓ В плане' : '+ В план'}
                      </button>
                      <button
                        className={`btn-completed ${isCompleted ? 'active' : ''}`}
                        onClick={() => toggleCompleted(craft.id)}
                      >
                        {isCompleted ? '✅ Скрафчен' : 'Отметить'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* === Todo-лист === */}
        <aside className="crafts-todo">
          <div className="todo-header">
            <h2>📋 План ({todo.size})</h2>
            {todo.size > 0 && (
              <button className="btn-clear-todo" onClick={clearTodo}>
                🗑 Очистить
              </button>
            )}
          </div>

          {todoMaterials.length === 0 ? (
            <div className="empty-hint-small">Добавьте крафты в план</div>
          ) : (
            <>
              <div className="todo-materials">
                {todoMaterials.map((m) => {
                  const have = Number(myMaterials[m.material] || 0);
                  const isEnough = have >= m.amount;
                  return (
                    <div
                      key={m.material}
                      className={`todo-material-row ${isEnough ? 'enough' : 'not-enough'}`}
                    >
                      <span className="todo-material-name">{m.material}</span>
                      <span className="todo-material-amount">
                        <span className="have-amount">{formatNumber(have)}</span>
                        {' / '}
                        {formatNumber(m.amount)}
                      </span>
                    </div>
                  );
                })}
              </div>

              <div className="todo-crafts-list">
                <h4>Крафты в плане:</h4>
                {[...todo].map((id) => {
                  const craft = CRAFTS_DATA.find((c) => c.id === id);
                  if (!craft) return null;
                  return (
                    <div key={id} className="todo-craft-item">
                      <span>{craft.name}</span>
                      <button
                        className="btn-remove-todo"
                        onClick={() => toggleTodo(id)}
                        title="Убрать из плана"
                      >
                        ×
                      </button>
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </aside>
      </div>
    </div>
  );
}