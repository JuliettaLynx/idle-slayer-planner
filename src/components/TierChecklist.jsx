import React, { useState } from 'react';

// Маппинг названий из гайда на ID в массиве SKILLS
const TIERS_DATA = [
  {
    id: 1,
    name: 'Tier 1',
    description: 'Очень дешевы, наслаждайтесь ранней игрой',
    skills: [
      { id: 'permanent_slayer', name: 'Постоянный Убийца', cost: 2 },
      { id: 'soul_gatherer_bundle', name: 'Свёрток Собирателя Душ', cost: 4 },
      { id: 'permanent_quests', name: 'Постоянные Квесты', cost: 3 },
      { id: 'soul_reaper', name: 'Жнец Душ', cost: 5 },
      { id: 'true_idle_slayer', name: 'Настоящий Ленивый Убийца', cost: 5 },
      { id: 'boost_kill', name: 'Ускорение Убийств', cost: 10 },
      { id: 'mining_jewels', name: 'Добыча Драгоценностей', cost: 10 },
      { id: 'souls_bonus', name: 'Бонус Душ', cost: 5 },
      { id: 'reinvest', name: 'Реинвестировать', cost: 8 },
      { id: 'sword_edge', name: 'Лезвие Меча', cost: 15 },
      { id: 'ancient_slayer', name: 'Древний Убийца', cost: 25 },
      { id: 'monolith', name: 'Монолит', cost: 15 },
      { id: 'idle_earrings_1', name: 'Ленивые Серьги I', cost: 20 },
      { id: 'random_box_magnet', name: 'Магнит Ящика Пандоры', cost: 15 },
      { id: 'special_random_box_magnet', name: 'Магнит для Особого Ящика Пандоры', cost: 25 },
    ],
  },
  {
    id: 2,
    name: 'Tier 2',
    description: 'Недорогие и действительно помогут',
    skills: [
      { id: 'red_ore', name: 'Красная Руда', cost: 30 },
      { id: 'boost_coin', name: 'Ускорение Монет', cost: 25 },
      { id: 'cheap_cooldown', name: 'Дешёвая Перезарядка', cost: 25 },
      { id: 'slowmo_bonus', name: 'Бонус Замедления', cost: 40 },
      { id: 'augmented_soul_gatherer', name: 'Улучшенный Собиратель Душ', cost: 50 },
      { id: 'blue_ore', name: 'Синяя Руда', cost: 20 },
      { id: 'green_ore', name: 'Зелёная Руда', cost: 35 },
      { id: 'soul_gem', name: 'Самоцвет Души', cost: 25 },
    ],
  },
  {
    id: 3,
    name: 'Tier 3',
    description: 'Время за Миньонами — бесплатный источник ОУ',
    skills: [
      { id: 'legendary_belt', name: 'Легендарный Пояс', cost: 350 },
      { id: 'portals', name: 'Порталы', cost: 12 },
      { id: 'soul_slash', name: 'Рассечение Душ', cost: 450 },
      { id: 'axe_edge', name: 'Лезвие Топора', cost: 600 },
      { id: 'minions', name: 'Миньоны', cost: 1200 },
    ],
  },
  {
    id: 4,
    name: 'Tier 4',
    description: 'Вернитесь к дешёвым улучшениям, которые игнорировали',
    skills: [
      { id: 'money_laundering', name: 'Отмывание Денег', cost: 25 },
      { id: 'idle_earrings_2', name: 'Ленивые Серьги II', cost: 25 },
      { id: 'purple_ore', name: 'Фиолетовая Руда', cost: 40 },
      { id: 'doesnt_matter_to_me', name: 'Мне Без Разницы', cost: 150 },
      { id: 'cheap_darkness', name: 'Дешёвая Тьма', cost: 30 },
      { id: 'dagger_edge', name: 'Лезвие Кинжала', cost: 75 },
      { id: 'stocks_buyer', name: 'Акционер', cost: 50 },
      { id: 'every_day_counts', name: 'Каждый День', cost: 50 },
      { id: 'bullet_time', name: 'Время Пострелять', cost: 250 },
      { id: 'idle_earrings_3', name: 'Ленивые Серьги III', cost: 100 },
      { id: 'portal_traveler', name: 'Путешественник по Порталам', cost: 200 },
      { id: 'idle_earrings_4', name: 'Ленивые Серьги IV', cost: 250 },
      { id: 'idle_earrings_death', name: 'Ленивые Серьги Смерти', cost: 250 },
    ],
  },
  {
    id: 5,
    name: 'Tier 5',
    description: 'Настало время Лука или Миньонов!',
    skills: [
      { id: 'sacred_book_of_projectiles', name: 'Священная Книга Снарядов', cost: 1000 },
      { id: 'bring_hell', name: 'Принести АД', cost: 600 },
      { id: 'stability', name: 'Стабильность', cost: 3000 },
      { id: 'mystic_valley', name: 'Мистическая Долина', cost: 1200 },
      { id: 'enchanted_arrows', name: 'Зачарованные Стрелы', cost: 600 },
      { id: 'triple_shot', name: 'Тройной Выстрел', cost: 4000 },
    ],
  },
  {
    id: 6,
    name: 'Tier 6',
    description: 'Найди другу для Белого Рыцаря!',
    skills: [
      { id: 'dark_wand', name: 'Тёмный Жезл', cost: 2000 },
      { id: 'dark_wizard', name: 'Тёмный Волшебник', cost: 2500 },
      { id: 'map', name: 'Карта', cost: 150 },
      { id: 'ethereal_wand', name: 'Эфирный Жезл', cost: 500 },
      { id: 'dual_randomness', name: 'Двойная Случайность', cost: 300 },
      { id: 'coins_in_the_box', name: 'Монеты В Коробке', cost: 350 },
      { id: 'royalties', name: 'Роялти', cost: 400 },
      { id: 'lunar_idle_earrings', name: 'Ленивые Лунные Серьги', cost: 950 },
      { id: 'solar_idle_earrings', name: 'Ленивые Солнечные Серьги', cost: 1000 },
      { id: 'book_of_efficiency_1', name: 'Книга Эффективности I', cost: 500 },
    ],
  },
  {
    id: 7,
    name: 'Tier 7',
    description: 'Время приобрести Жнец Душ II',
    skills: [
      { id: 'silver_money_amulet', name: 'Серебряный Денежный Амулет', cost: 1600 },
      { id: 'golden_money_amulet', name: 'Золотой Денежный Амулет', cost: 2000 },
      { id: 'soul_reaper_2', name: 'Жнец Душ II', cost: 1000 },
      { id: 'soul_amulet', name: 'Амулет Душ', cost: 3000 },
    ],
  },
  {
    id: 8,
    name: 'Tier 8',
    description: 'Нужно еще больше Миньонов!',
    skills: [
      { id: 'rock_and_stone', name: 'Скала И Камень', cost: 10000 },
      { id: 'embrace_the_fear', name: 'Примите Страх', cost: 6500 },
      { id: 'skeleton', name: 'Скелет', cost: 8000 },
      { id: 'bonus_stage_2', name: 'Бонусный Уровень 2', cost: 5000 },
      { id: 'sword_edge_2', name: 'Лезвие Меча II', cost: 1850 },
      { id: 'shinies', name: 'Сияющий', cost: 500 },
      { id: 'golden_invasion', name: 'Золотое Вторжение', cost: 650 },
      { id: 'book_of_efficiency_2', name: 'Книга Эффективности II', cost: 5000 },
      { id: 'doomed', name: 'Обречённый', cost: 2500 },
      { id: 'saved', name: 'Спасённый', cost: 2500 },
    ],
  },
  {
    id: 9,
    name: 'Tier 9',
    description: 'Скачки в стоимости — покупайте от меньшего к большему',
    skills: [
      { id: 'wall_breaker', name: 'Стенокрушитель', cost: 3500 },
      { id: 'permanent_supply_boxes', name: 'Постоянные Коробки Припасов', cost: 4000 },
      { id: 'ashpd', name: 'ПУСП', cost: 5000 },
      { id: 'chest_hunt_saver', name: 'Хранитель Охоты за Сундуками', cost: 5000 },
      { id: 'blue_sparkle', name: 'Синяя Искра', cost: 6000 },
      { id: 'king_of_the_sea', name: 'Король Моря', cost: 6500 },
      { id: 'terra_idle_earrings', name: 'Ленивые Серьги Земли', cost: 7500 },
      { id: 'knight_services', name: 'Услуги Рыцаря', cost: 7500 },
      { id: 'safety_first', name: 'Безопасность Прежде Всего', cost: 8000 },
      { id: 'gemstone_rush', name: 'Порыв Самоцветов', cost: 10000 },
      { id: 'bag', name: 'Сумка', cost: 10000 },
      { id: 'high_alchemy', name: 'Высшая Алхимия', cost: 12000 },
      { id: 'protect', name: 'Защита', cost: 15000 },
      { id: 'roll_the_dice', name: 'Бросить Кости', cost: 16500 },
      { id: 'tornado_of_souls', name: 'Торнадо Душ', cost: 20000 },
      { id: 'oblivion_idle_earrings', name: 'Ленивые Серьги Забвения', cost: 23000 },
      { id: 'premium_time', name: 'Премиальное Время', cost: 25000 },
      { id: 'super_chest_souls', name: 'Супер Души Сундука', cost: 35000 },
      { id: 'soul_silver', name: 'Серебряная Душа', cost: 35000 },
      { id: 'idle_earrings_unity', name: 'Ленивые Серьги Единства', cost: 45000 },
      { id: 'boost_blood', name: 'Ускорение Крови', cost: 50000 },
      { id: 'book_of_efficiency_3', name: 'Книга Эффективности III', cost: 50000 },
      { id: 'human_after_all', name: 'Всё-Таки Человек', cost: 60000 },
      { id: 'blessing_of_kratos', name: 'Благословение Кратоса', cost: 95000 },
      { id: 'augmented_boost_kill', name: 'Улучшенное Ускорение Убийств', cost: 100000 },
      { id: 'factory', name: 'Фабрика', cost: 140000 },
      { id: 'critical_culling', name: 'Критичный Отбор', cost: 150000 },
      { id: 'mega_horde', name: 'Огромная Орда', cost: 175000 },
      { id: 'divinities', name: 'Божества', cost: 200000 },
      { id: 'book_of_efficiency_4', name: 'Книга Эффективности IV', cost: 500000 },
      { id: 'bonus_rewards_plus', name: 'Бонусные Награды+', cost: 1250000 },
      { id: 'mega_chest_souls', name: 'Мега Души Сундука', cost: 1500000 },
    ],
  },
  {
    id: 10,
    name: 'Tier 10',
    description: 'Настало время Ультра Перерождения!',
    skills: [
      { id: 'ultra_ascension', name: 'Ультра Перерождение', cost: 1000000 },
    ],
  },
];

const getStatus = (skillId, purchased, planned) => {
  if (purchased.has(skillId)) return 'purchased';
  if (planned.has(skillId)) return 'planned';
  return 'not-acquired';
};

export const TierChecklist = ({ purchased, planned }) => {
  const [expandedTiers, setExpandedTiers] = useState(new Set([8]));

  const toggleTier = (tierId) => {
    const next = new Set(expandedTiers);
    if (next.has(tierId)) {
      next.delete(tierId);
    } else {
      next.add(tierId);
    }
    setExpandedTiers(next);
  };

  return (
    <aside className="tier-checklist">
      <h2>📋 Чек-лист по тирам</h2>
      <div className="tiers-list">
        {TIERS_DATA.map((tier) => {
          const purchasedCount = tier.skills.filter((s) => purchased.has(s.id)).length;
          const plannedCount = tier.skills.filter((s) => planned.has(s.id)).length;
          const totalCost = tier.skills.reduce((sum, s) => sum + s.cost, 0);
          const isExpanded = expandedTiers.has(tier.id);

          return (
            <div key={tier.id} className={`tier-section ${isExpanded ? 'expanded' : ''}`}>
              <div className="tier-header" onClick={() => toggleTier(tier.id)}>
                <div className="tier-title">
                  <span className="tier-arrow">{isExpanded ? '▼' : '▶'}</span>
                  <strong>{tier.name}</strong>
                  <span className="tier-progress">
                    {purchasedCount}/{tier.skills.length}
                    {plannedCount > 0 && <span className="planned-count"> +{plannedCount}</span>}
                  </span>
                </div>
                <div className="tier-description">{tier.description}</div>
                <div className="tier-cost">Всего: {totalCost} SP</div>
              </div>

              {isExpanded && (
                <div className="tier-skills">
                  {tier.skills.map((skill) => {
                    const status = getStatus(skill.id, purchased, planned);
                    return (
                      <div key={skill.id} className={`tier-skill-item ${status}`}>
                        <span className="skill-status-icon">
                          {status === 'purchased' ? '✅' : status === 'planned' ? '📋' : '⬜'}
                        </span>
                        <span className="skill-name">{skill.name}</span>
                        <span className="skill-cost">{skill.cost} SP</span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </aside>
  );
};