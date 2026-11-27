import React from 'react';
import { Handle, Position } from 'reactflow';

export const SkillNode = ({ data }) => {
  return (
    <div className={`skill-node ${data.status}`}>
      <Handle type="target" position={Position.Left} style={{ opacity: 0 }} />
      <img
        src={`/icons/${data.skill.img}`}
        alt={data.skill.name}
        onError={(e) => { e.target.style.display = 'none'; }}
      />
      <div className="cost">{data.skill.cost} SP</div>
      <Handle type="source" position={Position.Right} style={{ opacity: 0 }} />
    </div>
  );
};

export const nodeTypes = { skill: SkillNode };