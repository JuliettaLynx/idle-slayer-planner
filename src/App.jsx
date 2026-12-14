import { Routes, Route, Link, useLocation } from 'react-router-dom';
import SkillTreePage from './pages/SkillTreePage';
import QuestsPage from './pages/QuestsPage';
import CalculatorsPage from './pages/CalculatorsPage';
import CraftsPage from './pages/CraftsPage';

export default function App() {
  const location = useLocation();

  return (
    <>
      <header>
        <h1>Idle Slayer <span>— Планировщик</span></h1>
        <nav className="main-nav">
          <Link to="/" className={location.pathname === '/' ? 'active' : ''}>
            Древо навыков
          </Link>
          <Link to="/quests" className={location.pathname === '/quests' ? 'active' : ''}>
            Квесты
          </Link>
          <Link to="/calculators" className={location.pathname === '/calculators' ? 'active' : ''}>
            Калькуляторы
          </Link>
          <Link to="/crafts" className={location.pathname === '/crafts' ? 'active' : ''}>
            Крафты
          </Link>
        </nav>
      </header>

      <Routes>
        <Route path="/" element={<SkillTreePage />} />
        <Route path="/quests" element={<QuestsPage />} />
        <Route path="/calculators" element={<CalculatorsPage />} />
        <Route path="/crafts" element={<CraftsPage />} />
      </Routes>
    </>
  );
}