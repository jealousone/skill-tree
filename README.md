### Геймификация привычек: Древо Навыков  
**Интерактивная система визуализации и управления навыками в виде звёздного неба для геймификации привычек.**

---

### ⚙️ Установка  
1. **Требования**:  
   - PHP 7.4+  
   - SQLite 3  

2. **Запуск**:  
   ```bash
   git clone https://github.com/jealousone/skills-tree.git
   cd skills-tree
   php -S localhost:8000 index.php
   ```

---

### 🧭 Основные функции  
1. **Навыки**:  
   - Добавление/редактирование навыков  
   - Перетаскивание звезд по холсту  
   - Установка родительских связей  
   - Трекер повторений для изучения  

2. **Страницы**:  
   - Создание тематических страниц (например, "Программирование", "Дизайн")  
   - Переключение между страницами  

3. **Прогресс**:  
   - Уровневая система (опыт, прогресс-бар)  
   - Анимация повышения уровня  

4. **Управление**:  
   - Сброс позиций звезд  
   - Удаление навыков и страниц  

---

### 🗄️ Структура базы данных  
```sql
-- Навыки
CREATE TABLE skills (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  description TEXT,
  icon_url TEXT,
  status TEXT DEFAULT "unlocked",
  x INTEGER NOT NULL,
  y INTEGER NOT NULL,
  parent_id INTEGER,
  exp_value INTEGER NOT NULL,
  repetitions_required INTEGER DEFAULT 0,
  repetitions_completed INTEGER DEFAULT 0,
  page_id INTEGER DEFAULT 1
);

-- Прогресс
CREATE TABLE progress (
  id INTEGER PRIMARY KEY DEFAULT 1,
  current_level INTEGER DEFAULT 1,
  current_exp INTEGER DEFAULT 0,
  exp_to_next_level INTEGER DEFAULT 10
);

-- Страницы
CREATE TABLE pages (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  icon_url TEXT
);
```

---

### 🖼️ Скриншоты  
<img width="1919" height="975" alt="image" src="https://github.com/user-attachments/assets/6ac866f6-ae57-43b4-8570-c3dc2ca01f5c" />
<img width="721" height="682" alt="image" src="https://github.com/user-attachments/assets/d01ab999-ec71-4951-9235-0d2d1f6306b5" />
