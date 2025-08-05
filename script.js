document.addEventListener('DOMContentLoaded', () => {

    // --- DOM Element Selectors ---
    const taskForm = document.getElementById('task-form');
    const taskInput = document.getElementById('task-input');
    const taskList = document.getElementById('task-list');
    const filterBtns = document.querySelectorAll('.filter-btn');
    const taskCount = document.getElementById('task-count');
    const clearCompletedBtn = document.getElementById('clear-completed-btn');
    const themeToggle = document.getElementById('theme-toggle-checkbox');

    // Modals
    const editModal = document.getElementById('edit-modal');
    const dateModal = document.getElementById('date-modal');
    const editInput = document.getElementById('edit-input');
    const dateInput = document.getElementById('date-input');
    const saveEditBtn = document.getElementById('save-edit-btn');
    const saveDateBtn = document.getElementById('save-date-btn');
    const cancelBtns = document.querySelectorAll('.cancel-btn');
    
    // --- State Management ---
    let tasks = JSON.parse(localStorage.getItem('tasks')) || [];
    let currentFilter = 'all';
    let currentlyEditingId = null;
    let currentlySettingDateId = null;

    // --- Functions ---

    /**
     * Saves the current tasks array to local storage.
     */
    const saveTasks = () => {
        localStorage.setItem('tasks', JSON.stringify(tasks));
    };

    /**
     * Renders tasks to the DOM based on the current filter.
     */
    const renderTasks = () => {
        taskList.innerHTML = ''; // Clear current list

        const filteredTasks = tasks.filter(task => {
            if (currentFilter === 'active') return !task.completed;
            if (currentFilter === 'completed') return task.completed;
            return true; // 'all'
        });

        if (filteredTasks.length === 0) {
            taskList.innerHTML = `<li class="no-tasks-message">No tasks here. Great job!</li>`;
        } else {
             filteredTasks.forEach(task => {
                const li = document.createElement('li');
                li.className = `task-item ${task.completed ? 'completed' : ''}`;
                li.dataset.id = task.id;

                const isOverdue = task.dueDate && new Date(task.dueDate) < new Date();
                if(isOverdue && !task.completed) {
                    li.classList.add('overdue');
                }

                li.innerHTML = `
                    <input type="checkbox" id="task-${task.id}" ${task.completed ? 'checked' : ''}>
                    <label for="task-${task.id}" class="custom-checkbox"><i class="fas fa-check"></i></label>
                    <span class="task-text">${task.text}</span>
                    <span class="due-date">${task.dueDate ? new Date(task.dueDate).toLocaleDateString() : ''}</span>
                    <div class="task-actions">
                        <button class="date-btn" title="Set Date"><i class="fas fa-calendar-alt"></i></button>
                        <button class="edit-btn" title="Edit"><i class="fas fa-edit"></i></button>
                        <button class="delete-btn" title="Delete"><i class="fas fa-trash"></i></button>
                    </div>
                `;
                taskList.appendChild(li);
            });
        }
       
        updateTaskCount();
    };

    /**
     * Updates the count of active tasks.
     */
    const updateTaskCount = () => {
        const activeTasks = tasks.filter(task => !task.completed).length;
        taskCount.textContent = `${activeTasks} task${activeTasks !== 1 ? 's' : ''} left`;
    };

    /**
     * Adds a new task.
     * @param {string} text - The content of the task.
     */
    const addTask = (text) => {
        if (text.trim() === '') return;
        const newTask = {
            id: Date.now(),
            text: text,
            completed: false,
            dueDate: null
        };
        tasks.push(newTask);
        saveTasks();
        renderTasks();
    };
    
    /**
     * Opens a modal.
     * @param {HTMLElement} modal - The modal element to open.
     */
    const openModal = (modal) => modal.classList.add('active');
    
    /**
     * Closes any active modal.
     */
    const closeModal = () => {
        editModal.classList.remove('active');
        dateModal.classList.remove('active');
    };

    // --- Event Listeners ---

    // Add task form submission
    taskForm.addEventListener('submit', (e) => {
        e.preventDefault();
        addTask(taskInput.value);
        taskInput.value = '';
    });

    // Handle clicks on task list (for toggle, delete, edit) using event delegation
    taskList.addEventListener('click', (e) => {
        const target = e.target;
        const parentLi = target.closest('.task-item');
        if (!parentLi) return;

        const taskId = Number(parentLi.dataset.id);

        // Toggle complete
        if (target.matches('input[type="checkbox"]') || target.matches('.custom-checkbox')) {
            const task = tasks.find(t => t.id === taskId);
            task.completed = !task.completed;
            saveTasks();
            renderTasks();
        }
        // Delete task
        else if (target.closest('.delete-btn')) {
            tasks = tasks.filter(t => t.id !== taskId);
            saveTasks();
            renderTasks();
        }
        // Edit task
        else if (target.closest('.edit-btn')) {
            const task = tasks.find(t => t.id === taskId);
            currentlyEditingId = taskId;
            editInput.value = task.text;
            openModal(editModal);
        }
        // Set date
        else if (target.closest('.date-btn')) {
            const task = tasks.find(t => t.id === taskId);
            currentlySettingDateId = taskId;
            if (task.dueDate) {
                dateInput.value = task.dueDate;
            } else {
                dateInput.value = '';
            }
            openModal(dateModal);
        }
    });

    // Save edited task
    saveEditBtn.addEventListener('click', () => {
        if (currentlyEditingId !== null) {
            const task = tasks.find(t => t.id === currentlyEditingId);
            task.text = editInput.value;
            saveTasks();
            renderTasks();
            closeModal();
            currentlyEditingId = null;
        }
    });

    // Save due date
    saveDateBtn.addEventListener('click', () => {
         if (currentlySettingDateId !== null) {
            const task = tasks.find(t => t.id === currentlySettingDateId);
            task.dueDate = dateInput.value;
            saveTasks();
            renderTasks();
            closeModal();
            currentlySettingDateId = null;
        }
    });

    // Cancel buttons in modals
    cancelBtns.forEach(btn => btn.addEventListener('click', closeModal));

    // Filter tasks
    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            currentFilter = btn.dataset.filter;
            renderTasks();
        });
    });

    // Clear completed tasks
    clearCompletedBtn.addEventListener('click', () => {
        tasks = tasks.filter(task => !task.completed);
        saveTasks();
        renderTasks();
    });

    // Dark/Light theme toggle
    themeToggle.addEventListener('change', () => {
        document.body.classList.toggle('dark-mode');
        localStorage.setItem('theme', document.body.classList.contains('dark-mode') ? 'dark' : 'light');
    });

    // --- Initial Setup ---
    
    // Load saved theme
    if (localStorage.getItem('theme') === 'dark') {
        document.body.classList.add('dark-mode');
        themeToggle.checked = true;
    }

    // Initial render
    renderTasks();
});