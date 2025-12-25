import React, { useState } from 'react';

// Принимаем новую функцию onSave
const Modal = ({ result, score, onReset, onSave }) => {
  const [playerName, setPlayerName] = useState('');
  const [isSaved, setIsSaved] = useState(false);

  const isWin = result === 'win';
  const title = isWin ? '🏆 ПОБЕДА!' : '💀 ВЫ МЕРТВЫ';
  const message = isWin ? 'Все враги повержены!' : `Вы дошли до ${score} уровня`;

  const handleSave = () => {
    if (playerName.trim()) {
      onSave(playerName); // Отправляем имя "наверх" в App.jsx
      setIsSaved(true);   // Блокируем кнопку, чтобы не жали 100 раз
    }
  };

  return (
    <div id="modal-overlay">
      <div className="modal-content">
        <h2 style={{ color: isWin ? '#ffcc00' : 'red' }}>{title}</h2>
        <p>{message}</p>
        {/*Если не сохранили*/}
        {!isSaved ? (
            <div style={{ marginBottom: '20px' }}>
                <input 
                    type="text" 
                    placeholder="Ваше имя"
                    value={playerName}
                    onChange={(event) => setPlayerName(event.target.value)}
                    style={{ padding: '10px', fontSize: '16px', borderRadius: '5px' }}
                />
                <button 
                    className="button-style" 
                    onClick={handleSave}
                    style={{ marginLeft: '10px', fontSize: '14px' }}
                >
                    Сохранить 💾
                </button>
            </div>
        ) : (
            <p style={{ color: '#4caf50' }}>Рекорд отправлен!</p>
        )}

        <hr style={{ borderColor: '#555' }} />

        <button className="reset-btn" onClick={onReset}>
           ИГРАТЬ ЗАНОВО
        </button>
      </div>
    </div>
  );
};

export default Modal;