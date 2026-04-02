const taskInput = document.getElementById("taskInput");
const addButton = document.getElementById("addButton");
const todoList = document.getElementById("todoList");
const doneList = document.getElementById("doneList");
const taskSection = document.getElementById("taskSection");
const doneSection = document.getElementById("doneSection");

const MAX_DONE_TASKS = 10;

loadTasks();

addButton.addEventListener("click", function () {
    const taskText = taskInput.value;
    
    if (taskText === "") {
        return;
    }

    addTask(taskText);
    taskInput.value = "";
});

taskInput.addEventListener("keydown", function (event) {
    if (event.key === "Enter") {
        addButton.click();
    }
});

function addTask(taskText, isDone = false) {
    const taskContainer = document.createElement("div");
    taskContainer.classList.add("task-container");
    taskContainer.draggable = true;

    const newTask = document.createElement("div");
    newTask.classList.add("todo-item");
    newTask.textContent = taskText;

    const deleteBtn = document.createElement("button");
    deleteBtn.classList.add("delete-btn");
    deleteBtn.innerHTML = "🗑️";
    deleteBtn.addEventListener("click", function (e) {
        e.stopPropagation();
        taskContainer.remove();
        saveTasks();
        updateSections();
    });

    taskContainer.appendChild(newTask);
    taskContainer.appendChild(deleteBtn);

    taskContainer.addEventListener("dragstart", function (e) {
        e.dataTransfer.effectAllowed = "move";
        taskContainer.style.opacity = "0.5";
    });

    taskContainer.addEventListener("dragend", function (e) {
        taskContainer.style.opacity = "1";
    });

    if (isDone) {
        newTask.classList.add("done");
        taskContainer.classList.add("done-task");
        doneList.appendChild(taskContainer);
    } else {
        taskContainer.classList.remove("done-task");
        todoList.appendChild(taskContainer);
    }

    taskContainer.addEventListener("click", function (e) {
        if (e.target.classList.contains("delete-btn")) return;
        
        if (newTask.classList.contains("done")) {
            newTask.classList.remove("done");
            taskContainer.classList.remove("done-task");
            todoList.appendChild(taskContainer);
        } else {
            if (doneList.children.length >= MAX_DONE_TASKS) {
                doneList.removeChild(doneList.firstChild);
            }
            newTask.classList.add("done");
            taskContainer.classList.add("done-task");
            doneList.appendChild(taskContainer);
        }
        
        saveTasks();
        updateSections();
    });

    saveTasks();
    updateSections();
}

// Drop-Events nur EINMAL auf den Listen registrieren
setupDropZones();

function setupDropZones() {
    [todoList, doneList].forEach(list => {
        list.addEventListener("dragover", function (e) {
            e.preventDefault();
            e.dataTransfer.dropEffect = "move";
            list.classList.add("drag-over");
        });

        list.addEventListener("dragleave", function (e) {
            list.classList.remove("drag-over");
        });

        list.addEventListener("drop", function (e) {
            e.preventDefault();
            list.classList.remove("drag-over");
            
            const draggedElement = document.querySelector(".task-container[style*='opacity: 0.5']");
            
            if (draggedElement) {
                if (list === doneList && doneList.children.length >= MAX_DONE_TASKS) {
                    doneList.removeChild(doneList.firstChild);
                }
                
                const todoItem = draggedElement.querySelector(".todo-item");
                list.appendChild(draggedElement);
                
                if (list === doneList) {
                    todoItem.classList.add("done");
                    draggedElement.classList.add("done-task");
                } else {
                    todoItem.classList.remove("done");
                    draggedElement.classList.remove("done-task");
                }
                
                saveTasks();
                updateSections();
            }
        });
    });
}

function saveTasks() {
    const tasks = [];
    
    todoList.querySelectorAll(".todo-item").forEach(item => {
        tasks.push({ text: item.textContent, done: false });
    });
    
    doneList.querySelectorAll(".todo-item").forEach(item => {
        tasks.push({ text: item.textContent, done: true });
    });
    
    localStorage.setItem("tasks", JSON.stringify(tasks));
}

function loadTasks() {
    const savedTasks = localStorage.getItem("tasks");
    
    if (savedTasks) {
        const tasks = JSON.parse(savedTasks);
        tasks.forEach(task => {
            addTask(task.text, task.done);
        });
    }
}

function updateSections() {
    if (todoList.children.length === 0) {
        taskSection.style.display = "none";
    } else {
        taskSection.style.display = "block";
    }

    if (doneList.children.length === 0) {
        doneSection.style.display = "none";
    } else {
        doneSection.style.display = "block";
    }
}