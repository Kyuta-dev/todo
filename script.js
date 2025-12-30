let todos = JSON.parse(localStorage.getItem('todos')) || [];
let currentFilter = 'all';

const todoInput = document.getElementById('todoInput');
const addBtn = document.getElementById('addBtn');
const todoList = document.getElementById('todoList');
const filterBtns = document.querySelectorAll('.filter-btn');

function saveTodos() {
    localStorage.setItem('todos', JSON.stringify(todos));
}

function renderTodos() {
    todoList.innerHTML = '';

    const filteredTodos = todos.filter((todo, index) => {
        todo.originalIndex = index;
        if (currentFilter === 'all') return true;
        if (currentFilter === 'todo') return todo.status === 'todo';
        if (currentFilter === 'in-progress') return todo.status === 'in-progress';
        if (currentFilter === 'completed') return todo.status === 'completed';
        return true;
    });

    if (filteredTodos.length === 0) {
        const message = currentFilter === 'all'
            ? 'タスクがありません。新しいタスクを追加してください。'
            : 'このフィルターに該当するタスクがありません。';
        todoList.innerHTML = `<div class="empty-message">${message}</div>`;
        return;
    }

    filteredTodos.forEach((todo) => {
        const li = document.createElement('li');
        const statusClass = todo.status === 'completed' ? 'completed' : todo.status === 'in-progress' ? 'in-progress' : '';
        li.className = `todo-item ${statusClass}`;

        const statusLabels = {
            'todo': '未完了',
            'in-progress': '作業中',
            'completed': '完了'
        };

        li.innerHTML = `
            <span class="status-badge ${todo.status}">${statusLabels[todo.status]}</span>
            <span class="todo-text">${escapeHtml(todo.text)}</span>
            <select class="status-select" onchange="changeStatus(${todo.originalIndex}, this.value)">
                <option value="todo" ${todo.status === 'todo' ? 'selected' : ''}>未完了</option>
                <option value="in-progress" ${todo.status === 'in-progress' ? 'selected' : ''}>作業中</option>
                <option value="completed" ${todo.status === 'completed' ? 'selected' : ''}>完了</option>
            </select>
            <button class="delete-btn" onclick="deleteTodo(${todo.originalIndex})">削除</button>
        `;

        todoList.appendChild(li);
    });
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function addTodo() {
    const text = todoInput.value.trim();

    if (text === '') {
        alert('タスクを入力してください');
        return;
    }

    todos.push({
        text: text,
        status: 'todo'
    });

    todoInput.value = '';
    saveTodos();
    renderTodos();
}

function changeStatus(index, newStatus) {
    todos[index].status = newStatus;
    saveTodos();
    renderTodos();
}

function deleteTodo(index) {
    if (confirm('このタスクを削除しますか？')) {
        todos.splice(index, 1);
        saveTodos();
        renderTodos();
    }
}

filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        filterBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        currentFilter = btn.dataset.filter;
        renderTodos();
    });
});

addBtn.addEventListener('click', addTodo);

todoInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        addTodo();
    }
});

// 既存のtodosにstatusがない場合は追加（後方互換性）
todos = todos.map(todo => ({
    ...todo,
    status: todo.status || (todo.completed ? 'completed' : 'todo')
}));
saveTodos();

renderTodos();
