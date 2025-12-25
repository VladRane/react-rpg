import React, { useState,useEffect } from 'react';
import './index.css';
import Card from './components/Card';
import Modal from './components/Modal';
import { supabase } from './supabaseClient';
import { enemies } from './enemies';

// npm run dev -- --host

const MAX_HEALTH = 100;
const HEAL_AMOUNT = 30; //Хилка
const HERO_MIN_DAMAGE = 15;
const HERO_MAX_DAMAGE = 30;

function App() {
  const [currentEnemyIndex, setCurrentEnemyIndex] = useState(0); // Какой по счету враг
  const currentEnemy = enemies[currentEnemyIndex]; // Текущий противник

  const [heroHealth, setHeroHealth] = useState(MAX_HEALTH);
  const [enemyHealth, setEnemyHealth] = useState(currentEnemy.maxHealth);
  
  const [heroHit, setHeroHit] = useState(false);
  const [enemyHit, setEnemyHit] = useState(false);

  const [potions, setPotions] = useState(3);
  
  const [isEnemyTurn, setIsEnemyTurn] = useState(false);

// ЗВУКОВОЙ ДВИЖОК 
  const playSound = (fileName) => {
    // Создаем аудио-объект
    const audio = new Audio(`/audio/${fileName}`); 
    audio.volume = 0.08;
    audio.play().catch(e => console.log("Браузер заблокировал автоплей, нужно кликнуть", e)); //Разобраться с (e) |Понятна логика|
  };

// Анимация удара
  const triggerHitAnimation = (target) => {
  if (target === 'hero') {
    setHeroHit(true);
    setTimeout(() => setHeroHit(false), 500); // 500ms - длительность анимации 
  } else {
    setEnemyHit(true);
    setTimeout(() => setEnemyHit(false), 500);
  }
};

  // АТАКА (Урон персонажей)
 const onAttack = () => {
    playSound('slash.mp3');
    triggerHitAnimation('enemy');

    // Урон героя
    const heroDamage = Math.floor(Math.random() * (HERO_MAX_DAMAGE - HERO_MIN_DAMAGE + 1) + HERO_MIN_DAMAGE);
    
    const newEnemyHealth = Math.max(0, enemyHealth - heroDamage);
    setEnemyHealth(newEnemyHealth);
    setIsEnemyTurn(true); 

    if (newEnemyHealth > 0) {
      setTimeout(() => {
        // Урон врага (берем из currentEnemy!)
        const min = currentEnemy.minDamage;
        const max = currentEnemy.maxDamage;
        
        const enemyDamage = Math.floor(Math.random() * (max - min + 1) + min);
        
        triggerHitAnimation('hero');
        setHeroHealth((prev) => Math.max(0, prev - enemyDamage));
        setIsEnemyTurn(false); 
      }, 1000);
    } else {
       setIsEnemyTurn(false); 
    }
  };

  //ЛЕЧЕНИЕ
  const onHeal = () => {
  playSound('heal.mp3');
    if (potions > 0) {
      setPotions((prev) => prev - 1);
      setHeroHealth((currentHealth) => {return Math.min(MAX_HEALTH, currentHealth + HEAL_AMOUNT);
      });
    }
  };

  // СБРОС 
  const onReset = () => {
    setHeroHealth(MAX_HEALTH);
    setCurrentEnemyIndex(0); // Сброс на первого врага
    setEnemyHealth(enemies[0].maxHealth); // Здоровье первого врага
    setIsEnemyTurn(false);
    setPotions(3); 
  };

// (Разобраться отдельно)
  useEffect(() => { //Логика смерти врага и смены уровня 
    if (enemyHealth === 0) {
      
       // Проверяем: это был последний враг?
      const isLastEnemy = currentEnemyIndex === enemies.length - 1;

      if (isLastEnemy) {
           // Если враги кончились — ПОБЕДА!
          playSound('win.mp3');
      } else {
           // Если враги еще есть — Следующий уровень!
           playSound('win.mp3'); // Короткий звук победы над мобом
        
           // Ждем 1 секунду (чтобы игрок понял, что убил) и меняем врага
          setTimeout(() => {
              const nextIndex = currentEnemyIndex + 1;
              
               // 1. Переключаем индекс (0 -> 1)
              setCurrentEnemyIndex(nextIndex);
              
               // 2. Восстанавливаем здоровье НОВОГО врага
              setEnemyHealth(enemies[nextIndex].maxHealth);
              
               // 3. Можно дать герою бонусное зелье за убийство? (По желанию)
               // setPotions(prev => prev + 1); 
          }, 1000);
      }
    }
  }, [enemyHealth]); // Следим за здоровьем

// Функция отправки данных в Supabase
  const saveScoreToCloud = async (playerName) => {
    console.log("Отправляем в базу:", playerName, currentEnemyIndex);

    // Пишем в таблицу 'leaderboard'
    const { error } = await supabase
      .from('leaderboard')
      .insert([
        { name: playerName, score: currentEnemyIndex }
      ]);

    if (error) {
        console.error("Ошибка сохранения:", error);
    } else {
        console.log("Успешно сохранено!");
    }
  };

return (
    <div className="game-container">
      <h1 className="game-title">⚔️ React RPG ⚔️</h1>
      
      <div className="battle-arena">
        <Card 
          name="Герой" 
          maxHealth={MAX_HEALTH} 
          health={heroHealth} 
          imgUrl="https://raw.githubusercontent.com/Tarikul-Islam-Anik/Animated-Fluent-Emojis/master/Emojis/Smilies/Unamused%20Face.png"
          potionCount={potions}
          onHealClick={onHeal}
          isHit={heroHit}
        />

        <div className="controls-panel">
            {/* Кнопка Атаки (рисуем её, только если все живы) */}
            {heroHealth > 0 && enemyHealth > 0 && (
                <button 
                  className="button-style" 
                  onClick={onAttack}
                  disabled={isEnemyTurn} 
                >
                    {isEnemyTurn ? 'Враг атакует...' : 'АТАКОВАТЬ!'}
                </button>
            )}

            <button className="reset-btn" onClick={onReset}> Сброс </button>
        </div>

        <Card 
         name={currentEnemy.name}
          maxHealth={currentEnemy.maxHealth}
          health={enemyHealth} 
          imgUrl={currentEnemy.imgUrl} 
          isHit={enemyHit}
        />
      </div>
      
      {/* 1. Если враг умер */}
      {enemyHealth === 0 && currentEnemyIndex === enemies.length - 1 && (
        <Modal 
          result="win" 
          score={enemies.length} // Очки = все враги
          onReset={onReset} 
          onSave={saveScoreToCloud} 
        />
      )}

      {/* 2. Если герой умер */}
      {heroHealth === 0 && (
          <Modal 
              result="lose" 
              score={currentEnemyIndex} // Очки = сколько прошел
              onReset={onReset}
              onSave={saveScoreToCloud} 
          />
      )}

    </div>
  );
}

export default App;