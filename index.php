<?php
include_once 'db.php';

$progress = $db->querySingle('SELECT COUNT(*) FROM progress');
if ($progress == 0) {
    $db->exec('INSERT INTO progress (id, current_level, current_exp, exp_to_next_level) VALUES (1, 1, 0, 10)');
}

$pages = $db->querySingle('SELECT COUNT(*) FROM pages');
if ($pages == 0) {
    $db->exec('INSERT INTO pages (name, icon_url) VALUES ("Основная страница", "")');
}

include_once 'ajax_post.php';
?>
<!DOCTYPE html>
<html lang="ru">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Древо привычек</title>
    <style>
        <?php
            include_once 'style.css';
        ?>
    </style>
</head>
<body>
    <div class="stars" id="stars"></div>

    <svg id="connections-svg"></svg>
    
    <div class="level-up" id="level-up"></div>
    
    <div class="tooltip" id="tooltip"></div>

    <div class="overlay" id="overlay" onclick="closeModal()"></div>

    <div class="control-panel">
        <button class="btn" id="add-skill-btn">Добавить навык</button>
        <button class="btn" id="reset-position-btn">Сбросить позиции</button>
    </div>

    <div class="exp-bar">
        <div class="exp-progress">
            <div class="exp-fill" id="exp-fill"></div>
        </div>
        <div class="level" id="level">Уровень 1</div>
        <div class="exp-text" id="exp-text">0/10 XP</div>
    </div>

    <div class="scene-container" id="scene-container">
        <div class="starting-star" id="starting-star" data-skill-id="0">
            <div class="star-rays">
                <div class="ray"></div>
                <div class="ray"></div>
                <div class="ray"></div>
                <div class="ray"></div>
                <div class="ray"></div>
                <div class="ray"></div>
                <div class="ray"></div>
                <div class="ray"></div>
            </div>
            <div class="star-core"></div>
        </div>
        
    </div>

    <div class="page-navigation">
        <button class="page-btn" id="prev-page-btn">←</button>
        <div class="current-page" id="current-page">Основная страница</div>
        <button class="page-btn" id="next-page-btn">→</button>
    </div>

    <div class="help-icon" id="help-icon">
    ?
    <div class="help-tooltip" id="help-tooltip">
        <p><strong>Управление:</strong></p>
        <ul>
            <li>Перемещайтесь, удерживая и перетаскивая свободную область экрана</li>
            <li>Приближайте/отдаляйте экран колёсиком мыши</li>
            <li>Навыки можно перемещать перетаскиванием</li>
        </ul>
        <p><strong>Как создать навык:</strong></p>
        <ol>
            <li>Нажмите кнопку "Добавить навык"</li>
            <li>Кликните по звезде в центре или существующему навыку</li>
            <li>Заполните данные о навыке</li>
        </ol>
        <p><strong>Другие возможности:</strong></p>
        <ul>
            <li>Кликните по навыку для открытия меню</li>
            <li>Используйте стрелки внизу для переключения страниц</li>
            <li>Нажмите на название страницы для управления страницами</li>
        </ul>
    </div>
    </div>

    <div class="modal" id="edit-page-modal">
    <div class="modal-header">
        <h3 class="modal-title" id="edit-page-modal-title">Редактировать страницу</h3>
        <button class="close-btn" id="close-edit-page-modal">&times;</button>
    </div>
    <div class="modal-content">
        <div class="form-group">
            <label for="edit-page-name">Название *</label>
            <input type="text" id="edit-page-name" required>
        </div>
        <div class="form-group">
            <label for="edit-page-icon">URL иконки</label>
            <input type="text" id="edit-page-icon" placeholder="https://example.com/icon.png">
        </div>
    </div>
    <div class="modal-actions">
        <button class="action-btn delete-btn" id="delete-page-btn">Удалить страницу</button>
        <button class="action-btn save-btn" id="save-page-btn">Сохранить</button>
    </div>
    </div>

    <div class="modal" id="skill-modal">
        <div class="modal-header">
            <h3 class="modal-title" id="skill-modal-title">Навык</h3>
            <button class="close-btn" id="close-skill-modal">&times;</button>
        </div>
        <div class="modal-content">
            <div class="skill-icon-large" id="skill-icon-large"></div>
            
            <div class="skill-info">
                <div class="skill-info-item">
                    <div class="skill-info-label">Название:</div>
                    <div class="skill-info-value" id="skill-name"></div>
                </div>
                <div class="skill-info-item">
                    <div class="skill-info-label">Описание:</div>
                    <div class="skill-info-value" id="skill-description"></div>
                </div>
                <div class="skill-info-item">
                    <div class="skill-info-label">Опыт за изучение:</div>
                    <div class="skill-info-value" id="skill-exp"></div>
                </div>
                <div class="skill-info-item">
                    <div class="skill-info-label">Статус:</div>
                    <div class="skill-info-value" id="skill-status"></div>
                </div>
                <div class="skill-info-item">
                    <div class="skill-info-label">Повторения:</div>
                    <div class="skill-info-value">
                        <div class="repetitions-control">
                            <button class="repetitions-btn" id="decrease-repetitions">-</button>
                            <span id="repetitions-counter">0/0</span>
                            <button class="repetitions-btn" id="increase-repetitions">+</button>
                        </div>
                        <div class="repetitions-progress" id="repetitions-progress"></div>
                    </div>
                </div>
            </div>
        </div>
        <div class="modal-actions">
            <button class="action-btn learn-btn" id="learn-btn">Изучить</button>
            <button class="action-btn edit-btn" id="edit-skill-btn">Редактировать</button>
            <button class="action-btn delete-btn" id="delete-skill-btn">Удалить</button>
        </div>
    </div>

    <div class="modal" id="edit-skill-modal">
        <div class="modal-header">
            <h3 class="modal-title" id="edit-skill-modal-title">Добавить навык</h3>
            <button class="close-btn" id="close-edit-skill-modal">&times;</button>
        </div>
        <div class="modal-content">
            <div class="form-group">
                <label for="edit-skill-name">Название *</label>
                <input type="text" id="edit-skill-name" required>
            </div>
            <div class="form-group">
                <label for="edit-skill-description">Описание</label>
                <textarea id="edit-skill-description"></textarea>
            </div>
            <div class="form-group">
                <label for="edit-skill-icon">URL иконки</label>
                <input type="text" id="edit-skill-icon" placeholder="https://example.com/icon.png">
            </div>
            <div class="form-group">
                <label for="edit-skill-exp">Опыт за изучение *</label>
                <input type="number" id="edit-skill-exp" min="1" value="5" required>
            </div>
            <div class="form-group">
                <label for="edit-skill-repetitions">Требуется повторений</label>
                <input type="number" id="edit-skill-repetitions" min="0" value="0">
            </div>
            <div class="form-group" id="parent-skill-container" style="display:none;">
                <label>Родительский навык: <span id="parent-skill-name">Не выбран</span></label>
            </div>
        </div>
        <div class="modal-actions">
            <button class="action-btn save-btn" id="save-skill-btn">Сохранить</button>
        </div>
    </div>

    <div class="modal parent-selection-modal" id="parent-selection-modal">
        <div class="modal-header">
            <h3 class="modal-title">Выберите родительский навык</h3>
            <button class="close-btn" id="close-parent-selection-modal">&times;</button>
        </div>
        <div class="modal-content">
            <p>Кликните на навык или начальную звезду, который будет родительским для нового навыка.</p>
            <button class="btn" id="cancel-parent-selection">Отмена</button>
        </div>
    </div>

    <div class="modal pages-modal" id="pages-modal">
        <div class="modal-header">
            <h3 class="modal-title">Управление страницами</h3>
            <button class="close-btn" id="close-pages-modal">&times;</button>
        </div>
        <div class="modal-content">
            <div class="form-group">
                <input type="text" id="search-pages" placeholder="Поиск страниц...">
            </div>
            <div class="pages-grid" id="pages-grid">
            </div>
        </div>
        <div class="modal-actions">
            <button class="action-btn save-btn" id="add-page-btn">Добавить страницу</button>
        </div>
    </div>

    <div class="modal edit-page-modal" id="edit-page-modal">
        <div class="modal-header">
            <h3 class="modal-title" id="edit-page-modal-title">Добавить страницу</h3>
            <button class="close-btn" id="close-edit-page-modal">&times;</button>
        </div>
        <div class="modal-content">
            <div class="form-group">
                <label for="edit-page-name">Название *</label>
                <input type="text" id="edit-page-name" required>
            </div>
            <div class="form-group">
                <label for="edit-page-icon">URL иконки</label>
                <input type="text" id="edit-page-icon" placeholder="https://example.com/icon.png">
            </div>
        </div>
        <div class="modal-actions">
            <button class="action-btn save-btn" id="save-page-btn">Сохранить</button>
        </div>
    </div>

    <script>
        <?php
            require_once 'script.js';
        ?>
    </script>
</body>
</html>