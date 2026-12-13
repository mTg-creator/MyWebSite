const form = document.getElementById("task-form");
const titleInput = document.getElementById("title");
const dateInput = document.getElementById("date");
const filter = document.getElementById("filter");
const taskList = document.getElementById("task-list");
const error = document.getElementById("error");

const statuses = {
    todo: "В работе",
    done: "Выполнено",
    postponed: "Отложено"
};

let tasks = [];

try {
    const savedTasks = JSON.parse(localStorage.getItem("tasks") || "[]");

    if (Array.isArray(savedTasks)) {
        tasks = savedTasks;
    } else {
        error.textContent = "Не удалось загрузить задачи: неверный формат данных.";
    }
} catch {
    error.textContent = "Не удалось загрузить задачи из хранилища.";
}

function saveTasks(updatedTasks) {
    try {
        localStorage.setItem("tasks", JSON.stringify(updatedTasks));
        tasks = updatedTasks;
        error.textContent = "";
        return true;
    } catch {
        error.textContent = "Не удалось сохранить задачи в браузере.";
        return false;
    }
}

function compareDates(firstDate, secondDate) {
    const first = firstDate.split("-").map(Number);
    const second = secondDate.split("-").map(Number);

    for (let i = 0; i < 3; i++) {
        if (first[i] !== second[i]) {
            return first[i] - second[i];
        }
    }

    return 0;
}

function getToday() {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

function formatDate(date) {
    const [year, month, day] = date.split("-");
    return `${day}.${month}.${year}`;
}

function renderTasks() {
    taskList.replaceChildren();

    const visibleTasks = tasks
        .filter(task => filter.value === "all" || task.status === filter.value)
        .sort((first, second) => compareDates(first.date, second.date));

    if (visibleTasks.length === 0) {
        const message = document.createElement("p");
        message.textContent = "Задач для отображения нет.";
        taskList.append(message);
        return;
    }

    const today = getToday();

    visibleTasks.forEach(task => {
        const taskElement = document.createElement("div");
        taskElement.className = "task";

        if (compareDates(task.date, today) < 0 && task.status !== "done") {
            taskElement.classList.add("overdue");
        }

        const info = document.createElement("div");
        info.className = "task-info";

        const title = document.createElement("span");
        title.className = "task-title";
        title.textContent = task.title;

        const date = document.createElement("span");
        date.textContent = formatDate(task.date);

        info.append(title, date);

        const statusSelect = document.createElement("select");
        statusSelect.setAttribute("aria-label", `Статус задачи: ${task.title}`);

        Object.entries(statuses).forEach(([value, label]) => {
            const option = document.createElement("option");
            option.value = value;
            option.textContent = label;
            statusSelect.append(option);
        });

        statusSelect.value = task.status;

        statusSelect.addEventListener("change", () => {
            const updatedTasks = tasks.map(item => {
                if (item.id === task.id) {
                    return { ...item, status: statusSelect.value };
                }

                return item;
            });

            saveTasks(updatedTasks);
            renderTasks();
        });

        const deleteButton = document.createElement("button");
        deleteButton.type = "button";
        deleteButton.className = "delete-button";
        deleteButton.textContent = "Удалить";

        deleteButton.addEventListener("click", () => {
            const confirmed = confirm(`Удалить задачу «${task.title}»?`);

            if (!confirmed) {
                return;
            }

            const updatedTasks = tasks.filter(item => item.id !== task.id);
            saveTasks(updatedTasks);
            renderTasks();
        });

        taskElement.append(info, statusSelect, deleteButton);
        taskList.append(taskElement);
    });
}

form.addEventListener("submit", event => {
    event.preventDefault();

    const title = titleInput.value.trim();
    const date = dateInput.value;

    if (title.length < 1 || title.length > 100) {
        error.textContent = "Введите название задачи длиной от 1 до 100 символов.";
        return;
    }

    if (!date || !dateInput.validity.valid) {
        error.textContent = "Выберите корректную дату.";
        return;
    }

    let id = Date.now();

    while (tasks.some(task => task.id === id)) {
        id++;
    }

    const newTask = {
        id,
        title,
        date,
        status: "todo"
    };

    if (saveTasks([...tasks, newTask])) {
        form.reset();
        renderTasks();
    }
});

filter.addEventListener("change", renderTasks);

renderTasks();
