let todos = [];
let currentFilter = 'all';
let todoToDeleteId = null;

document.addEventListener('DOMContentLoaded', function() {
    loadFromStorage();
    displayTodos();
    setMinDate();
});

function setMinDate() {
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('dateInput').setAttribute('min', today);
}

document.getElementById('todoForm').addEventListener('submit', function(e) {
    e.preventDefault();
    
    const todoInput = document.getElementById('todoInput');
    const dateInput = document.getElementById('dateInput');
    const todoError = document.getElementById('todoError');
    const dateError = document.getElementById('dateError');
    
    todoError.classList.add('hidden');
    dateError.classList.add('hidden');
    todoInput.classList.remove('border-red-500');
    dateInput.classList.remove('border-red-500');
    
    let isValid = true;
    
    if (todoInput.value.trim() === '') {
        todoError.classList.remove('hidden');
        todoInput.classList.add('border-red-500');
        isValid = false;
    }
    
    if (dateInput.value === '') {
        dateError.classList.remove('hidden');
        dateInput.classList.add('border-red-500');
        isValid = false;
    }
    
    if (!isValid) {
        return;
    }
    
    const newTodo = {
        id: Date.now(),
        text: todoInput.value.trim(),
        date: dateInput.value,
        completed: false
    };
    
    todos.push(newTodo);
    
    saveToStorage();
    
    todoInput.value = '';
    dateInput.value = '';
    
    displayTodos();
});

function displayTodos() {
    const todoList = document.getElementById('todoList');
    const emptyState = document.getElementById('emptyState');
    const todoCount = document.getElementById('todoCount');
    
    let filteredTodos = getFilteredTodos();
    
    todoCount.textContent = `${filteredTodos.length} tugas`;
    
    if (filteredTodos.length === 0) {
        todoList.innerHTML = '';
        emptyState.classList.add('show');
        return;
    }
    
    emptyState.classList.remove('show');
    
    todoList.innerHTML = '';
    
    filteredTodos.forEach(todo => {
        const todoItem = document.createElement('div');
        todoItem.className = `todo-item ${todo.completed ? 'completed' : ''}`;
        
        const checkbox = document.createElement('input');
        checkbox.type = 'checkbox';
        checkbox.className = 'todo-checkbox';
        checkbox.checked = todo.completed;
        checkbox.addEventListener('change', () => toggleComplete(todo.id));
        
        const content = document.createElement('div');
        content.className = 'todo-content';
        content.innerHTML = `
            <div class="todo-text">${escapeHtml(todo.text)}</div>
            <div class="todo-date">📅 ${formatDate(todo.date)}</div>
        `;
        
        const deleteBtn = document.createElement('button');
        deleteBtn.className = 'delete-btn';
        deleteBtn.innerHTML = '🗑️ Hapus';
        deleteBtn.addEventListener('click', () => deleteTodo(todo.id));
        
        todoItem.appendChild(checkbox);
        todoItem.appendChild(content);
        todoItem.appendChild(deleteBtn);
        todoList.appendChild(todoItem);
    });
}

function getFilteredTodos() {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    switch(currentFilter) {
        case 'today':
            return todos.filter(todo => {
                const todoDate = new Date(todo.date);
                todoDate.setHours(0, 0, 0, 0);
                return todoDate.getTime() === today.getTime();
            });
        
        case 'week':
            const weekFromNow = new Date(today);
            weekFromNow.setDate(today.getDate() + 7);
            return todos.filter(todo => {
                const todoDate = new Date(todo.date);
                return todoDate >= today && todoDate <= weekFromNow;
            });
        
        case 'completed':
            return todos.filter(todo => todo.completed);
        
        case 'all':
        default:
            return todos;
    }
}

function filterTodos(filter) {
    currentFilter = filter;
    
    const buttons = document.querySelectorAll('.filter-btn');
    buttons.forEach(btn => btn.classList.remove('active'));
    
    const clickedButton = Array.from(buttons).find(btn => {
        const btnText = btn.textContent.trim();
        return (filter === 'all' && btnText === 'Semua') ||
               (filter === 'today' && btnText === 'Hari Ini') ||
               (filter === 'week' && btnText === 'Minggu Ini') ||
               (filter === 'completed' && btnText === 'Selesai');
    });
    
    if (clickedButton) {
        clickedButton.classList.add('active');
    }
    
    displayTodos();
}

function toggleComplete(id) {
    const todo = todos.find(t => t.id === id);
    if (todo) {
        todo.completed = !todo.completed;
        saveToStorage();
        displayTodos();
    }
}

function deleteTodo(id) {
    todoToDeleteId = id;
    const todo = todos.find(t => t.id === id);
    
    if (todo) {
        document.getElementById('todoToDelete').textContent = `"${todo.text}"`;
        document.getElementById('deleteModal').classList.add('show');
    }
}

function closeDeleteModal() {
    document.getElementById('deleteModal').classList.remove('show');
    todoToDeleteId = null;
}

function confirmDelete() {
    if (todoToDeleteId !== null) {
        todos = todos.filter(t => t.id !== todoToDeleteId);
        saveToStorage();
        displayTodos();
        closeDeleteModal();
    }
}

function formatDate(dateString) {
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    const date = new Date(dateString + 'T00:00:00');
    return date.toLocaleDateString('id-ID', options);
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function saveToStorage() {
    localStorage.setItem('todos', JSON.stringify(todos));
}

function loadFromStorage() {
    const stored = localStorage.getItem('todos');
    if (stored) {
        todos = JSON.parse(stored);
    }
}