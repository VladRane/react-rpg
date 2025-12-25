import React from 'react';

const Card = ({ name, maxHealth, health, imgUrl, potionCount, onHealClick, isHit }) => {

  const healthPercent = (health / maxHealth) * 100;

  return (
    <div className={`card ${isHit ? 'hit-animation' : ''}`}>
      <h2>{name}</h2>
      
      <div className="image-frame">
        <img src={imgUrl} alt={name} width={80} />
      </div>

      <div className="stats">
        <p>Здоровье: <span>{health}</span> / {maxHealth}</p>
        
        <div className="health-bar-container">
          <div 
            className="health-fill green" 
            style={{ width: `${Math.max(0, healthPercent)}%` }}
          ></div>
        </div>
      </div>

      {/* Логика кнопки: */}
        {potionCount !== undefined && (
         <button 
            className="green" 
            onClick={onHealClick}

            disabled={potionCount === 0 || health === maxHealth}
            
            style={{ 
                opacity: (potionCount === 0 || health === maxHealth) ? 0.5 : 1, 
                marginTop: '10px' 
            }}
         >
            {health === maxHealth ? 'Полное HP' : `Хилки (${potionCount})`}
         </button>
      )}
      
    </div>
  );
};

export default Card;