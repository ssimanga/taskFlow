// variables and constants
const MAX_TASKS = 20;

let tasks = [];
let currentFilter = 'all';
let nextId = 1;

//AddTask Funtion
function addTask(){
    //Read value from the form elements
    let titleInput = document.getElementById('task-input');
    let priorityInput = document.getElementById('priority-select');
    let categoryInput = document.getElementById('category-select');
    let errorMsg = document.getElementById('error-msg');

    let title = titleInput.value.trim();
    let priority = priorityInput.value;
    let category = categoryInput.value;

    //Conditionals , validate before doing anything
    if(title === ''){
        errorMsg.classList.add('visible');
        titleInput.focus();
        return;
    }

    if(tasks.length >= MAX_TASKS){
        alert(`Maximum ${MAX_TASKS} tasks reached. Delete some first!`);
        return
    }

    errorMsg.classList.remove('visible');
    //Objects - create one task as ana object with key:value pairs --
    let newTask = {
        id: nextId,
        title: title,
        priority: priority,
        category: category,
        completed: false,
        createdAt: new Date()
    }

    tasks.push(newTask);
    nextId = nextId + 1;
    //clear the input filed and put cursor back in it
    titleInput.value = '';
    titleInput.focus();
    Render();
}

//toggleTask(); Flips a task;s completed state between true/false
function toggleTask(id){
    tasks.forEach(function(task){
        if(task.id === id){
            task.completed = !task.completed;
        }
    });
    Render();
}

//deleteTask() removes one task from the array by its id
function deleteTask(id){
    tasks = tasks.filter(function(task){
        return task.id !== id;
    });
    Render();
}

//clearCompleted() removes all finished tasks at once
function clearCompleted(){
    tasks = tasks.filter(function(task){
        return task.completed === false;
    });
    Render();
}

//setFilter() changes which tab is active and re-Renders
function setFilter(filterName){
    currentFilter = filterName
    let allTabs = document.querySelectorAll('.filter-tab');
    allTabs.forEach(function(tab){
        tab.classList.remove('active');
        if(tab.dataset.filter === filterName){
            tab.classList.add('active');
        }
    });
    Render();
}

//getFilteredTasks() -- returns a filtered version of the task array
function getFilteredTasks(){
    if(currentFilter === 'active'){
        return tasks.filter(function(task){return task.completed === false})
    }

    if(currentFilter === 'completed'){
        return tasks.filter(function(task){return task.completed === true;})
    }
    return tasks;
}

//FormaTime() - convert a Date object into a readable string
function FormaTime(date){
    let hours = date.getHours();
    let minutes = date.getMinutes();
    let ampm = hours >= 12 ? 'PM' : 'AM';

    hours = hours % 12;
    if(hours === 0)hours = 12;

    return `${hours} : ${String(minutes).padStart(2, '0')} ${ampm}`;
}

//getPriorityBadge() -- returns the correct css class for priority level
function getPriorityBadge(priority){
    if(priority === 'high') return 'badge badge-high';
    if(priority === 'medium') return 'badge badge-medium';
    if(priority === 'low') return 'badge badge-low';

    return 'badge';
}

//Render() --master function -- rebuild the entire UI from scracth whenever anything changes
function Render(){
    //Compute the statistics from the data
    let totalCount = tasks.length;
    let completedCount = tasks.filter(function(t){return t.completed}).length;
    let activeCount = totalCount - completedCount;

    let pct = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

    //update the header stats
    document.getElementById('stat-total').textContent = totalCount;
    document.getElementById('stat-active').textContent = activeCount;
    document.getElementById('stat-done').textContent = completedCount;
    //update the progress bar 
    let fill = document.getElementById('progress-fill');
    fill.style.width = `${pct}%`;
    fill.style.setProperty('--dot-visible', pct > 0 ? 'block': 'none');
    document.getElementById('progress-pct').textContent = `${pct}%`;

    //update the filter tab counts
    document.getElementById('count-all').textContent = totalCount;
    document.getElementById('count-active').textContent = activeCount;
    document.getElementById('count-completed').textContent = completedCount;

    //get visible tasks
    let visibleTasks = getFilteredTasks();

    //Toolbar label
    let labelText = visibleTasks.length === 1 ? '1 task' : visibleTasks.length + ' tasks';
    document.getElementById('toolbar-label').textContent = labelText;
    //Build and inject tasks cards
    let listEl = document.getElementById('task-list');
    let empyState = document.getElementById('empty-state');
    if(visibleTasks.length === 0){
        listEl.innerHTML = '';
        empyState.classList.add('visible');
        return;
    }

    empyState.classList.remove('visible');
    //Loop: map() and Join()
    let html = visibleTasks.map(function(task){
        let doneClass = task.completed ? 'done' : '';
        let checkIcon = task.completed ? '&check;' : '';
        let doneBadge = task.completed ? '<span class="badge badge-done">Done</span>' : '';
        let priorityBadge = `<span class="${getPriorityBadge(task.priority)}">${task.priority}</span>`;
        let categoryBadge = `<span class="badge badge-cat">${task.category}</span>`
        let timeStr = FormaTime(task.createdAt);

        return `
            <div class="task-card ${doneClass}" id="task-${task.id}" data-priority="${task.priority}">
                <div class="task-check" onclick="toggleTask(${task.id})">${checkIcon}</div>
                <div class="task-body">
                    <div class="task-title">${task.title}</div>
                    <div class="task-meta">
                    ${priorityBadge}
                    ${categoryBadge}
                    ${doneBadge}
                    <span class="task-time">${timeStr}</span>
                    </div>
                </div>
                <button class="btn-delete" onclick="deleteTask(${task.id})" title="Delete">X</button>
            </div>
        `;

    }).join('');
    listEl.innerHTML = html;
}

//Event Listeners
document.getElementById('task-input').addEventListener('keydown', function(event){
    if(event.key === 'Enter'){
        addTask();
    }
});

let starterTasks = [
    {title:'Read the documantation', priority: 'high', category: 'Learning'},
     {title:'Push the project to github', priority: 'high', category: 'Work'},
     {title:'Build the TaskFlow project live', priority: 'medium', category: 'Learning'},
     {title:'Review All Javascript concepts', priority: 'low', category: 'Learning'}
]

starterTasks.forEach(function(item){
    tasks.push({
        id: nextId++,
        title: item.title,
        priority: item.priority,
        category: item.category,
        completed: false,
        createdAt: new Date()
    });
});
Render();