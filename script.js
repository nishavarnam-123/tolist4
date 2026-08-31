// DOM Elements
const taskInput = document.getElementById('taskInput');
const addBtn = document.getElementById('addBtn');
const taskList = document.getElementById('taskList');
const clearBtn = document.getElementById('clearBtn');
const totalCounter = document.getElementById('totalCounter');
const completedCounter = document.getElementById('completedCounter');
const emptyState = document.getElementById('emptyState');

// LocalStorage Key
const STORAGE_KEY = 'toDoList_tasks';

// Initialize the application
document.addEventListener('DOMContentLoaded', () => {
    loadTasksFromStorage();
    updateCounters();
    focusTaskInput();
});

// Add Task on Button Click
addBtn.addEventListener('click', addTask);

// Add Task on Enter Key Press
taskInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        addTask();
    }
});

// Clear Completed Tasks
clearBtn.addEventListener('click', clearCompletedTasks);

/**
 * Add a new task to the list
 */
function addTask() {
    const taskText = taskInput.value.trim();

    // Validation: Prevent empty tasks
    if (taskText === '') {
        taskInput.focus();
        return;
    }

    // Create task object
    const task = {
        id: Date.now(),
        text: taskText,
        completed: false
    };

    // Add task to list
    renderTask(task);

    // Save to LocalStorage
    saveTaskToStorage(task);

    // Clear input and focus
    taskInput.value = '';
    taskInput.focus();

    // Update counters and empty state
    updateCounters();
}

/**
 * Render a task element in the DOM
 */
function renderTask(task) {
    const li = document.createElement('li');
    li.className = `task-item ${task.completed ? 'completed' : ''}`;
    li.dataset.taskId = task.id;

    li.innerHTML = `
        <input 
            type="checkbox" 
            class="task-checkbox" 
            ${task.completed ? 'checked' : ''}
        >
        <span class="task-text">${escapeHtml(task.text)}</span>
        <div class="task-actions">
            <button class="task-btn edit-btn">Edit</button>
            <button class="task-btn delete-btn">Delete</button>
        </div>
    `;

    // Checkbox event listener
    const checkbox = li.querySelector('.task-checkbox');
    checkbox.addEventListener('change', () => toggleTaskCompletion(task.id));

    // Edit button event listener
    const editBtn = li.querySelector('.edit-btn');
    editBtn.addEventListener('click', () => editTask(task.id));

    // Delete button event listener
    const deleteBtn = li.querySelector('.delete-btn');
    deleteBtn.addEventListener('click', () => deleteTask(task.id));

    taskList.appendChild(li);
}

/**
 * Toggle task completion status
 */
function toggleTaskCompletion(taskId) {
    const tasks = getTasksFromStorage();
    const task = tasks.find(t => t.id === taskId);

    if (task) {
        task.completed = !task.completed;
        updateTaskInStorage(task);

        const taskElement = document.querySelector(`[data-task-id="${taskId}"]`);
        taskElement.classList.toggle('completed');

        updateCounters();
    }
}

/**
 * Edit a task
 */
function editTask(taskId) {
    const taskElement = document.querySelector(`[data-task-id="${taskId}"]`);
    const taskText = taskElement.querySelector('.task-text');
    const taskActions = taskElement.querySelector('.task-actions');

    const tasks = getTasksFromStorage();
    const task = tasks.find(t => t.id === taskId);

    // Create edit input
    const editInput = document.createElement('input');
    editInput.type = 'text';
    editInput.className = 'task-edit-input';
    editInput.value = task.text;

    // Create save and cancel buttons
    const saveBtn = document.createElement('button');
    saveBtn.className = 'task-btn save-btn';
    saveBtn.textContent = 'Save';

    const cancelBtn = document.createElement('button');
    cancelBtn.className = 'task-btn cancel-btn';
    cancelBtn.textContent = 'Cancel';

    // Replace task text with input
    taskText.replaceWith(editInput);
    taskActions.innerHTML = '';
    taskActions.appendChild(saveBtn);
    taskActions.appendChild(cancelBtn);

    // Focus on input
    editInput.focus();
    editInput.select();

    // Save on button click
    saveBtn.addEventListener('click', () => {
        saveEditedTask(taskId, editInput.value);
    });

    // Save on Enter key
    editInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            saveEditedTask(taskId, editInput.value);
        }
    });

    // Cancel on button click
    cancelBtn.addEventListener('click', () => {
        cancelEdit(taskId);
    });

    // Cancel on Escape key
    editInput.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            cancelEdit(taskId);
        }
    });
}

/**
 * Save the edited task
 */
function saveEditedTask(taskId, newText) {
    const trimmedText = newText.trim();

    // Validation: Prevent empty tasks
    if (trimmedText === '') {
        return;
    }

    const tasks = getTasksFromStorage();
    const task = tasks.find(t => t.id === taskId);

    if (task) {
        task.text = trimmedText;
        updateTaskInStorage(task);

        // Refresh the task element
        const taskElement = document.querySelector(`[data-task-id="${taskId}"]`);
        taskElement.remove();
        renderTask(task);
    }
}

/**
 * Cancel editing a task
 */
function cancelEdit(taskId) {
    const tasks = getTasksFromStorage();
    const task = tasks.find(t => t.id === taskId);

    if (task) {
        const taskElement = document.querySelector(`[data-task-id="${taskId}"]`);
        taskElement.remove();
        renderTask(task);
    }
}

/**
 * Delete a task
 */
function deleteTask(taskId) {
    // Remove from DOM
    const taskElement = document.querySelector(`[data-task-id="${taskId}"]`);
    taskElement.remove();

    // Remove from LocalStorage
    removeTaskFromStorage(taskId);

    // Update counters and empty state
    updateCounters();
}

/**
 * Clear all completed tasks
 */
function clearCompletedTasks() {
    const tasks = getTasksFromStorage();
    const activeTasks = tasks.filter(t => !t.completed);

    // Remove completed task elements from DOM
    document.querySelectorAll('.task-item.completed').forEach(item => {
        item.remove();
    });

    // Update LocalStorage with only active tasks
    localStorage.setItem(STORAGE_KEY, JSON.stringify(activeTasks));

    // Update counters
    updateCounters();
}

/**
 * Update task counters
 */
function updateCounters() {
    const tasks = getTasksFromStorage();
    const totalTasks = tasks.length;
    const completedTasks = tasks.filter(t => t.completed).length;

    totalCounter.textContent = totalTasks;
    completedCounter.textContent = completedTasks;

    // Update empty state visibility
    if (totalTasks === 0) {
        emptyState.classList.remove('hidden');
    } else {
        emptyState.classList.add('hidden');
    }

    // Enable/Disable clear button
    clearBtn.disabled = completedTasks === 0;
}

/**
 * Focus on task input
 */
function focusTaskInput() {
    taskInput.focus();
}

// ============================================
// LocalStorage Functions
// ============================================

/**
 * Get all tasks from LocalStorage
 */
function getTasksFromStorage() {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
}

/**
 * Save a task to LocalStorage
 */
function saveTaskToStorage(task) {
    const tasks = getTasksFromStorage();
    tasks.push(task);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

/**
 * Update a task in LocalStorage
 */
function updateTaskInStorage(updatedTask) {
    let tasks = getTasksFromStorage();
    tasks = tasks.map(t => (t.id === updatedTask.id ? updatedTask : t));
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

/**
 * Remove a task from LocalStorage
 */
function removeTaskFromStorage(taskId) {
    let tasks = getTasksFromStorage();
    tasks = tasks.filter(t => t.id !== taskId);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

/**
 * Load all tasks from LocalStorage and render them
 */
function loadTasksFromStorage() {
    const tasks = getTasksFromStorage();
    tasks.forEach(task => renderTask(task));
}

// ============================================
// Utility Functions
// ============================================

/**
 * Escape HTML special characters to prevent XSS
 */
function escapeHtml(text) {
    const map = {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#039;'
    };
    return text.replace(/[&<>"']/g, m => map[m]);
}