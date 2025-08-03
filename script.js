document.addEventListener('DOMContentLoaded', () => {
    const taskInput = document.getElementById('task-input');
    const taskDatetimeInput = document.getElementById('task-datetime');
    const addTaskBtn = document.getElementById('add-task-btn');
    const taskList = document.getElementById('task-list');
    const filterCategorySelect = document.getElementById('filter-category');
    const clearCompletedBtn = document.getElementById('clear-completed-btn');

    let tasks = JSON.parse(localStorage.getItem('tasks')) || [];
    let categories = new Set();

    const renderTasks = (filter = 'all') => {
        taskList.innerHTML = '';

        const filteredTasks = tasks.filter(task => {
            if (filter === 'all') return true;
            if (filter === 'completed') return task.completed;
            if (filter === 'pending') return !task.completed;
            return task.category === filter;
        });

        filteredTasks.forEach(task => {
            const li = document.createElement('li');
            li.dataset.id = task.id;
            if (task.completed) li.classList.add('completed');

            const taskContent = document.createElement('div');
            taskContent.classList.add('task-content');

            const taskText = document.createElement('span');
            taskText.classList.add('task-text');
            taskText.textContent = task.text;

            const taskDetails = document.createElement('div');
            taskDetails.classList.add('task-details');
            if (task.datetime) {
                const date = new Date(task.datetime);
                taskDetails.textContent = `Due: ${date.toLocaleString()}`;
            }
            if (task.category) {
                taskDetails.textContent += (task.datetime ? ' | ' : '') + `Category: ${task.category}`;
            }

            taskContent.appendChild(taskText);
            if (task.datetime || task.category) taskContent.appendChild(taskDetails);

            const taskActions = document.createElement('div');
            taskActions.classList.add('task-actions');

            const completeBtn = document.createElement('button');
            completeBtn.classList.add('complete-btn');
            completeBtn.innerHTML = task.completed ? '<i class="fas fa-undo"></i>' : '<i class="fas fa-check"></i>';
            completeBtn.title = task.completed ? 'Mark as Pending' : 'Mark as Complete';
            completeBtn.addEventListener('click', () => toggleComplete(task.id));

            const editBtn = document.createElement('button');
            editBtn.classList.add('edit-btn');
            editBtn.innerHTML = '<i class="fas fa-edit"></i>';
            editBtn.title = 'Edit Task';
            editBtn.addEventListener('click', () => editTask(task.id));

            const deleteBtn = document.createElement('button');
            deleteBtn.classList.add('delete-btn');
            deleteBtn.innerHTML = '<i class="fas fa-trash-alt"></i>';
            deleteBtn.title = 'Delete Task';
            deleteBtn.addEventListener('click', () => deleteTask(task.id));

            taskActions.appendChild(completeBtn);
            taskActions.appendChild(editBtn);
            taskActions.appendChild(deleteBtn);

            const editInputGroup = document.createElement('div');
            editInputGroup.classList.add('edit-input-group');

            const editTextInput = document.createElement('input');
            editTextInput.type = 'text';
            editTextInput.value = task.text;

            const editDatetimeInput = document.createElement('input');
            editDatetimeInput.type = 'datetime-local';
            if (task.datetime) {
                const date = new Date(task.datetime);
                editDatetimeInput.value = date.toISOString().slice(0, 16);
            }

            const editCategoryInput = document.createElement('input');
            editCategoryInput.type = 'text';
            editCategoryInput.placeholder = 'Category (optional)';
            editCategoryInput.value = task.category || '';

            const saveBtn = document.createElement('button');
            saveBtn.classList.add('save-btn');
            saveBtn.textContent = 'Save';
            saveBtn.addEventListener('click', () =>
                saveTask(task.id, editTextInput.value, editDatetimeInput.value, editCategoryInput.value)
            );

            editInputGroup.appendChild(editTextInput);
            editInputGroup.appendChild(editDatetimeInput);
            editInputGroup.appendChild(editCategoryInput);
            editInputGroup.appendChild(saveBtn);

            li.appendChild(taskContent);
            li.appendChild(editInputGroup);
            li.appendChild(taskActions);
            taskList.appendChild(li);
        });
    };

    const saveTasks = () => {
        localStorage.setItem('tasks', JSON.stringify(tasks));
    };

    const addTask = () => {
        const text = taskInput.value.trim();
        const datetime = taskDatetimeInput.value;
        if (text === '') {
            alert('Please enter a task!');
            return;
        }

        let category = '';
        const hashtagMatch = text.match(/#(\w+)/);
        if (hashtagMatch) category = hashtagMatch[1].toLowerCase();

        const newTask = {
            id: Date.now(),
            text,
            datetime,
            category,
            completed: false
        };

        tasks.push(newTask);
        categories.add(category);
        saveTasks();
        renderTasks(filterCategorySelect.value);
        populateCategoriesFilter();
        taskInput.value = '';
        taskDatetimeInput.value = '';
    };

    const toggleComplete = (id) => {
        const task = tasks.find(t => t.id === id);
        if (task) {
            task.completed = !task.completed;
            saveTasks();
            renderTasks(filterCategorySelect.value);
        }
    };

    const editTask = (id) => {
        const li = taskList.querySelector(`li[data-id="${id}"]`);
        if (li) {
            li.classList.add('editing');
        }
    };

    const saveTask = (id, newText, newDatetime, newCategory) => {
        const task = tasks.find(t => t.id === id);
        if (!task || newText.trim() === '') return;

        task.text = newText.trim();
        task.datetime = newDatetime;
        task.category = newCategory.trim().toLowerCase();
        saveTasks();
        renderTasks(filterCategorySelect.value);
        populateCategoriesFilter();
    };

    const deleteTask = (id) => {
        if (confirm('Are you sure you want to delete this task?')) {
            tasks = tasks.filter(t => t.id !== id);
            saveTasks();
            renderTasks(filterCategorySelect.value);
            updateCategoriesFromTasks();
        }
    };

    const clearCompletedTasks = () => {
        if (confirm('Clear all completed tasks?')) {
            tasks = tasks.filter(t => !t.completed);
            saveTasks();
            renderTasks(filterCategorySelect.value);
            updateCategoriesFromTasks();
        }
    };

    const populateCategoriesFilter = () => {
        filterCategorySelect.innerHTML = `
          <option value="all">All</option>
          <option value="completed">Completed</option>
          <option value="pending">Pending</option>
        `;

        const sorted = Array.from(categories).sort();
        sorted.forEach(cat => {
            if (cat) {
                const opt = document.createElement('option');
                opt.value = cat;
                opt.textContent = cat.charAt(0).toUpperCase() + cat.slice(1);
                filterCategorySelect.appendChild(opt);
            }
        });
    };

    const updateCategoriesFromTasks = () => {
        categories.clear();
        tasks.forEach(task => {
            if (task.category) categories.add(task.category);
        });
        populateCategoriesFilter();
    };

    // Event listeners
    addTaskBtn.addEventListener('click', addTask);
    taskInput.addEventListener('keypress', e => { if (e.key === 'Enter') addTask(); });
    filterCategorySelect.addEventListener('change', e => {
        filterCategorySelect.dataset.currentFilter = e.target.value;
        renderTasks(e.target.value);
    });
    clearCompletedBtn.addEventListener('click', clearCompletedTasks);

    // Initial render
    updateCategoriesFromTasks();
    renderTasks();
});
