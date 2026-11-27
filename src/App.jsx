import React, { useState, useCallback, useEffect } from 'react';
import ReactFlow, { Background, Controls, applyNodeChanges } from 'reactflow';
import 'reactflow/dist/style.css';
import { SKILLS } from './data/skills';
import { getLayoutedElements } from './utils/elk';
import { nodeTypes } from './components/SkillNode';
import { TierChecklist } from './components/TierChecklist';

const STORAGE_KEY = 'idle_slayer_tree_v2';

// --- Загрузка состояния из localStorage ---
const loadState = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const data = JSON.parse(raw);
    return {
      availableSP: typeof data.availableSP === 'number' ? data.availableSP : 20,
      futureSP: typeof data.futureSP === 'number' ? data.futureSP : 0,
      purchased: new Set(Array.isArray(data.purchased) ? data.purchased : []),
      planned: new Set(Array.isArray(data.planned) ? data.planned : []),
    };
  } catch (e) {
    console.warn('Не удалось загрузить сохранение:', e);
    return null;
  }
};

// --- Сохранение состояния в localStorage ---
const saveState = (availableSP, futureSP, purchased, planned) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
      availableSP,
      futureSP,
      purchased: [...purchased],
      planned: [...planned],
    }));
  } catch (e) {
    console.warn('Не удалось сохранить:', e);
  }
};

// --- Вспомогательные функции ---
const getSkill = (id) => SKILLS.find((s) => s.id === id);

const areRequirementsMet = (id, purchased, planned) => {
  const skill = getSkill(id);
  if (!skill) return false;
  return skill.requires.every((req) => purchased.has(req) || planned.has(req));
};

const getPlannedCost = (planned) =>
  [...planned].reduce((sum, id) => sum + (getSkill(id)?.cost || 0), 0);

// --- Основной компонент ---
export default function App() {
  const initial = loadState();

  const [availableSP, setAvailableSP] = useState(initial?.availableSP ?? 20);
  const [futureSP, setFutureSP] = useState(initial?.futureSP ?? 0);
  const [purchased, setPurchased] = useState(initial?.purchased ?? new Set());
  const [planned, setPlanned] = useState(initial?.planned ?? new Set());
  const [isPurchasedMode, setIsPurchasedMode] = useState(false);

  const [nodes, setNodes] = useState([]);
  const [edges, setEdges] = useState([]);

  const [tooltip, setTooltip] = useState({ visible: false, x: 0, y: 0, skill: null });

  // Расчёт бюджета и остатка
  const totalBudget = availableSP + futureSP;
  const plannedCost = getPlannedCost(planned);
  const remainingSP = totalBudget - plannedCost;
  const isOverBudget = remainingSP < 0;
  const deficit = isOverBudget ? Math.abs(remainingSP) : 0;

  // Автосохранение при любом изменении
  useEffect(() => {
    saveState(availableSP, futureSP, purchased, planned);
  }, [availableSP, futureSP, purchased, planned]);

  // Пересчёт графа
  useEffect(() => {
    const updateLayout = async () => {
      const rawNodes = SKILLS.map((skill) => {
        let status = 'locked';
        if (purchased.has(skill.id)) {
          status = 'purchased';
        } else if (planned.has(skill.id)) {
          status = 'planned';
        } else if (areRequirementsMet(skill.id, purchased, planned)) {
          status = skill.cost <= remainingSP ? 'available' : 'budget-blocked';
        }

        return {
          id: skill.id,
          type: 'skill',
          data: { skill, status },
          draggable: false,
          selectable: false,
          connectable: false,
        };
      });

      const rawEdges = [];
      SKILLS.forEach((skill) => {
        skill.requires.forEach((reqId) => {
          if (!getSkill(reqId)) return;
          rawEdges.push({
            id: `e-${reqId}-${skill.id}`,
            source: reqId,
            target: skill.id,
            type: 'straight',
            pathOptions: { borderRadius: 10 },
            animated: planned.has(skill.id),
            style: {
              stroke: planned.has(skill.id) ? '#4a9eff' : '#3a4260',
              strokeWidth: 2,
            },
          });
        });
      });

      const layouted = await getLayoutedElements(rawNodes, rawEdges);
      setNodes(layouted.nodes);
      setEdges(layouted.edges);
    };

    updateLayout();
  }, [purchased, planned, availableSP, futureSP]);

  const onNodesChange = useCallback(
    (changes) => setNodes((nds) => applyNodeChanges(changes, nds)),
    []
  );

  const onNodeClick = (event, node) => {
    const id = node.id;
    const skill = getSkill(id);
    if (!skill) return;

    if (isPurchasedMode) {
      const nextPurchased = new Set(purchased);
      const nextPlanned = new Set(planned);
      if (nextPurchased.has(id)) {
        nextPurchased.delete(id);
      } else {
        nextPurchased.add(id);
        nextPlanned.delete(id);
      }
      setPurchased(nextPurchased);
      setPlanned(nextPlanned);
    } else {
      if (purchased.has(id)) return;
      const next = new Set(planned);
      if (next.has(id)) {
        next.delete(id);
      } else {
        // Проверяем только требования, НЕ проверяем бюджет
        if (!areRequirementsMet(id, purchased, planned)) {
          return alert('Не выполнены требования!');
        }
        next.add(id);
      }
      setPlanned(next);
    }
  };

  const handleResetAll = () => {
    localStorage.removeItem(STORAGE_KEY);
    setPurchased(new Set());
    setPlanned(new Set());
    setAvailableSP(20);
    setFutureSP(0);
  };

  return (
    <>
      <header>
        <h1>Idle Slayer</h1>
        <div className="controls">
          <div className="sp-group">
            <label>Текущие SP:</label>
            <input
              type="number"
              value={availableSP}
              onChange={(e) => setAvailableSP(Math.max(0, parseInt(e.target.value) || 0))}
            />
          </div>
          <div className="sp-group">
            <label>После перерождения:</label>
            <input
              type="number"
              value={futureSP}
              onChange={(e) => setFutureSP(Math.max(0, parseInt(e.target.value) || 0))}
            />
          </div>

          <div className={`remaining ${isOverBudget ? 'over-budget' : ''}`}>
            {isOverBudget ? (
              <>
                Не хватает: <strong>{deficit}</strong> SP
              </>
            ) : (
              <>
                Осталось: <strong>{remainingSP}</strong> SP
              </>
            )}
          </div>

          <button
            className={isPurchasedMode ? 'active' : ''}
            onClick={() => setIsPurchasedMode(!isPurchasedMode)}
          >
            {isPurchasedMode ? 'Режим: Куплено' : 'Режим: План'}
          </button>
          <button onClick={() => setPlanned(new Set())}>Сбросить план</button>
          <button onClick={handleResetAll}>Сбросить всё</button>
        </div>
      </header>

      <div className="main-layout">
        <div className="flow-container">
          <ReactFlow
            nodes={nodes}
            edges={edges}
            onNodesChange={onNodesChange}
            onNodeClick={onNodeClick}
            nodeTypes={nodeTypes}
            fitView
            minZoom={0.05}
            onNodeMouseEnter={(event, node) => {
              setTooltip({
                visible: true,
                x: event.clientX,
                y: event.clientY,
                skill: node.data.skill,
              });
            }}
            onNodeMouseLeave={() => {
              setTooltip((prev) => ({ ...prev, visible: false }));
            }}
            onMoveStart={() => {
              setTooltip((prev) => ({ ...prev, visible: false }));
            }}
          >
            <Background color="#2f3855" gap={20} />
            <Controls />
          </ReactFlow>

          {tooltip.visible && tooltip.skill && (
            <div className="global-tooltip" style={{ left: tooltip.x, top: tooltip.y }}>
              <strong>{tooltip.skill.name}</strong>
              <div className="cost">{tooltip.skill.cost} SP</div>
              <div className="effect">{tooltip.skill.effect || 'Описание отсутствует.'}</div>
            </div>
          )}
        </div>

        <TierChecklist purchased={purchased} planned={planned} />
      </div>
    </>
  );
}