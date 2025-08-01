let skills = [];
let pages = [];
let currentPage = 1;
let selectedSkill = null;
let selectedParentSkill = null;
let dragStartX, dragStartY;
let offsetX = 0,
    offsetY = 0;
let currentX, currentY;
let isMovingScene = false;
let isDraggingSkill = false;
let currentLevel = 1;
let currentExp = 0;
let expToNextLevel = 10;
let zoomLevel = 1;
let positionUpdateTimeout = null;
let isParentSelectionMode = false;
let isEditingMode = false;
let dragThreshold = 5; // pixels threshold for drag detection
let pressTimer = null;
let isLongPress = false;
let selectedPage = null;
let isPagesModalOpen = false;
let isAddingSkillMode = false;

// DOM elements
const sceneContainer = document.getElementById('scene-container');
const container = document.body;
const addSkillBtn = document.getElementById('add-skill-btn');
const saveSkillBtn = document.getElementById('save-skill-btn');
const savePageBtn = document.getElementById('save-page-btn');
const closeSkillModal = document.getElementById('close-skill-modal');
const closeEditSkillModal = document.getElementById('close-edit-skill-modal');
const closeParentSelectionModal = document.getElementById('close-parent-selection-modal');
const closePagesModal = document.getElementById('close-pages-modal');
const closeEditPageModal = document.getElementById('close-edit-page-modal');
const skillModal = document.getElementById('skill-modal');
const editSkillModal = document.getElementById('edit-skill-modal');
const parentSelectionModal = document.getElementById('parent-selection-modal');
const pagesModal = document.getElementById('pages-modal');
const editPageModal = document.getElementById('edit-page-modal');
const overlay = document.getElementById('overlay');
const learnBtn = document.getElementById('learn-btn');
const deleteSkillBtn = document.getElementById('delete-skill-btn');
const editSkillBtn = document.getElementById('edit-skill-btn');
const expFill = document.getElementById('exp-fill');
const levelText = document.getElementById('level');
const expText = document.getElementById('exp-text');
const resetPositionBtn = document.getElementById('reset-position-btn');
const parentSkillContainer = document.getElementById('parent-skill-container');
const parentSkillName = document.getElementById('parent-skill-name');
const levelUpEffect = document.getElementById('level-up');
const tooltip = document.getElementById('tooltip');
const connectionsSvg = document.getElementById('connections-svg');
const cancelParentSelection = document.getElementById('cancel-parent-selection');
const startingStar = document.getElementById('starting-star');
const prevPageBtn = document.getElementById('prev-page-btn');
const nextPageBtn = document.getElementById('next-page-btn');
const currentPageElement = document.getElementById('current-page');
const pagesGrid = document.getElementById('pages-grid');
const searchPages = document.getElementById('search-pages');
const addPageBtn = document.getElementById('add-page-btn');
const increaseRepetitionsBtn = document.getElementById('increase-repetitions');
const decreaseRepetitionsBtn = document.getElementById('decrease-repetitions');
const repetitionsCounter = document.getElementById('repetitions-counter');
const repetitionsProgress = document.getElementById('repetitions-progress');

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
    createStars();

    // Set initial transform for scene container
    sceneContainer.style.transform = `translate(${-2500 + window.innerWidth/2}px, ${-2500 + window.innerHeight/2}px) scale(${zoomLevel})`;
    offsetX = -2500 + window.innerWidth / 2;
    offsetY = -2500 + window.innerHeight / 2;

    // Load initial data
    loadPages();
    loadCurrentPage();

    // Setup event listeners
    setupEventListeners();

    // Draw initial connections
    drawConnections();

    document.getElementById('save-page-btn').addEventListener('click', savePage);
    document.getElementById('delete-page-btn').addEventListener('click', deletePage);
    document.getElementById('close-edit-page-modal').addEventListener('click', closeModal);

    // Получим ссылку на новое модальное окно
    document.getElementById('edit-page-modal').addEventListener('click', function(e) {
        if (e.target === this) {
            closeModal();
        }
    });


    // Add tooltip for starting star
    startingStar.addEventListener('mouseenter', function() {
        showTooltip('Начальная точка', 'Нажмите для выбора как родительского навыка', startingStar);
    });
    startingStar.addEventListener('mouseleave', hideTooltip);

    // Constantly update connections
    setInterval(drawConnections, 100);
});

// Create stars background
function createStars() {
    const starsContainer = document.getElementById('stars');
    for (let i = 0; i < 100; i++) {
        const star = document.createElement('div');
        star.className = 'star';
        star.style.left = Math.random() * 100 + '%';
        star.style.top = Math.random() * 100 + '%';
        star.style.width = star.style.height = (Math.random() * 3 + 1) + 'px';
        star.style.animationDelay = Math.random() * 3 + 's';
        starsContainer.appendChild(star);
    }
}

// Setup event listeners
function setupEventListeners() {
    window.addEventListener('resize', function() {
        drawConnections();
    });

    // Zoom with mouse wheel
    container.addEventListener('wheel', function(e) {
        e.preventDefault();

        // Сохраняем текущие значения перед изменением
        const prevZoom = zoomLevel;
        const prevOffsetX = offsetX;
        const prevOffsetY = offsetY;

        // Рассчитываем позицию мыши относительно всего документа
        const mouseX = e.clientX;
        const mouseY = e.clientY;

        // Рассчитываем позицию мыши в координатах сцены
        const sceneMouseX = (mouseX - prevOffsetX) / prevZoom;
        const sceneMouseY = (mouseY - prevOffsetY) / prevZoom;

        // Изменяем уровень зума
        const delta = e.deltaY > 0 ? -0.1 : 0.1;
        const newZoom = Math.min(Math.max(0.5, prevZoom + delta), 2);

        // Рассчитываем новые смещения
        offsetX = mouseX - sceneMouseX * newZoom;
        offsetY = mouseY - sceneMouseY * newZoom;

        // Применяем трансформацию
        zoomLevel = newZoom;
        sceneContainer.style.transform = `translate(${offsetX}px, ${offsetY}px) scale(${zoomLevel})`;

        // Обновляем соединения
        drawConnections();
    });

    // Container events for panning
    container.addEventListener('mousedown', handlePanStart);
    document.addEventListener('mousemove', handlePanMove);
    document.addEventListener('mouseup', handlePanEnd);

    // Button events
    addSkillBtn.addEventListener('click', openAddSkillModal);
    saveSkillBtn.addEventListener('click', saveSkill);
    savePageBtn.addEventListener('click', savePage);
    closeSkillModal.addEventListener('click', closeModal);
    closeEditSkillModal.addEventListener('click', closeModal);
    closeParentSelectionModal.addEventListener('click', closeParentSelection);
    closePagesModal.addEventListener('click', closeModal);
    closeEditPageModal.addEventListener('click', closeModal);
    cancelParentSelection.addEventListener('click', closeParentSelection);
    learnBtn.addEventListener('click', learnSkill);
    deleteSkillBtn.addEventListener('click', deleteSkill);
    editSkillBtn.addEventListener('click', openEditSkillModal);
    overlay.addEventListener('click', closeModal);
    resetPositionBtn.addEventListener('click', resetPositions);
    prevPageBtn.addEventListener('click', prevPage);
    nextPageBtn.addEventListener('click', nextPage);
    currentPageElement.addEventListener('click', openPagesModal);
    addPageBtn.addEventListener('click', openAddPageModal);
    increaseRepetitionsBtn.addEventListener('click', increaseRepetitions);
    decreaseRepetitionsBtn.addEventListener('click', decreaseRepetitions);
    searchPages.addEventListener('input', filterPages);

    // Keyboard navigation for pages
    document.addEventListener('keydown', function(e) {
        if (e.key === 'ArrowLeft') {
            prevPage();
        } else if (e.key === 'ArrowRight') {
            nextPage();
        }
    });

}

// Handle panning start
function handlePanStart(e) {
    // Only start panning if not clicking on a skill node or starting star
    if (!e.target.closest('.skill-node') &&
        !e.target.closest('.starting-star')) {
        isMovingScene = true;
        dragStartX = e.clientX - offsetX;
        dragStartY = e.clientY - offsetY;
    }
}

// Handle panning movement
function handlePanMove(e) {
    if (isMovingScene) {
        e.preventDefault();
        offsetX = e.clientX - dragStartX;
        offsetY = e.clientY - dragStartY;
        sceneContainer.style.transform = `translate(${offsetX}px, ${offsetY}px) scale(${zoomLevel})`;
        drawConnections();
    }
}

// Handle panning end
function handlePanEnd() {
    isMovingScene = false;
}

function openEditPageModal(pageId) {
    fetch('index.php', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded'
            },
            body: `action=get_page&id=${pageId}`
        })
        .then(response => response.json())
        .then(page => {
            selectedPage = page;
            document.getElementById('edit-page-name').value = page.name;
            document.getElementById('edit-page-icon').value = page.icon_url || '';
            document.getElementById('edit-page-modal-title').textContent = 'Редактировать страницу';

            // Показываем кнопку удаления
            document.getElementById('delete-page-btn').style.display = 'block';

            editPageModal.style.display = 'block';
            overlay.style.display = 'block';
        });
}

// Load pages from database
function loadPages() {
    fetch('index.php', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded'
            },
            body: 'action=get_pages'
        })
        .then(response => response.json())
        .then(data => {
            pages = data;
            renderPages();
        });
}

// Render pages in pages modal
function renderPages() {
    pagesGrid.innerHTML = '';

    // Add existing pages
    pages.forEach(page => {
        const pageItem = document.createElement('div');
        pageItem.className = 'page-item';
        if (page.id == currentPage) {
            pageItem.classList.add('active');
        }
        pageItem.dataset.pageId = page.id;

        const pageIcon = document.createElement('div');
        pageIcon.className = 'page-icon';
        if (page.icon_url) {
            pageIcon.style.backgroundImage = `url('${page.icon_url}')`;
        } else {
            pageIcon.textContent = page.name.charAt(0);
            pageIcon.style.background = 'linear-gradient(135deg, #00d4ff, #0099cc)';
        }

        const pageName = document.createElement('div');
        pageName.className = 'page-name';
        pageName.textContent = page.name;

        // Add edit button
        const editButton = document.createElement('button');
        editButton.className = 'edit-page-btn';
        editButton.textContent = '✏️';
        editButton.addEventListener('click', (e) => {
            e.stopPropagation();
            document.getElementById('pages-modal').style.display = 'none';
            openEditPageModal(page.id);
        });

        pageItem.appendChild(pageIcon);
        pageItem.appendChild(pageName);
        pageItem.appendChild(editButton);

        pageItem.addEventListener('click', function(e) {
            if (!e.target.classList.contains('edit-page-btn')) {
                switchPage(page.id);
                closeModal();
            }
        });

        pagesGrid.appendChild(pageItem);
    });

    // Add "Add Page" button
    const addPageItem = document.createElement('div');
    addPageItem.className = 'page-item add-page-btn';
    addPageItem.innerHTML = '+';
    addPageItem.addEventListener('click', addNewPage);
    pagesGrid.appendChild(addPageItem);
}

// Filter pages based on search input
function filterPages() {
    const searchTerm = searchPages.value.toLowerCase();
    const pageItems = document.querySelectorAll('.page-item');

    pageItems.forEach(item => {
        if (item.classList.contains('add-page-btn')) return;

        const pageName = item.querySelector('.page-name').textContent.toLowerCase();
        if (pageName.includes(searchTerm)) {
            item.style.display = 'block';
        } else {
            item.style.display = 'none';
        }
    });
}

// Load current page data
function loadCurrentPage() {
    // Load skills for current page
    loadSkills();
    loadProgress();

    // Update current page name
    const currentPageData = pages.find(page => page.id == currentPage);
    if (currentPageData) {
        currentPageElement.textContent = currentPageData.name;
    }
}

// Load skills from database
function loadSkills() {
    fetch('index.php', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded'
            },
            body: `action=get_skills&page_id=${currentPage}`
        })
        .then(response => response.json())
        .then(data => {
            skills = data;
            renderSkills();
        });
}

// Load progress from database
function loadProgress() {
    fetch('index.php', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded'
            },
            body: 'action=get_progress'
        })
        .then(response => response.json())
        .then(data => {
            currentLevel = data.current_level;
            currentExp = data.current_exp;
            expToNextLevel = data.exp_to_next_level;
            updateExperienceBar();
        });
}

// Render skills on the page
function renderSkills() {
    // Remove existing skill nodes
    document.querySelectorAll('.skill-node').forEach(node => node.remove());

    // Create skill nodes
    skills.forEach(skill => {
        createSkillNode(skill);
    });

    // Update connections
    drawConnections();
}

// Create a skill node element
function createSkillNode(skill) {
    const skillNode = document.createElement('div');
    skillNode.className = `skill-node ${skill.status}`;
    skillNode.dataset.skillId = skill.id;
    skillNode.style.left = `${skill.x}px`;
    skillNode.style.top = `${skill.y}px`;

    // Create icon element
    const iconDiv = document.createElement('div');
    iconDiv.className = 'skill-icon';
    if (skill.icon_url) {
        iconDiv.style.backgroundImage = `url('${skill.icon_url}')`;
    } else {
        iconDiv.textContent = skill.name.charAt(0);
        iconDiv.style.background = 'linear-gradient(135deg, #00d4ff, #0099cc)';
    }

    // Create name element
    const nameDiv = document.createElement('div');
    nameDiv.className = 'skill-name';
    nameDiv.textContent = skill.name;

    skillNode.appendChild(iconDiv);
    skillNode.appendChild(nameDiv);

    // Add event listeners
    skillNode.addEventListener('mousedown', startDragSkill);

    // Add tooltip on hover
    skillNode.addEventListener('mouseenter', function(e) {
        showTooltip(skill.name, skill.description, skillNode);
    });
    skillNode.addEventListener('mouseleave', hideTooltip);

    sceneContainer.appendChild(skillNode);
}

// Show tooltip
function showTooltip(title, content, element) {
    const rect = element.getBoundingClientRect();
    tooltip.innerHTML = `<strong>${title}</strong><br>${content}`;
    tooltip.style.left = `${rect.left + rect.width/2}px`;
    tooltip.style.top = `${rect.top - 10}px`;
    tooltip.style.transform = 'translate(-50%, -100%)';
    tooltip.style.opacity = 1;
}

// Hide tooltip
function hideTooltip() {
    tooltip.style.opacity = 0;
}

// Start dragging a skill
function startDragSkill(e) {
    e.preventDefault();
    e.stopPropagation();

    // Если в режиме выбора родителя - обрабатываем клик как выбор
    if (isParentSelectionMode) {
        const skillNode = e.currentTarget;
        const skillId = parseInt(skillNode.dataset.skillId);
        const skill = skills.find(s => s.id === skillId);
        selectParentSkill(skill);
        return;
    }

    const skillNode = e.currentTarget;
    const skillId = parseInt(skillNode.dataset.skillId);
    selectedSkill = skills.find(s => s.id === skillId);

    const rect = skillNode.getBoundingClientRect();
    const startX = e.clientX;
    const startY = e.clientY;
    const startSkillX = selectedSkill.x;
    const startSkillY = selectedSkill.y;

    let isDrag = false;
    isLongPress = false;

    // Устанавливаем таймер длинного нажатия
    pressTimer = setTimeout(() => {
        isLongPress = true;
    }, 150);

    function handleMove(e) {
        const dx = (e.clientX - startX) / zoomLevel;
        const dy = (e.clientY - startY) / zoomLevel;

        // Отменяем таймер при движении
        clearTimeout(pressTimer);
        pressTimer = null;

        // Проверяем превышение порога перетаскивания
        if (!isDrag && (Math.abs(dx) > dragThreshold || Math.abs(dy) > dragThreshold)) {
            isDrag = true;
        }

        if (isDrag) {
            // Рассчитываем новую позицию
            const x = startSkillX + dx;
            const y = startSkillY + dy;

            // Обновляем позицию
            skillNode.style.left = `${x}px`;
            skillNode.style.top = `${y}px`;

            // Обновляем данные скилла
            selectedSkill.x = x;
            selectedSkill.y = y;

            // Обновляем соединения
            drawConnections();

            // Сохраняем позицию в БД
            updateSkillPosition(selectedSkill);
        }
    }

    function handleEnd(e) {
        // Очищаем таймер
        if (pressTimer) {
            clearTimeout(pressTimer);
            pressTimer = null;
        }

        document.removeEventListener('mousemove', handleMove);
        document.removeEventListener('mouseup', handleEnd);

        // Если не было движения и не было длинного нажатия - открываем модальное окно
        if (!isDrag && !isLongPress) {
            openSkillModal(selectedSkill);
        }

        // Сбрасываем флаг длинного нажатия
        isLongPress = false;
    }

    document.addEventListener('mousemove', handleMove);
    document.addEventListener('mouseup', handleEnd);
}

// Update skill position in database
function updateSkillPosition(skill) {
    fetch('index.php', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/x-www-form-urlencoded'
        },
        body: `action=update_skill_position&id=${skill.id}&x=${skill.x}&y=${skill.y}`
    });
}

// Draw connections between skills
function drawConnections() {
    // Clear existing connections
    connectionsSvg.innerHTML = '';

    // Draw connections
    skills.forEach(skill => {
        if (skill.parent_id !== undefined && skill.parent_id !== null) {
            let parentSkill;

            if (skill.parent_id === 0) {
                // Starting star
                parentSkill = {
                    id: 0,
                    x: 2461,
                    y: 2461
                };
            } else {
                parentSkill = skills.find(s => s.id === skill.parent_id);
            }

            if (!parentSkill) return;

            // Get positions with proper scene transformation
            const sceneRect = sceneContainer.getBoundingClientRect();
            const transform = getComputedStyle(sceneContainer).transform;

            // Calculate center positions
            const parentCenterX = parentSkill.x + (parentSkill.id === 0 ? 40 : 50);
            const parentCenterY = parentSkill.y + (parentSkill.id === 0 ? 40 : 50);
            const childCenterX = skill.x + 50;
            const childCenterY = skill.y + 50;

            // Apply scene transformation
            const parentX = parentCenterX * zoomLevel + offsetX;
            const parentY = parentCenterY * zoomLevel + offsetY;
            const childX = childCenterX * zoomLevel + offsetX;
            const childY = childCenterY * zoomLevel + offsetY;

            // Create line element
            const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
            line.setAttribute('x1', parentX);
            line.setAttribute('y1', parentY);
            line.setAttribute('x2', childX);
            line.setAttribute('y2', childY);
            line.setAttribute('stroke', skill.status === 'learned' ? '#00d4ff' : 'rgba(255, 255, 255, 0.3)');
            line.setAttribute('stroke-width', '2');
            connectionsSvg.appendChild(line);
        }
    });
}

// Open skill modal
function openSkillModal(skill) {
    selectedSkill = skill;
    document.getElementById('skill-modal-title').textContent = skill.name;
    document.getElementById('skill-name').textContent = skill.name;
    document.getElementById('skill-description').textContent = skill.description;
    document.getElementById('skill-exp').textContent = `${skill.exp_value} XP`;
    document.getElementById('skill-status').textContent = skill.status === 'learned' ? 'Изучено' : 'Недоступно';

    // Set icon
    const iconLarge = document.getElementById('skill-icon-large');
    if (skill.icon_url) {
        iconLarge.style.backgroundImage = `url('${skill.icon_url}')`;
        iconLarge.textContent = '';
    } else {
        iconLarge.style.backgroundImage = 'none';
        iconLarge.style.background = 'linear-gradient(135deg, #00d4ff, #0099cc)';
        iconLarge.textContent = skill.name.charAt(0);
    }

    // Show/hide learn button based on status
    if (skill.status === 'learned') {
        learnBtn.style.display = 'none';
    } else {
        learnBtn.style.display = 'block';
    }

    // Update repetitions UI
    repetitionsCounter.textContent = `${skill.repetitions_completed}/${skill.repetitions_required}`;
    updateRepetitionsProgress(skill);

    // Show modal
    skillModal.style.display = 'block';
    overlay.style.display = 'block';
}

// Update repetitions progress bar
function updateRepetitionsProgress(skill) {
    repetitionsProgress.innerHTML = '';

    if (skill.repetitions_required > 0) {
        if (skill.repetitions_required <= 21) {
            // Create segments
            for (let i = 0; i < skill.repetitions_required; i++) {
                const segment = document.createElement('div');
                segment.className = 'repetition-segment';
                if (i < skill.repetitions_completed) {
                    segment.classList.add('completed');
                }
                repetitionsProgress.appendChild(segment);
            }
        } else {
            // Solid progress bar
            const progressBar = document.createElement('div');
            progressBar.style.width = '100%';
            progressBar.style.height = '100%';
            progressBar.style.background = 'rgba(255, 255, 255, 0.2)';
            progressBar.style.borderRadius = '5px';
            progressBar.style.overflow = 'hidden';

            const progressFill = document.createElement('div');
            progressFill.className = 'repetitions-progress-solid';
            progressFill.style.width = `${(skill.repetitions_completed / skill.repetitions_required) * 100}%`;
            progressBar.appendChild(progressFill);

            repetitionsProgress.appendChild(progressBar);
        }
    }
}

// Open add skill modal
function openAddSkillModal() {
    // Reset parent selection
    selectedParentSkill = null;
    parentSkillContainer.style.display = 'none';

    // Clear form
    document.getElementById('edit-skill-modal-title').textContent = 'Добавить навык';
    document.getElementById('edit-skill-name').value = '';
    document.getElementById('edit-skill-description').value = '';
    document.getElementById('edit-skill-icon').value = '';
    document.getElementById('edit-skill-exp').value = '5';
    document.getElementById('edit-skill-repetitions').value = '0';

    // Start parent selection
    startParentSelection();
}

// Open edit skill modal
function openEditSkillModal() {
    if (!selectedSkill) return;

    // Убрали closeModal() здесь!
    document.getElementById('edit-skill-modal-title').textContent = 'Редактировать навык';
    document.getElementById('edit-skill-name').value = selectedSkill.name;
    document.getElementById('edit-skill-description').value = selectedSkill.description;
    document.getElementById('edit-skill-icon').value = selectedSkill.icon_url || '';
    document.getElementById('edit-skill-exp').value = selectedSkill.exp_value;
    document.getElementById('edit-skill-repetitions').value = selectedSkill.repetitions_required;

    parentSkillContainer.style.display = 'none';

    editSkillModal.style.display = 'block';
    overlay.style.display = 'block';
    isEditingMode = true;
}

// Start parent selection mode
function startParentSelection() {
    isParentSelectionMode = true;
    parentSelectionModal.style.display = 'block';
    isEditingMode = false;

    // Add event listener to starting star for parent selection
    startingStar.addEventListener('click', selectStartingStarAsParent);
}

// Close parent selection mode
function closeParentSelection() {
    isParentSelectionMode = false;
    parentSelectionModal.style.display = 'none';
    startingStar.removeEventListener('click', selectStartingStarAsParent);
}

// Select starting star as parent
function selectStartingStarAsParent() {
    selectedParentSkill = {
        id: 0,
        name: 'Начальная звезда',
        x: 2500,
        y: 2500
    };
    parentSkillContainer.style.display = 'block';
    parentSkillName.textContent = 'Начальная звезда';

    closeParentSelection();

    // Open add skill modal
    editSkillModal.style.display = 'block';
    overlay.style.display = 'block';
    isEditingMode = false;
}

// Select parent skill
function selectParentSkill(skill) {
    selectedParentSkill = skill;
    parentSkillContainer.style.display = 'block';
    parentSkillName.textContent = skill.name;

    closeParentSelection();

    // Open add skill modal
    editSkillModal.style.display = 'block';
    overlay.style.display = 'block';
    isEditingMode = false;
}

// Save skill
function saveSkill() {
    const name = document.getElementById('edit-skill-name').value.trim();
    const description = document.getElementById('edit-skill-description').value.trim();
    const iconUrl = document.getElementById('edit-skill-icon').value.trim();
    const expValue = parseInt(document.getElementById('edit-skill-exp').value);
    const repetitionsRequired = parseInt(document.getElementById('edit-skill-repetitions').value);

    if (!name || isNaN(expValue) || expValue < 1) {
        alert('Пожалуйста, заполните все обязательные поля корректно');
        return;
    }

    let x, y, parentId;

    if (isEditingMode) {
        // Editing existing skill
        x = selectedSkill.x;
        y = selectedSkill.y;
        parentId = selectedSkill.parent_id;
    } else {
        // Adding new skill - calculate position near parent
        if (selectedParentSkill) {
            x = selectedParentSkill.x + 150;
            y = selectedParentSkill.y + 150;
            parentId = selectedParentSkill.id;
        } else {
            // Default position if no parent selected
            x = 2500;
            y = 2500;
            parentId = 0;
        }
    }

    // Create/update skill object
    const skill = {
        id: isEditingMode ? selectedSkill.id : null,
        name: name,
        description: description,
        icon_url: iconUrl,
        status: isEditingMode ? selectedSkill.status : "unlocked",
        x: x,
        y: y,
        parent_id: parentId,
        exp_value: expValue,
        repetitions_required: repetitionsRequired,
        repetitions_completed: isEditingMode ? selectedSkill.repetitions_completed : 0,
        page_id: currentPage
    };

    // Save to database
    fetch('index.php', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded'
            },
            body: `action=save_skill&skill=${encodeURIComponent(JSON.stringify(skill))}`
        })
        .then(response => response.json())
        .then(data => {
            if (data.id) {
                skill.id = data.id;

                if (isEditingMode) {
                    // Update existing skill in array
                    const index = skills.findIndex(s => s.id === skill.id);
                    if (index !== -1) {
                        skills[index] = skill;
                    }
                } else {
                    // Add new skill to array
                    skills.push(skill);
                }

                // Re-render skills
                renderSkills();

                // Close modal
                closeModal();
            }
        });
}

// Increase repetitions
function increaseRepetitions() {
    if (selectedSkill) {
        selectedSkill.repetitions_completed++;
        repetitionsCounter.textContent = `${selectedSkill.repetitions_completed}/${selectedSkill.repetitions_required}`;

        updateRepetitionsProgress(selectedSkill);

        // Save to database
        fetch('index.php', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded'
            },
            body: `action=save_skill&skill=${encodeURIComponent(JSON.stringify(selectedSkill))}`
        });
    }
}

// Decrease repetitions
function decreaseRepetitions() {
    if (selectedSkill && selectedSkill.repetitions_completed > 0) {
        selectedSkill.repetitions_completed--;
        repetitionsCounter.textContent = `${selectedSkill.repetitions_completed}/${selectedSkill.repetitions_required}`;

        updateRepetitionsProgress(selectedSkill);

        // Save to database
        fetch('index.php', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded'
            },
            body: `action=save_skill&skill=${encodeURIComponent(JSON.stringify(selectedSkill))}`
        });
    }
}

// Learn skill
function learnSkill() {
    if (selectedSkill && selectedSkill.status === 'unlocked' &&
        selectedSkill.repetitions_completed >= selectedSkill.repetitions_required) {
        // Update status
        selectedSkill.status = 'learned';

        // Update UI
        const skillNode = document.querySelector(`.skill-node[data-skill-id="${selectedSkill.id}"]`);
        if (skillNode) {
            skillNode.classList.remove('unlocked');
            skillNode.classList.add('learned');
        }

        // Add experience
        addExperience(selectedSkill.exp_value);

        // Save to database
        fetch('index.php', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded'
            },
            body: `action=save_skill&skill=${encodeURIComponent(JSON.stringify(selectedSkill))}`
        });

        // Close modal
        closeModal();
    }
}

// Delete skill
function deleteSkill() {
    if (selectedSkill && confirm('Вы уверены, что хотите удалить этот навык?')) {
        // Remove from skills array
        skills = skills.filter(s => s.id !== selectedSkill.id);

        // Remove from DOM
        const skillNode = document.querySelector(`.skill-node[data-skill-id="${selectedSkill.id}"]`);
        if (skillNode) {
            skillNode.remove();
        }

        // Delete from database
        fetch('index.php', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded'
            },
            body: `action=delete_skill&id=${selectedSkill.id}`
        });

        // Close modal
        closeModal();
    }
}

// Add experience
function addExperience(exp) {
    currentExp += exp;

    // Check for level up
    while (currentExp >= expToNextLevel) {
        currentExp -= expToNextLevel;
        currentLevel++;
        expToNextLevel = Math.floor(expToNextLevel * 1.5);

        // Show level up effect
        showLevelUpEffect();
    }

    updateExperienceBar();

    // Save progress to database
    fetch('index.php', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/x-www-form-urlencoded'
        },
        body: `action=update_progress&progress=${encodeURIComponent(JSON.stringify({
                    current_level: currentLevel,
                    current_exp: currentExp,
                    exp_to_next_level: expToNextLevel
                }))}`
    });
}

// Show level up effect
function showLevelUpEffect() {
    // Сбрасываем текущие анимации
    levelUpEffect.style.animation = 'none';

    // Плавное появление (0.5 секунды)
    levelUpEffect.style.opacity = 0;
    levelUpEffect.style.display = 'block';

    requestAnimationFrame(() => {
        levelUpEffect.style.transition = 'opacity 0.5s ease-in-out';
        levelUpEffect.style.opacity = 1;

        // После появления - плавное исчезновение
        setTimeout(() => {
            levelUpEffect.style.transition = 'opacity 1s ease-in-out';
            levelUpEffect.style.opacity = 0;

            // Полное скрытие после завершения анимации
            setTimeout(() => {
                levelUpEffect.style.display = 'none';
            }, 1000);
        }, 1500); // Задержка перед началом исчезновения
    });
}

// Update experience bar
function updateExperienceBar() {
    const fillPercentage = (currentExp / expToNextLevel) * 100;
    expFill.style.width = `${fillPercentage}%`;
    levelText.textContent = `Уровень ${currentLevel}`;
    expText.textContent = `${currentExp}/${expToNextLevel} XP`;
}

// Close modal
function closeModal() {
    skillModal.style.display = 'none';
    editSkillModal.style.display = 'none';
    parentSelectionModal.style.display = 'none';
    pagesModal.style.display = 'none';
    editPageModal.style.display = 'none';
    overlay.style.display = 'none';
    editPageModal.style.display = 'none';
    selectedSkill = null;
    selectedParentSkill = null;
    isParentSelectionMode = false;
    isEditingMode = false;
}

// Reset positions
function resetPositions() {
    // Reset scene position
    offsetX = -2500 + window.innerWidth / 2;
    offsetY = -2500 + window.innerHeight / 2;
    zoomLevel = 1;
    sceneContainer.style.transform = `translate(${offsetX}px, ${offsetY}px) scale(1)`;

    // Reset skills positions to default
    const centerX = 2500;
    const centerY = 2500;

    // Update skills positions in database and locally
    skills.forEach((skill, index) => {
        // Calculate position around center
        const angle = (index / skills.length) * Math.PI * 2;
        const distance = 150;

        skill.x = centerX + Math.cos(angle) * distance;
        skill.y = centerY + Math.sin(angle) * distance;

        // Update in database
        updateSkillPosition(skill);
    });

    // Re-render skills
    renderSkills();
}

// Switch to previous page
function prevPage() {
    const currentIndex = pages.findIndex(page => page.id === currentPage);
    if (currentIndex > 0) {
        switchPage(pages[currentIndex - 1].id);
    }
}

// Switch to next page
function nextPage() {
    const currentIndex = pages.findIndex(page => page.id === currentPage);
    if (currentIndex < pages.length - 1) {
        switchPage(pages[currentIndex + 1].id);
    }
}

// Switch to specific page
function switchPage(pageId) {
    currentPage = pageId;
    loadCurrentPage();
}

// Open pages modal
function openPagesModal() {
    renderPages();
    pagesModal.style.display = 'block';
    overlay.style.display = 'block';
}

// Open add page modal
function openAddPageModal() {
    selectedPage = null;
    document.getElementById('edit-page-modal-title').textContent = 'Добавить страницу';
    document.getElementById('edit-page-name').value = '';
    document.getElementById('edit-page-icon').value = '';

    // Close pages modal and open edit page modal
    pagesModal.style.display = 'none';
    editPageModal.style.display = 'block';
}

// Save page
function savePage() {
    const name = document.getElementById('edit-page-name').value.trim();
    const iconUrl = document.getElementById('edit-page-icon').value.trim();
    if (!name) {
        alert('Пожалуйста, введите название страницы');
        return;
    }

    // Создаем объект страницы
    const pageData = {
        name: name,
        icon_url: iconUrl
    };

    // Если редактируем существующую страницу, добавляем ID
    if (selectedPage && selectedPage.id) {
        pageData.id = selectedPage.id;
    }

    fetch('index.php', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded'
            },
            body: `action=save_page&page=${encodeURIComponent(JSON.stringify(pageData))}`
        })
        .then(response => response.json())
        .then(data => {
            // Обновляем или добавляем страницу
            if (selectedPage) {
                // Обновление существующей страницы
                const index = pages.findIndex(p => p.id === data.id);
                if (index !== -1) {
                    pages[index] = data;
                }
            } else {
                // Добавление новой страницы
                pages.push(data);
            }

            // Если это текущая страница - обновляем название
            if (currentPage == data.id) {
                currentPageElement.textContent = data.name;
            }

            renderPages();
            closeModal();
        });
}

function deletePage() {
    if (!confirm('Вы уверены, что хотите удалить эту страницу? Все навыки на ней будут удалены безвозвратно!')) {
        return;
    }

    fetch('index.php', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded'
            },
            body: `action=delete_page&id=${selectedPage.id}`
        })
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                // Удаляем страницу из массива
                pages = pages.filter(p => p.id !== selectedPage.id);

                // Если удалили текущую страницу, переключаемся на первую
                if (currentPage === selectedPage.id) {
                    if (pages.length > 0) {
                        switchPage(pages[0].id);
                    } else {
                        // Если страниц не осталось, создаем новую
                        addNewPage();
                    }
                }

                renderPages();
                closeModal();
            }
        });
}

function addNewPage() {
    // Сбрасываем selectedPage для новой страницы
    selectedPage = null;
    document.getElementById('pages-modal').style.display = 'none';

    // Очищаем форму
    document.getElementById('edit-page-name').value = '';
    document.getElementById('edit-page-icon').value = '';
    document.getElementById('edit-page-modal-title').textContent = 'Добавить страницу';

    // Скрываем кнопку удаления для новой страницы
    document.getElementById('delete-page-btn').style.display = 'none';

    // Открываем модальное окно
    editPageModal.style.display = 'block';
    overlay.style.display = 'block';
}