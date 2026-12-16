/* =========================================================
   LUME
   SCRIPT PRINCIPAL
   ========================================================= */


/* =========================================================
   CONFIGURAÇÃO
   ========================================================= */

const STORAGE_KEYS = {

    tasks: "lume_tasks",
    appointments: "lume_appointments",
    goals: "lume_goals",
    notes: "lume_notes"

};


/* =========================================================
   FUNÇÕES BÁSICAS
   ========================================================= */

function getData(key) {

    const data = localStorage.getItem(key);

    if (!data) {
        return [];
    }

    try {

        return JSON.parse(data);

    } catch (error) {

        console.error(
            "Erro ao ler dados:",
            error
        );

        return [];

    }

}


function saveData(key, data) {

    localStorage.setItem(
        key,
        JSON.stringify(data)
    );

}


function generateId() {

    return (
        Date.now().toString()
        +
        Math.random()
            .toString(16)
            .slice(2)
    );

}


function escapeHTML(text) {

    const element =
        document.createElement("div");

    element.textContent =
        text || "";

    return element.innerHTML;

}


function getTodayString() {

    const today =
        new Date();

    const year =
        today.getFullYear();

    const month =
        String(
            today.getMonth() + 1
        ).padStart(2, "0");

    const day =
        String(
            today.getDate()
        ).padStart(2, "0");

    return `${year}-${month}-${day}`;

}



function addDaysToDate(dateString, amount) {
    const date = new Date(`${dateString}T12:00:00`);
    date.setDate(date.getDate() + amount);
    return dateKeyFromDate(date);
}


function dateKeyFromDate(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
}


function getRepeatDates(startDate, repeatType, selectedDays = [], interval = 1) {
    if (!repeatType || repeatType === "none") {
        return [startDate];
    }

    const dates = [startDate];
    const start = new Date(`${startDate}T12:00:00`);

    // Limite de um ano para não criar milhares de registros.
    const limit = new Date(start);
    limit.setFullYear(limit.getFullYear() + 1);

    if (repeatType === "daily") {
        for (let i = 1; i <= 365; i++) {
            const date = new Date(start);
            date.setDate(date.getDate() + i);
            if (date > limit) break;
            dates.push(dateKeyFromDate(date));
        }
        return dates;
    }

    if (repeatType === "custom") {
        const step = Math.max(1, Number(interval) || 1);

        for (let i = step; i <= 365; i += step) {
            const date = new Date(start);
            date.setDate(date.getDate() + i);
            if (date > limit) break;
            dates.push(dateKeyFromDate(date));
        }

        return dates;
    }

    if (repeatType === "weekly") {
        const days = [...new Set(selectedDays.map(Number))];

        if (!days.length) {
            return [startDate];
        }

        for (let i = 1; i <= 365; i++) {
            const date = new Date(start);
            date.setDate(date.getDate() + i);
            if (date > limit) break;

            // JS: domingo=0, segunda=1 ... sábado=6
            if (days.includes(date.getDay())) {
                dates.push(dateKeyFromDate(date));
            }
        }

        return dates;
    }

    return [startDate];
}


function formatDate(dateString) {

    if (!dateString) {
        return "";
    }

    const date =
        new Date(
            dateString + "T00:00:00"
        );

    return date.toLocaleDateString(
        "pt-BR"
    );

}


function formatLongDate(date) {

    return date
        .toLocaleDateString(
            "pt-BR",
            {
                weekday: "long",
                day: "numeric",
                month: "long",
                year: "numeric"
            }
        )
        .replace(
            /^./,
            letter => letter.toUpperCase()
        );

}


function getCategoryName(category) {

    const categories = {

        trabalho: "Trabalho",
        estudos: "Estudos",
        pessoal: "Pessoal",
        saude: "Saúde",
        lazer: "Lazer",
        carreira: "Carreira",
        financeiro: "Financeiro",
        outro: "Outros"

    };

    return (
        categories[category]
        ||
        "Outros"
    );

}


function getPriorityName(priority) {

    const priorities = {

        high: "Alta",
        medium: "Média",
        low: "Baixa"

    };

    return (
        priorities[priority]
        ||
        "Média"
    );

}


/* =========================================================
   DADOS
   ========================================================= */

let tasks =
    getData(
        STORAGE_KEYS.tasks
    );


let appointments =
    getData(
        STORAGE_KEYS.appointments
    );


let goals =
    getData(
        STORAGE_KEYS.goals
    );


let notes =
    getData(
        STORAGE_KEYS.notes
    );


/* =========================================================
   SAUDAÇÃO
   ========================================================= */

function updateGreeting() {

    const greeting =
        document.getElementById(
            "greeting"
        );

    const currentDate =
        document.getElementById(
            "current-date"
        );


    if (
        !greeting &&
        !currentDate
    ) {
        return;
    }


    const now =
        new Date();


    const hour =
        now.getHours();


    let message;


    if (hour < 5) {

        message =
            "Boa madrugada";

    } else if (hour < 12) {

        message =
            "Bom dia";

    } else if (hour < 18) {

        message =
            "Boa tarde";

    } else {

        message =
            "Boa noite";

    }


    /*
       Por enquanto o nome é Tamires.
       Depois ele virá do cadastro/login.
    */

    const userName =
        localStorage.getItem(
            "lume_user_name"
        )
        ||
        "Tamires";


    if (greeting) {

        greeting.textContent =
            `${message}, ${userName}!`;

    }


    if (currentDate) {

        currentDate.textContent =
            formatLongDate(now);

    }

}


updateGreeting();


/* =========================================================
   MODAIS
   ========================================================= */

function openModal(id) {

    const modal =
        document.getElementById(id);

    if (!modal) {
        return;
    }

    modal.classList.add("show");

}


function closeModal(id) {

    const modal =
        document.getElementById(id);

    if (!modal) {
        return;
    }

    modal.classList.remove("show");

}


/*
   Botões com data-close
*/

document
    .querySelectorAll("[data-close]")
    .forEach(button => {

        button.addEventListener(
            "click",
            () => {

                closeModal(
                    button.dataset.close
                );

            }
        );

    });


/*
   Clicar fora do modal
*/

document
    .querySelectorAll(".modal-overlay")
    .forEach(overlay => {

        overlay.addEventListener(
            "click",
            event => {

                if (
                    event.target === overlay
                ) {

                    overlay.classList.remove(
                        "show"
                    );

                }

            }
        );

    });


/* =========================================================
   TAREFAS
   ========================================================= */

function createTask(data) {

    if (!data.title || !data.date) {
        return;
    }

    const repeatDates =
        getRepeatDates(
            data.date,
            data.repeatType || "none",
            data.repeatDays || [],
            data.repeatInterval || 1
        );

    const recurrenceId =
        repeatDates.length > 1
            ? generateId()
            : null;

    repeatDates.forEach((date, index) => {

        tasks.push({

            id:
                generateId(),

            title:
                data.title,

            date,

            // Horário de tarefa removido do Diário.
            // Mantemos o campo vazio para compatibilidade
            // com as outras páginas do projeto.
            time: "",

            category:
                data.category || "outro",

            priority:
                data.priority || "medium",

            completed:
                false,

            postponed:
                false,

            postponedCount:
                0,

            recurrenceId,

            recurrenceIndex:
                index,

            repeatType:
                data.repeatType || "none",

            createdAt:
                new Date().toISOString(),

            completedAt:
                null

        });

    });

    saveData(
        STORAGE_KEYS.tasks,
        tasks
    );

    refreshAll();

    return tasks[tasks.length - 1];
}


function toggleTask(id) {

    const task =
        tasks.find(
            item =>
                item.id === id
        );


    if (!task) {
        return;
    }


    task.completed =
        !task.completed;


    if (task.completed) {

        task.completedAt =
            new Date().toISOString();

    } else {

        task.completedAt =
            null;

    }


    saveData(
        STORAGE_KEYS.tasks,
        tasks
    );


    refreshAll();

}


function deleteTask(id) {

    tasks =
        tasks.filter(
            task =>
                task.id !== id
        );


    saveData(
        STORAGE_KEYS.tasks,
        tasks
    );


    refreshAll();

}


function postponeTask(id) {

    const task =
        tasks.find(
            item => item.id === id
        );

    if (!task || task.completed) {
        return;
    }

    task.date =
        addDaysToDate(
            task.date || getTodayString(),
            1
        );

    task.postponed =
        true;

    task.postponedCount =
        Number(task.postponedCount || 0) + 1;

    task.postponedAt =
        new Date().toISOString();

    saveData(
        STORAGE_KEYS.tasks,
        tasks
    );

    refreshAll();
}


/* =========================================================
   FORMULÁRIO DE TAREFA
   ========================================================= */

const taskForm =
    document.getElementById(
        "task-form"
    );


if (taskForm) {

    taskForm.addEventListener(
        "submit",
        event => {

            event.preventDefault();

            const title =
                (document.getElementById("task-title") ||
                 document.getElementById("task-name"))
                ?.value.trim();

            const date =
                document.getElementById("task-date")?.value ||
                getTodayString();

            const category =
                document.getElementById(
                    "task-category"
                )?.value || "outro";

            const priority =
                document.getElementById(
                    "task-priority"
                )?.value || "medium";

            const repeatType =
                document.getElementById(
                    "task-repeat"
                )?.value || "none";

            const repeatDays =
                [...document.querySelectorAll(
                    "#repeat-days input[type='checkbox']:checked"
                )].map(
                    checkbox => Number(checkbox.value)
                );

            const repeatInterval =
                Number(
                    document.getElementById(
                        "task-repeat-interval"
                    )?.value || 1
                );

            if (
                repeatType === "weekly" &&
                repeatDays.length === 0
            ) {
                alert(
                    "Selecione pelo menos um dia da semana para repetir a tarefa."
                );
                return;
            }

            if (
                repeatType === "custom" &&
                (!repeatInterval || repeatInterval < 1)
            ) {
                alert(
                    "Informe um intervalo válido em dias."
                );
                return;
            }

            createTask({

                title,
                date,
                category,
                priority,
                repeatType,
                repeatDays,
                repeatInterval

            });

            taskForm.reset();

            const repeatDaysBox =
                document.getElementById("repeat-days");

            const repeatCustomBox =
                document.getElementById("repeat-custom");

            if (repeatDaysBox) {
                repeatDaysBox.hidden = true;
            }

            if (repeatCustomBox) {
                repeatCustomBox.hidden = true;
            }

            closeModal(
                "task-modal"
            );

        }
    );

}


/* =========================================================
   REPETIÇÃO DA TAREFA
   ========================================================= */

const repeatSelect =
    document.getElementById("task-repeat");

if (repeatSelect) {

    repeatSelect.addEventListener(
        "change",
        () => {

            const days =
                document.getElementById("repeat-days");

            const custom =
                document.getElementById("repeat-custom");

            if (days) {
                days.hidden =
                    repeatSelect.value !== "weekly";
            }

            if (custom) {
                custom.hidden =
                    repeatSelect.value !== "custom";
            }

        }
    );

}


/* =========================================================
   BOTÕES DE ADICIONAR TAREFA
   ========================================================= */

[
    "add-task-button",
    "daily-add-task",
    "weekly-add-task",
    "monthly-add-task"
]
.forEach(id => {

    const button =
        document.getElementById(id);


    if (button) {

        button.addEventListener(
            "click",
            () => {

                const dateInput =
                    document.getElementById(
                        "task-date"
                    );


                /*
                   Quando o botão é usado
                   no Diário, já deixa hoje.
                */

                if (
                    dateInput &&
                    !dateInput.value
                ) {

                    dateInput.value =
                        getTodayString();

                }


                openModal(
                    "task-modal"
                );

            }
        );

    }

});


/* =========================================================
   RENDERIZAÇÃO DAS TAREFAS DO DIÁRIO
   ========================================================= */

function renderTasks() {

    const container =
        document.getElementById(
            "task-list"
        );

    if (!container) {
        return;
    }

    const params =
        new URLSearchParams(
            window.location.search
        );

    const selectedDate =
        params.get("date") ||
        getTodayString();

    const selectedFilter =
        localStorage.getItem(
            "lume_task_filter"
        ) || "all";

    const priorityOrder = {
        high: 0,
        medium: 1,
        low: 2
    };

    const todayTasks =
        tasks
            .filter(task =>
                task.date === selectedDate &&
                (
                    selectedFilter === "all" ||
                    task.priority === selectedFilter
                )
            )
            .sort((a, b) => {

                // Não concluídas sempre ficam acima.
                if (a.completed !== b.completed) {
                    return a.completed ? 1 : -1;
                }

                // Dentro de cada grupo, prioridade.
                const priorityDifference =
                    (priorityOrder[a.priority] ?? 1) -
                    (priorityOrder[b.priority] ?? 1);

                if (priorityDifference !== 0) {
                    return priorityDifference;
                }

                return a.title.localeCompare(
                    b.title,
                    "pt-BR"
                );

            });

    container.innerHTML = "";

    if (todayTasks.length === 0) {

        container.innerHTML = `
            <div class="empty-state">
                <p>Nenhuma tarefa para hoje.</p>
            </div>
        `;

        return;
    }

    todayTasks.forEach(task => {

        const item =
            document.createElement("div");

        item.className =
            `task-item ${
                task.completed
                    ? "task-completed"
                    : ""
            } ${
                task.postponedCount > 1
                    ? "task-postponed-attention"
                    : ""
            }`;

        const categoryClass =
            `task-category-${task.category || "outro"}`;

        item.innerHTML = `

            <button
                class="task-checkbox ${
                    task.completed
                        ? "checked"
                        : ""
                }"
                data-task-id="${task.id}"
                type="button"
                aria-label="${
                    task.completed
                        ? "Marcar tarefa como pendente"
                        : "Concluir tarefa"
                }">

                ${
                    task.completed
                        ? "✓"
                        : ""
                }

            </button>


            <div class="task-info">

                <strong class="${
                    task.completed
                        ? "completed-task"
                        : ""
                }">

                    ${escapeHTML(task.title)}

                </strong>


                <span
                    class="${categoryClass} task-category-label">

                    ${getCategoryName(task.category)}

                </span>

            </div>


            <span
                class="priority ${task.priority}">

                ${getPriorityName(task.priority)}

            </span>


            ${
                !task.completed
                    ? `
                        <button
                            class="task-action postpone"
                            data-postpone-task="${task.id}"
                            type="button"
                            title="Adiar para amanhã">

                            Adiar

                        </button>
                      `
                    : ""
            }


            <button
                class="task-action delete"
                data-delete-task="${task.id}"
                type="button"
                title="Excluir tarefa">

                Excluir

            </button>

        `;

        container.appendChild(item);

    });


    container
        .querySelectorAll("[data-task-id]")
        .forEach(button => {

            button.addEventListener(
                "click",
                () => {

                    toggleTask(
                        button.dataset.taskId
                    );

                }
            );

        });


    container
        .querySelectorAll("[data-postpone-task]")
        .forEach(button => {

            button.addEventListener(
                "click",
                () => {

                    postponeTask(
                        button.dataset.postponeTask
                    );

                }
            );

        });


    container
        .querySelectorAll("[data-delete-task]")
        .forEach(button => {

            button.addEventListener(
                "click",
                () => {

                    deleteTask(
                        button.dataset.deleteTask
                    );

                }
            );

        });

}


/* =========================================================
   PROGRESSO DO DIA
   ========================================================= */

function updateDailyProgress() {

    const params = new URLSearchParams(window.location.search);
    const selectedDate = params.get("date");
    const today = selectedDate || getTodayString();


    const todayTasks =
        tasks.filter(
            task =>
                task.date === today
        );


    const completed =
        todayTasks.filter(
            task =>
                task.completed
        ).length;


    const total =
        todayTasks.length;


    const percentage =
        total === 0
            ? 0
            :
            Math.round(
                (
                    completed /
                    total
                ) * 100
            );


    const progress =
        document.getElementById(
            "daily-progress"
        );


    const text =
        document.getElementById(
            "task-progress-text"
        );


    const percent =
        document.getElementById(
            "progress-percent"
        );


    if (progress) {

        progress.style.width =
            `${percentage}%`;

    }


    if (text) {

        text.textContent =
            `${completed}/${total} tarefas concluídas`;

    }


    if (percent) {

        percent.textContent =
            `${percentage}%`;

    }

}


/* =========================================================
   COMPROMISSOS
   ========================================================= */

function createAppointment(data) {

    if (!data.title || !data.date || !data.time) {
        return;
    }

    appointments.push({

        id: generateId(),

        title: data.title,

        date: data.date,

        time: data.time,

        end: data.end || "",

        category: data.category || "outro",

        location: data.location || "",

        completed: false,

        createdAt: new Date().toISOString()

    });

    saveData(STORAGE_KEYS.appointments, appointments);
    refreshAll();

}


function deleteAppointment(id) {

    appointments =
        appointments.filter(
            appointment =>
                appointment.id !== id
        );


    saveData(
        STORAGE_KEYS.appointments,
        appointments
    );


    refreshAll();

}


/* =========================================================
   FORMULÁRIO DE COMPROMISSO
   ========================================================= */

const appointmentForm =
    document.getElementById(
        "appointment-form"
    );


if (appointmentForm) {

    appointmentForm.addEventListener(
        "submit",
        event => {

            event.preventDefault();


            createAppointment({

                title:
                    (document.getElementById("appointment-title") || document.getElementById("appointment-name"))?.value.trim(),

                date:
                    document.getElementById("appointment-date")?.value || getTodayString(),

                time:
                    document.getElementById("appointment-time")?.value || document.getElementById("appointment-start")?.value,

                end:
                    document.getElementById("appointment-end")?.value || "",

                category:
                    document.getElementById(
                        "appointment-category"
                    )?.value || "outro",

                location:
                    document.getElementById(
                        "appointment-location"
                    )?.value.trim() || ""

            });


            appointmentForm.reset();


            closeModal(
                "appointment-modal"
            );

        }
    );

}


/* =========================================================
   BOTÕES DE COMPROMISSO
   ========================================================= */

[
    "add-appointment-button",
    "daily-add-appointment",
    "weekly-add-appointment",
    "monthly-add-appointment"
]
.forEach(id => {

    const button =
        document.getElementById(id);


    if (button) {

        button.addEventListener(
            "click",
            () => {

                const dateInput =
                    document.getElementById(
                        "appointment-date"
                    );


                if (
                    dateInput &&
                    !dateInput.value
                ) {

                    dateInput.value =
                        getTodayString();

                }


                openModal(
                    "appointment-modal"
                );

            }
        );

    }

});


/* =========================================================
   RENDERIZAÇÃO DOS COMPROMISSOS
   ========================================================= */

function renderAppointments() {

    const agendaContainer =
        document.getElementById("agenda-list");

    const listContainer =
        document.getElementById("appointment-list");

    const selectedDate =
        new URLSearchParams(
            window.location.search
        ).get("date") ||
        getTodayString();

    const dayAppointments =
        appointments
            .filter(
                appointment =>
                    appointment.date === selectedDate
            )
            .sort(
                (a, b) =>
                    (a.time || "99:99")
                        .localeCompare(
                            b.time || "99:99"
                        )
            );

    if (agendaContainer) {

        renderAgendaTimeline(
            dayAppointments
        );

        updateNextAppointment();

        return;
    }

    if (!listContainer) {
        return;
    }

    listContainer.innerHTML = "";

    if (dayAppointments.length === 0) {

        listContainer.innerHTML = `
            <div class="empty-state">
                <p>Nenhum compromisso para hoje.</p>
            </div>
        `;

        return;
    }

    dayAppointments.forEach(appointment => {

        const item =
            document.createElement("div");

        item.className =
            `agenda-item appointment-${appointment.category || "outro"}`;

        item.innerHTML = `
            <span class="agenda-time">
                ${escapeHTML(appointment.time)}
            </span>

            <span class="agenda-dot"></span>

            <div class="agenda-info">
                <strong>
                    ${escapeHTML(appointment.title)}
                </strong>

                <span>
                    ${escapeHTML(
                        appointment.location || ""
                    )}
                </span>
            </div>

            <button
                type="button"
                class="appointment-delete"
                data-delete-appointment="${appointment.id}"
                title="Excluir compromisso">

                Excluir

            </button>
        `;

        listContainer.appendChild(item);
    });

    listContainer
        .querySelectorAll(
            "[data-delete-appointment]"
        )
        .forEach(button => {

            button.addEventListener(
                "click",
                () => {

                    deleteAppointment(
                        button.dataset.deleteAppointment
                    );

                }
            );

        });

}


/* =========================================================
   AGENDA — TIMELINE DINÂMICA
   ========================================================= */

function renderAgendaTimeline(dayAppointments) {

    const container =
        document.getElementById("agenda-list");

    if (!container) {
        return;
    }

    const timeline =
        document.createElement("div");

    timeline.className =
        "agenda-timeline";

    const now =
        new Date();

    const currentHour =
        now.getHours();

    /*
       O dia inteiro continua disponível.
       O scroll abre no horário atual.
       O bloco da hora atual fica destacado.
    */

    for (
        let hour = 0;
        hour < 24;
        hour++
    ) {

        const row =
            document.createElement("div");

        row.className =
            "agenda-hour";

        if (
            hour === currentHour
        ) {

            row.classList.add(
                "current-hour"
            );

        }

        const label =
            document.createElement("span");

        label.className =
            "agenda-hour-label";

        label.textContent =
            `${String(hour).padStart(2, "0")}:00`;

        const line =
            document.createElement("span");

        line.className =
            "agenda-hour-line";

        row.appendChild(label);
        row.appendChild(line);

        timeline.appendChild(row);

    }


    dayAppointments.forEach(
        appointment => {

            if (!appointment.time) {
                return;
            }

            const [
                startHour,
                startMinute
            ] =
                appointment.time
                    .split(":")
                    .map(Number);

            let endHour =
                startHour + 1;

            let endMinute =
                startMinute;

            if (
                appointment.end
            ) {

                [
                    endHour,
                    endMinute
                ] =
                    appointment.end
                        .split(":")
                        .map(Number);

            }

            const startMinutes =
                startHour * 60 +
                startMinute;

            let endMinutes =
                endHour * 60 +
                endMinute;

            if (
                endMinutes <=
                startMinutes
            ) {

                endMinutes =
                    startMinutes + 60;

            }

            const event =
                document.createElement(
                    "div"
                );

            event.className =
                `agenda-event ${
                    appointment.category ||
                    "outro"
                }`;

            event.style.top =
                `${
                    (startMinutes / 60) * 48 + 5
                }px`;

            event.style.height =
                `${Math.max(
                    (
                        (endMinutes -
                         startMinutes) /
                        60
                    ) * 48 - 5,
                    42
                )}px`;

            const title =
                document.createElement(
                    "strong"
                );

            title.textContent =
                appointment.title ||
                "Compromisso";

            const details =
                document.createElement(
                    "span"
                );

            details.textContent =
                appointment.end
                    ? `${appointment.time} – ${appointment.end}${
                        appointment.location
                            ? ` • ${appointment.location}`
                            : ""
                      }`
                    : `${appointment.time}${
                        appointment.location
                            ? ` • ${appointment.location}`
                            : ""
                      }`;

            const deleteButton =
                document.createElement(
                    "button"
                );

            deleteButton.type =
                "button";

            deleteButton.className =
                "appointment-event-delete";

            deleteButton.textContent =
                "Excluir";

            deleteButton.title =
                "Excluir compromisso";

            deleteButton.dataset.deleteAppointment =
                appointment.id;

            event.appendChild(title);
            event.appendChild(details);
            event.appendChild(deleteButton);

            timeline.appendChild(event);

        }
    );


    container.replaceChildren(
        timeline
    );

    timeline
        .querySelectorAll(
            "[data-delete-appointment]"
        )
        .forEach(button => {

            button.addEventListener(
                "click",
                event => {

                    event.stopPropagation();

                    deleteAppointment(
                        button.dataset.deleteAppointment
                    );

                }
            );

        });


    container.scrollTop =
        currentHour * 48;

}


/* =========================================================
   PRÓXIMO COMPROMISSO
   ========================================================= */

function updateNextAppointment() {

    const title =
        document.getElementById(
            "next-appointment-title"
        );

    const time =
        document.getElementById(
            "next-appointment-time"
        );

    if (!title || !time) {
        return;
    }

    const now =
        new Date();

    const today =
        getTodayString();

    const nowMinutes =
        now.getHours() * 60 +
        now.getMinutes();

    const upcoming =
        appointments
            .filter(appointment => {

                if (
                    !appointment.date ||
                    !appointment.time
                ) {
                    return false;
                }

                if (
                    appointment.date >
                    today
                ) {
                    return true;
                }

                if (
                    appointment.date <
                    today
                ) {
                    return false;
                }

                const [
                    hour,
                    minute
                ] =
                    appointment.time
                        .split(":")
                        .map(Number);

                return (
                    hour * 60 +
                    minute >
                    nowMinutes
                );

            })
            .sort((a, b) => {

                const dateA =
                    `${a.date}T${a.time}`;

                const dateB =
                    `${b.date}T${b.time}`;

                return (
                    dateA.localeCompare(
                        dateB
                    )
                );

            })[0];

    if (!upcoming) {

        title.textContent =
            "Nenhum compromisso";

        time.textContent =
            "—";

        return;
    }

    title.textContent =
        upcoming.title;

    time.textContent =
        upcoming.date === today
            ? upcoming.time
            : `${formatDate(upcoming.date)} • ${upcoming.time}`;

}


/* =========================================================
   METAS
   ========================================================= */

function createGoal(data) {

    if (
        !data.name ||
        !data.target
    ) {
        return;
    }


    goals.push({

        id:
            generateId(),

        name:
            data.name,

        category:
            data.category || "pessoal",

        target:
            Number(data.target),

        current:
            0,

        unit:
            data.unit || "",

        deadline:
            data.deadline || "",

        motivation:
            data.motivation || "",

        history:
            [],

        createdAt:
            new Date().toISOString()

    });


    saveData(
        STORAGE_KEYS.goals,
        goals
    );


    refreshAll();

}


function deleteGoal(id) {

    const confirmed =
        confirm(
            "Deseja realmente excluir esta meta?"
        );


    if (!confirmed) {
        return;
    }


    goals =
        goals.filter(
            goal =>
                goal.id !== id
        );


    saveData(
        STORAGE_KEYS.goals,
        goals
    );


    renderGoals();

}


/* =========================================================
   RENDERIZAÇÃO DAS METAS
   ========================================================= */

function renderGoals() {

    const container =
        document.getElementById(
            "goals-page-list"
        );


    if (!container) {
        return;
    }


    container.innerHTML = "";


    if (goals.length === 0) {

        container.innerHTML = `

            <div class="goals-empty-state">

                <div class="empty-goal-icon">
                    ◎
                </div>

                <h3>
                    Você ainda não possui metas
                </h3>

                <p>
                    Crie sua primeira meta e acompanhe seu progresso.
                </p>

                <button
                    class="empty-add-goal"
                    id="empty-add-goal">

                    + Adicionar meta

                </button>

            </div>

        `;


        const button =
            document.getElementById(
                "empty-add-goal"
            );


        if (button) {

            button.addEventListener(
                "click",
                () =>
                    openModal(
                        "goal-modal"
                    )
            );

        }


        return;

    }


    goals.forEach(goal => {

        const percentage =
            goal.target > 0
                ?
                Math.min(
                    100,
                    Math.round(
                        (
                            goal.current /
                            goal.target
                        ) * 100
                    )
                )
                :
                0;


        const card =
            document.createElement(
                "article"
            );


        card.className =
            "goal-page-card";


        card.innerHTML = `

            <div class="goal-card-top">


                <div
                    class="goal-category-icon ${goal.category}">

                    ◎

                </div>


                <div>

                    <span
                        class="goal-category ${goal.category}">

                        ${getCategoryName(
                            goal.category
                        )}

                    </span>


                    <h3
                        class="goal-card-title">

                        ${escapeHTML(
                            goal.name
                        )}

                    </h3>


                    <span
                        class="goal-deadline">

                        ${
                            goal.deadline
                                ? `Prazo: ${formatDate(
                                    goal.deadline
                                )}`
                                : "Sem prazo definido"
                        }

                    </span>

                </div>


                <button
                    class="goal-menu"
                    data-delete-goal="${goal.id}">

                    ⋮

                </button>

            </div>



            <div class="goal-progress-section">


                <div class="goal-progress-header">

                    <span
                        class="goal-progress-value">

                        ${goal.current}
                        ${escapeHTML(
                            goal.unit
                        )}

                        de

                        ${goal.target}
                        ${escapeHTML(
                            goal.unit
                        )}

                    </span>


                    <span
                        class="goal-progress-percent">

                        ${percentage}%

                    </span>

                </div>


                <div class="goal-progress-track">

                    <div
                        class="goal-progress-fill"
                        style="width: ${percentage}%">

                    </div>

                </div>

            </div>



            <div class="goal-middle">


                <div>

                    <span
                        class="goal-motivation-title">

                        Minha motivação

                    </span>


                    <p
                        class="goal-motivation">

                        ${
                            escapeHTML(
                                goal.motivation
                                ||
                                "Nenhuma motivação adicionada."
                            )
                        }

                    </p>

                </div>


                <button
                    class="history-button"
                    data-history-goal="${goal.id}">

                    Ver histórico

                </button>

            </div>



            <div class="goal-card-actions">


                <button
                    class="goal-action add-progress"
                    data-add-progress="${goal.id}">

                    + Adicionar progresso

                </button>


                <div
                    class="goal-actions-right">


                    <button
                        class="goal-action"
                        data-edit-goal="${goal.id}">

                        Editar

                    </button>


                    <button
                        class="goal-action delete"
                        data-delete-goal="${goal.id}">

                        Excluir

                    </button>

                </div>

            </div>

        `;


        container.appendChild(card);

    });


    addGoalListeners();

}


function addGoalListeners() {

    document
        .querySelectorAll(
            "[data-delete-goal]"
        )
        .forEach(button => {

            button.addEventListener(
                "click",
                () => {

                    deleteGoal(
                        button.dataset.deleteGoal
                    );

                }
            );

        });


    document
        .querySelectorAll(
            "[data-add-progress]"
        )
        .forEach(button => {

            button.addEventListener(
                "click",
                () => {

                    addGoalProgress(
                        button.dataset.addProgress
                    );

                }
            );

        });


    document
        .querySelectorAll(
            "[data-history-goal]"
        )
        .forEach(button => {

            button.addEventListener(
                "click",
                () => {

                    showGoalHistory(
                        button.dataset.historyGoal
                    );

                }
            );

        });

}


/* =========================================================
   METAS RESUMIDAS — DIÁRIO
   ========================================================= */
function renderDailyGoals() {
    const container = document.getElementById("goals-list");
    if (!container) return;
    if (!goals.length) { container.innerHTML = `<div class="empty-state">Nenhuma meta cadastrada.</div>`; return; }
    container.innerHTML = goals.slice(0,3).map(goal => {
        const progress = goal.target > 0 ? Math.min(100, Math.round((Number(goal.current||0)/Number(goal.target))*100)) : 0;
        return `<div class="daily-goal-item"><div class="daily-goal-title"><strong>${escapeHTML(goal.name)}</strong><span>${progress}%</span></div><div class="daily-goal-track"><div style="width:${progress}%"></div></div></div>`;
    }).join("");
}


/* =========================================================
   FORMULÁRIO DE META
   ========================================================= */

const goalForm =
    document.getElementById(
        "goal-form"
    );


if (goalForm) {

    goalForm.addEventListener(
        "submit",
        event => {

            event.preventDefault();


            createGoal({

                name:
                    document.getElementById(
                        "goal-name"
                    )?.value.trim(),

                category:
                    document.getElementById(
                        "goal-category"
                    )?.value || "pessoal",

                target:
                    document.getElementById(
                        "goal-target"
                    )?.value,

                unit:
                    document.getElementById(
                        "goal-unit"
                    )?.value.trim(),

                deadline:
                    document.getElementById(
                        "goal-deadline"
                    )?.value,

                motivation:
                    document.getElementById(
                        "goal-motivation"
                    )?.value.trim()

            });


            goalForm.reset();


            closeModal(
                "goal-modal"
            );

        }
    );

}


/* =========================================================
   BOTÃO NOVA META
   ========================================================= */

[
    "add-goal-button",
    "empty-add-goal"
]
.forEach(id => {

    const button =
        document.getElementById(id);


    if (button) {

        button.addEventListener(
            "click",
            () =>
                openModal(
                    "goal-modal"
                )
        );

    }

});


/* =========================================================
   PROGRESSO DA META
   ========================================================= */

let selectedGoalId =
    null;


function addGoalProgress(id) {

    selectedGoalId =
        id;


    const valueInput =
        document.getElementById(
            "progress-value"
        );


    const descriptionInput =
        document.getElementById(
            "progress-description"
        );


    if (valueInput) {

        valueInput.value = "";

    }


    if (descriptionInput) {

        descriptionInput.value = "";

    }


    openModal(
        "progress-modal"
    );

}


/* =========================================================
   FORMULÁRIO DE PROGRESSO
   ========================================================= */

const progressForm =
    document.getElementById(
        "progress-form"
    );


if (progressForm) {

    progressForm.addEventListener(
        "submit",
        event => {

            event.preventDefault();


            const goal =
                goals.find(
                    item =>
                        item.id ===
                        selectedGoalId
                );


            if (!goal) {
                return;
            }


            const value =
                Number(
                    document.getElementById(
                        "progress-value"
                    )?.value
                );


            const description =
                document.getElementById(
                    "progress-description"
                )?.value.trim()
                || "";


            if (
                !value ||
                value <= 0
            ) {

                return;

            }


            if (!goal.history) {

                goal.history = [];

            }


            goal.current =
                Math.min(
                    goal.target,
                    goal.current + value
                );


            goal.history.push({

                id:
                    generateId(),

                value:
                    value,

                description:
                    description,

                date:
                    new Date().toISOString()

            });


            saveData(
                STORAGE_KEYS.goals,
                goals
            );


            renderGoals();


            closeModal(
                "progress-modal"
            );


            selectedGoalId =
                null;

        }
    );

}


/* =========================================================
   HISTÓRICO DA META
   ========================================================= */

function showGoalHistory(id) {

    const goal =
        goals.find(
            item =>
                item.id === id
        );


    if (!goal) {
        return;
    }


    if (
        !goal.history ||
        goal.history.length === 0
    ) {

        alert(
            "Ainda não há registros de progresso para esta meta."
        );

        return;

    }


    const history =
        goal.history
            .map(item => {

                const date =
                    new Date(
                        item.date
                    ).toLocaleDateString(
                        "pt-BR"
                    );


                return `${date} — +${item.value} ${goal.unit || ""}${
                    item.description
                        ? `\n${item.description}`
                        : ""
                }`;

            })
            .join(
                "\n\n"
            );


    alert(
        `Histórico — ${goal.name}\n\n${history}`
    );

}


/* =========================================================
   NOTA RÁPIDA E FILTRO — DIÁRIO
   ========================================================= */
const quickNote = document.getElementById("quick-note");
const quickNoteSave = document.getElementById("quick-note-save");
if (quickNote) quickNote.value = localStorage.getItem("lume_quick_note") || "";
if (quickNoteSave && quickNote) quickNoteSave.addEventListener("click", () => {
    localStorage.setItem("lume_quick_note", quickNote.value.trim());
    quickNoteSave.textContent = "Salvo";
    setTimeout(() => quickNoteSave.textContent = "Salvar nota", 1200);
});

const filterButton = document.getElementById("filter-button");
const filterMenu = document.getElementById("task-filter-menu");
if (filterButton && filterMenu) {
    filterButton.addEventListener("click", event => {
        event.stopPropagation();
        filterMenu.hidden = !filterMenu.hidden;
        filterButton.setAttribute("aria-expanded", String(!filterMenu.hidden));
    });
    filterMenu.querySelectorAll("[data-filter]").forEach(option => option.addEventListener("click", () => {
        localStorage.setItem("lume_task_filter", option.dataset.filter);
        renderTasks();
        filterMenu.hidden = true;
        filterButton.setAttribute("aria-expanded", "false");
    }));
    document.addEventListener("click", () => { filterMenu.hidden = true; filterButton.setAttribute("aria-expanded", "false"); });
}


/* =========================================================
   NOTAS
   ========================================================= */

function createNote(data) {

    if (!data.title) {
        return;
    }


    notes.unshift({

        id:
            generateId(),

        title:
            data.title,

        content:
            data.content || "",

        emoji:
            "",

        createdAt:
            new Date().toISOString(),

        updatedAt:
            new Date().toISOString()

    });


    saveData(
        STORAGE_KEYS.notes,
        notes
    );


    renderNotes();

}


function deleteNote(id) {

    notes =
        notes.filter(
            note =>
                note.id !== id
        );


    saveData(
        STORAGE_KEYS.notes,
        notes
    );


    renderNotes();

}


/* =========================================================
   RENDERIZAÇÃO DAS NOTAS
   ========================================================= */

function renderNotes(search = "") {

    const container =
        document.getElementById(
            "notes-list"
        );


    if (!container) {
        return;
    }


    const term =
        search
            .trim()
            .toLowerCase();


    const filteredNotes =
        notes.filter(note => {

            if (!term) {
                return true;
            }


            return (

                note.title
                    .toLowerCase()
                    .includes(term)

                ||

                note.content
                    .toLowerCase()
                    .includes(term)

            );

        });


    container.innerHTML = "";


    if (
        filteredNotes.length === 0
    ) {

        container.innerHTML = `

            <div class="notes-empty-state">

                <div class="empty-note-icon">
                    ▤
                </div>

                <h3>
                    ${
                        term
                            ? "Nenhuma nota encontrada"
                            : "Você ainda não possui notas"
                    }
                </h3>

                <p>
                    ${
                        term
                            ? "Tente pesquisar por outro termo."
                            : "Crie uma nota para começar."
                    }
                </p>

                ${
                    !term
                        ?
                        `
                        <button
                            class="empty-add-note"
                            id="empty-add-note">

                            + Nova nota

                        </button>
                        `
                        :
                        ""
                }

            </div>

        `;


        const button =
            document.getElementById(
                "empty-add-note"
            );


        if (button) {

            button.addEventListener(
                "click",
                () =>
                    openModal(
                        "note-modal"
                    )
            );

        }


    } else {

        filteredNotes.forEach(note => {

            const card =
                document.createElement(
                    "article"
                );


            card.className =
                "note-card";


            card.innerHTML = `

                <div
                    class="note-card-header">

                    <h3
                        class="note-card-title">

                        ${escapeHTML(
                            note.title
                        )}

                    </h3>


                    ${
                        note.emoji
                            ?
                            `
                            <span
                                class="note-card-emoji">

                                ${escapeHTML(
                                    note.emoji
                                )}

                            </span>
                            `
                            :
                            ""
                    }

                </div>


                <p
                    class="note-card-content">

                    ${escapeHTML(
                        note.content
                    )}

                </p>


                <div
                    class="note-card-footer">


                    <span
                        class="note-date">

                        ${new Date(
                            note.updatedAt
                        ).toLocaleDateString(
                            "pt-BR"
                        )}

                    </span>


                    <button
                        class="note-action"
                        data-delete-note="${note.id}">

                        Excluir

                    </button>

                </div>

            `;


            container.appendChild(card);

        });


        document
            .querySelectorAll(
                "[data-delete-note]"
            )
            .forEach(button => {

                button.addEventListener(
                    "click",
                    () => {

                        deleteNote(
                            button.dataset.deleteNote
                        );

                    }
                );

            });

    }


    updateNotesCount(
        filteredNotes.length
    );

}


/* =========================================================
   CONTADOR DE NOTAS
   ========================================================= */

function updateNotesCount(count) {

    const element =
        document.getElementById(
            "notes-count"
        );


    if (!element) {
        return;
    }


    element.textContent =
        `${count} ${
            count === 1
                ? "nota"
                : "notas"
        }`;

}


/* =========================================================
   BOTÃO NOVA NOTA
   ========================================================= */
const addNoteButton = document.getElementById("add-note-button");
if (addNoteButton) {
    addNoteButton.addEventListener("click", () => {
        openModal("note-modal");
    });
}


/* =========================================================
   FORMULÁRIO DE NOTA
   ========================================================= */

const noteForm =
    document.getElementById(
        "note-form"
    );


if (noteForm) {

    noteForm.addEventListener(
        "submit",
        event => {

            event.preventDefault();


            createNote({

                title:
                    document.getElementById(
                        "note-title"
                    )?.value.trim(),

                content:
                    document.getElementById(
                        "note-content"
                    )?.value.trim(),

                emoji:
                    document.getElementById(
                        "note-emoji"
                    )?.value || ""

            });


            noteForm.reset();


            closeModal(
                "note-modal"
            );

        }
    );

}


/* =========================================================
   PESQUISA DE NOTAS
   ========================================================= */

const noteSearch =
    document.getElementById(
        "note-search"
    );


if (noteSearch) {

    noteSearch.addEventListener(
        "input",
        () => {

            renderNotes(
                noteSearch.value
            );

        }
    );

}


/* =========================================================
   CALENDÁRIO MENSAL
   ========================================================= */

let currentCalendarDate =
    new Date();


function renderCalendar() {

    const grid =
        document.getElementById(
            "calendar-grid"
        );


    const monthTitle =
        document.getElementById(
            "calendar-month"
        );


    if (
        !grid ||
        !monthTitle
    ) {
        return;
    }


    const year =
        currentCalendarDate
            .getFullYear();


    const month =
        currentCalendarDate
            .getMonth();


    const firstDay =
        new Date(
            year,
            month,
            1
        ).getDay();


    const lastDay =
        new Date(
            year,
            month + 1,
            0
        ).getDate();


    const previousMonthLastDay =
        new Date(
            year,
            month,
            0
        ).getDate();


    const monthName =
        currentCalendarDate
            .toLocaleDateString(
                "pt-BR",
                {
                    month: "long",
                    year: "numeric"
                }
            );


    monthTitle.textContent =
        monthName
            .charAt(0)
            .toUpperCase()
        +
        monthName.slice(1);


    grid.innerHTML = "";


    /*
       Dias anteriores
    */

    for (
        let i = firstDay - 1;
        i >= 0;
        i--
    ) {

        createCalendarDay(
            grid,
            previousMonthLastDay - i,
            true,
            null
        );

    }


    /*
       Dias do mês atual
    */

    for (
        let day = 1;
        day <= lastDay;
        day++
    ) {

        const date =
            `${year}-${String(
                month + 1
            ).padStart(2, "0")}-${String(
                day
            ).padStart(2, "0")}`;


        createCalendarDay(
            grid,
            day,
            false,
            date
        );

    }


    /*
       Dias seguintes
    */

    const totalCells =
        firstDay + lastDay;


    const remaining =
        totalCells % 7 === 0
            ? 0
            :
            7 -
            (
                totalCells % 7
            );


    for (
        let day = 1;
        day <= remaining;
        day++
    ) {

        createCalendarDay(
            grid,
            day,
            true,
            null
        );

    }

}


function createCalendarDay(grid, day, otherMonth, date) {
    const element = document.createElement("div");
    element.className = "calendar-day";
    if (otherMonth) element.classList.add("other-month");
    if (date === getTodayString()) element.classList.add("today");
    const dayTasks = date ? tasks.filter(task => task.date === date) : [];
    const dayAppointments = date ? appointments.filter(item => item.date === date) : [];
    element.innerHTML = `
        <span class="day-number">${day}</span>
        <div class="calendar-summary">
            ${dayTasks.length ? `<button type="button" class="calendar-summary-line calendar-task-line" data-calendar-details="${date}"><span class="calendar-task-dot"></span><strong>${dayTasks.length} ${dayTasks.length===1?"tarefa":"tarefas"}</strong></button>` : ""}
            ${dayAppointments.length ? `<button type="button" class="calendar-summary-line calendar-appointment-line" data-calendar-details="${date}"><span class="calendar-appointment-dot"></span><strong>${dayAppointments.length} ${dayAppointments.length===1?"compromisso":"compromissos"}</strong></button>` : ""}
        </div>`;
    if (date) element.addEventListener("click", event => { if (!event.target.closest("button")) openDayDetailsModal("monthly-details-modal", date); });
    grid.appendChild(element);
}

/* =========================================================
   CONTROLES DO CALENDÁRIO
   ========================================================= */

const previousMonth =
    document.getElementById(
        "previous-month"
    );


const nextMonth =
    document.getElementById(
        "next-month"
    );


if (previousMonth) {

    previousMonth.addEventListener(
        "click",
        () => {

            currentCalendarDate
                .setMonth(
                    currentCalendarDate
                        .getMonth() - 1
                );


            renderCalendar();

        }
    );

}


if (nextMonth) {

    nextMonth.addEventListener(
        "click",
        () => {

            currentCalendarDate
                .setMonth(
                    currentCalendarDate
                        .getMonth() + 1
                );


            renderCalendar();

        }
    );

}


renderCalendar();

document.addEventListener("click", event => { const line=event.target.closest("[data-calendar-details]"); if(line){ event.stopPropagation(); openDayDetailsModal("monthly-details-modal",line.dataset.calendarDetails); } });


/* =========================================================
   RELATÓRIO
   ========================================================= */


/*
   Apenas tarefas realmente atrasadas.

   Exemplo:
   tarefa vence amanhã → NÃO aparece.

   tarefa venceu ontem e continua pendente
   → aparece.
*/

function getOverdueTasks() {

    const today =
        getTodayString();


    return tasks.filter(
        task =>
            !task.completed &&
            task.date &&
            task.date < today
    );

}


function getCompletedTasks() {

    return tasks.filter(
        task =>
            task.completed
    );

}


function getPendingTasks() {

    return tasks.filter(
        task =>
            !task.completed
    );

}


function calculateCompletionRate() {

    if (tasks.length === 0) {
        return 0;
    }


    return Math.round(
        (
            getCompletedTasks().length /
            tasks.length
        ) * 100
    );

}


/* =========================================================
   PRODUTIVIDADE POR DIA
   ========================================================= */

function getProductivityByDay() {

    const days = {

        0: {
            name: "Domingo",
            count: 0
        },

        1: {
            name: "Segunda",
            count: 0
        },

        2: {
            name: "Terça",
            count: 0
        },

        3: {
            name: "Quarta",
            count: 0
        },

        4: {
            name: "Quinta",
            count: 0
        },

        5: {
            name: "Sexta",
            count: 0
        },

        6: {
            name: "Sábado",
            count: 0
        }

    };


    getCompletedTasks()
        .forEach(task => {

            if (!task.completedAt) {
                return;
            }


            const date =
                new Date(
                    task.completedAt
                );


            const day =
                date.getDay();


            days[day].count++;

        });


    return Object.values(
        days
    );

}


function updateProductivitySummary() {

    const data =
        getProductivityByDay();


    const bestDay =
        document.getElementById(
            "best-day"
        );


    const worstDay =
        document.getElementById(
            "worst-day"
        );


    const bestCount =
        document.getElementById(
            "best-day-count"
        );


    const worstCount =
        document.getElementById(
            "worst-day-count"
        );


    if (
        data.every(
            day =>
                day.count === 0
        )
    ) {

        if (bestDay) {
            bestDay.textContent = "—";
        }

        if (worstDay) {
            worstDay.textContent = "—";
        }

        if (bestCount) {
            bestCount.textContent = "";
        }

        if (worstCount) {
            worstCount.textContent = "";
        }

        return;

    }


    const best =
        [...data]
            .sort(
                (a, b) =>
                    b.count - a.count
            )[0];


    const worst =
        [...data]
            .sort(
                (a, b) =>
                    a.count - b.count
            )[0];


    if (bestDay) {

        bestDay.textContent =
            best.name;

    }


    if (bestCount) {

        bestCount.textContent =
            `${best.count} ${
                best.count === 1
                    ? "tarefa"
                    : "tarefas"
            } concluídas`;

    }


    if (worstDay) {

        worstDay.textContent =
            worst.name;

    }


    if (worstCount) {

        worstCount.textContent =
            `${worst.count} ${
                worst.count === 1
                    ? "tarefa"
                    : "tarefas"
            } concluídas`;

    }

}


/* =========================================================
   INDICADORES DO RELATÓRIO
   ========================================================= */

function updateReportKPIs() {

    const completed =
        getCompletedTasks().length;


    const pending =
        getPendingTasks().length;


    const rate =
        calculateCompletionRate();


    const reportAppointments =
        appointments.length;


    const completedElement =
        document.getElementById(
            "report-completed"
        );


    const pendingElement =
        document.getElementById(
            "report-pending"
        );


    const rateElement =
        document.getElementById(
            "report-completion-rate"
        );


    const appointmentsElement =
        document.getElementById(
            "report-appointments"
        );


    if (completedElement) {

        completedElement.textContent =
            completed;

    }


    if (pendingElement) {

        pendingElement.textContent =
            pending;

    }


    if (rateElement) {

        rateElement.textContent =
            `${rate}%`;

    }


    if (appointmentsElement) {

        appointmentsElement.textContent =
            reportAppointments;

    }

}


/* =========================================================
   GRÁFICO DE PRODUTIVIDADE
   ========================================================= */

function renderProductivityChart() {

    const container =
        document.getElementById(
            "productivity-chart"
        );


    if (!container) {
        return;
    }


    const data =
        getProductivityByDay();


    if (
        data.every(
            item =>
                item.count === 0
        )
    ) {

        return;

    }


    const max =
        Math.max(
            ...data.map(
                item =>
                    item.count
            )
        );


    container.innerHTML = `

        <div class="simple-bar-chart">

            ${data.map(day => {

                const height =
                    max === 0
                        ? 0
                        :
                        Math.max(
                            8,
                            (
                                day.count /
                                max
                            ) * 100
                        );


                return `

                    <div
                        class="chart-column">

                        <span
                            class="chart-value">

                            ${day.count}

                        </span>

                        <div
                            class="chart-bar"
                            style="height: ${height}%">

                        </div>

                        <span
                            class="chart-label">

                            ${day.name.slice(0, 3)}

                        </span>

                    </div>

                `;

            }).join("")}

        </div>

    `;

}


/* =========================================================
   CATEGORIAS
   ========================================================= */

let reportCategoryType = "tasks";

function getCategoryDistribution(type = reportCategoryType) {

    const distribution = {};
    const source = type === "appointments" ? appointments : tasks;


    source.forEach(task => {

        const category =
            task.category || "outro";


        distribution[category] =
            (
                distribution[category]
                ||
                0
            ) + 1;

    });


    return distribution;

}


function renderCategoryReport() {

    const list =
        document.getElementById(
            "category-list"
        );


    const total =
        document.getElementById(
            "category-total"
        );


    if (!list) {
        return;
    }


    const distribution =
        getCategoryDistribution(reportCategoryType);


    const entries =
        Object.entries(
            distribution
        );


    if (entries.length === 0) {

        list.innerHTML = `

            <div class="category-empty">

                Nenhuma tarefa cadastrada no período.

            </div>

        `;


        if (total) {
            total.textContent = "0";
        }


        return;

    }


    const totalTasks =
        entries.reduce(
            (
                sum,
                [, value]
            ) =>
                sum + value,
            0
        );


    if (total) {

        total.textContent =
            totalTasks;

    }


    list.innerHTML =
        entries
            .map(
                ([category, value]) => {

                    const percentage =
                        Math.round(
                            (
                                value /
                                totalTasks
                            ) * 100
                        );


                    return `

                        <div
                            class="category-row">

                            <span>

                                ${getCategoryName(
                                    category
                                )}

                            </span>

                            <strong>

                                ${percentage}%

                            </strong>

                        </div>

                    `;

                }
            )
            .join("");

}


/* =========================================================
   TAREFAS PENDENTES
   ========================================================= */

function renderPendingReport() {

    const container =
        document.getElementById(
            "pending-list"
        );


    if (!container) {
        return;
    }


    const overdue =
        getOverdueTasks();


    if (overdue.length === 0) {

        container.innerHTML = `

            <div class="report-empty">

                Nenhuma tarefa atrasada.

            </div>

        `;

        return;

    }


    container.innerHTML =
        overdue
            .slice(0, 5)
            .map(task => {

                return `

                    <div
                        class="pending-item">

                        <div>

                            <strong>

                                ${escapeHTML(
                                    task.title
                                )}

                            </strong>

                            <span>

                                Vencida em
                                ${formatDate(
                                    task.date
                                )}

                            </span>

                        </div>

                        <span
                            class="priority ${task.priority}">

                            ${getPriorityName(
                                task.priority
                            )}

                        </span>

                    </div>

                `;

            })
            .join("");

}


/* =========================================================
   TAREFAS ADIADAS
   ========================================================= */

function renderPostponedReport() {

    const total =
        tasks.filter(
            task =>
                task.postponed
        ).length;


    const multiple =
        tasks.filter(
            task =>
                task.postponedCount > 1
        ).length;


    const rate =
        tasks.length === 0
            ? 0
            :
            Math.round(
                (
                    total /
                    tasks.length
                ) * 100
            );


    const totalElement =
        document.getElementById(
            "postponed-total"
        );


    const multipleElement =
        document.getElementById(
            "postponed-multiple"
        );


    const rateElement =
        document.getElementById(
            "postponed-rate"
        );


    if (totalElement) {

        totalElement.textContent =
            total;

    }


    if (multipleElement) {

        multipleElement.textContent =
            multiple;

    }


    if (rateElement) {

        rateElement.textContent =
            `${rate}%`;

    }

}


/* =========================================================
   STATUS DAS TAREFAS
   ========================================================= */

function renderStatusReport() {

    const total =
        tasks.length;


    const completed =
        getCompletedTasks().length;


    const pending =
        getPendingTasks().length;


    const totalElement =
        document.getElementById(
            "status-total"
        );


    const legend =
        document.getElementById(
            "status-legend"
        );


    if (totalElement) {

        totalElement.textContent =
            total;

    }


    if (!legend) {
        return;
    }


    if (total === 0) {

        legend.innerHTML = `

            <div class="status-empty">

                Nenhuma tarefa cadastrada.

            </div>

        `;

        return;

    }


    legend.innerHTML = `

        <div class="status-row">

            <span>
                Concluídas
            </span>

            <strong>
                ${completed}
            </strong>

        </div>


        <div class="status-row">

            <span>
                Pendentes
            </span>

            <strong>
                ${pending}
            </strong>

        </div>

    `;

}


/* =========================================================
   INSIGHTS
   ========================================================= */

function renderInsights() {

    const container =
        document.getElementById(
            "insights-list"
        );


    if (!container) {
        return;
    }


    if (tasks.length === 0) {

        container.innerHTML = `

            <div class="insight-empty">

                Continue registrando suas tarefas e compromissos
                para o Lume encontrar padrões na sua rotina.

            </div>

        `;

        return;

    }


    const insights = [];


    const rate =
        calculateCompletionRate();


    if (rate >= 80) {

        insights.push(
            "Sua taxa de conclusão está alta. Continue mantendo esse ritmo."
        );

    } else if (rate >= 50) {

        insights.push(
            "Você está concluindo mais da metade das tarefas cadastradas."
        );

    } else {

        insights.push(
            "Você tem muitas tarefas pendentes. Talvez valha revisar suas prioridades."
        );

    }


    const productivity =
        getProductivityByDay();


    const best =
        [...productivity]
            .sort(
                (a, b) =>
                    b.count - a.count
            )[0];


    if (best.count > 0) {

        insights.push(
            `Seu melhor dia de produtividade até agora é ${best.name}, com ${best.count} tarefas concluídas.`
        );

    }


    const overdue =
        getOverdueTasks().length;


    if (overdue > 0) {

        insights.push(
            `Você possui ${overdue} ${
                overdue === 1
                    ? "tarefa atrasada"
                    : "tarefas atrasadas"
            }.`
        );

    } else {

        insights.push(
            "Você não possui tarefas atrasadas no momento."
        );

    }


    container.innerHTML =
        insights
            .map(
                insight => `

                    <div
                        class="insight-item">

                        <span>
                            ✦
                        </span>

                        <p>
                            ${escapeHTML(
                                insight
                            )}
                        </p>

                    </div>

                `
            )
            .join("");

}


/* =========================================================
   NAVEGAÇÃO DO RELATÓRIO
   ========================================================= */
/* Filtros de período removidos. */


document.querySelectorAll("[data-category-type]").forEach(button=>button.addEventListener("click",()=>{ document.querySelectorAll("[data-category-type]").forEach(item=>item.classList.remove("active")); button.classList.add("active"); reportCategoryType=button.dataset.categoryType; renderCategoryReport(); }));


/* =========================================================
   REFRESH GERAL
   ========================================================= */

function refreshAll() {

    updateGreeting();

    tasks =
        getData(
            STORAGE_KEYS.tasks
        );


    appointments =
        getData(
            STORAGE_KEYS.appointments
        );


    goals =
        getData(
            STORAGE_KEYS.goals
        );


    notes =
        getData(
            STORAGE_KEYS.notes
        );


    renderTasks();

    renderAppointments();

    updateDailyProgress();

    renderGoals();

    renderDailyGoals();

    renderNotes();

    renderCalendar();

    updateReportKPIs();

    updateProductivitySummary();

    renderProductivityChart();

    renderCategoryReport();

    renderPendingReport();

    renderPostponedReport();

    renderStatusReport();

    renderInsights();

}


/* =========================================================
   INICIALIZAÇÃO
   ========================================================= */

refreshAll();

/* =========================================================
   DETALHES DE UM DIA
   ========================================================= */
function renderDetailList(container, items, type, modalId) {
    if (!container) return;
    if (!items.length) { container.innerHTML = `<div class="day-details-empty">Nenhum ${type==="task"?"tarefa":"compromisso"} cadastrado.</div>`; return; }
    container.innerHTML = items.map(item => `<div class="day-detail-item"><div class="day-detail-main"><strong>${escapeHTML(item.title||item.name||"Sem título")}</strong><span>${type==="task" ? `${item.time?escapeHTML(item.time)+" · ":""}${escapeHTML(getCategoryName(item.category||"outro"))}` : `${escapeHTML(item.time||item.start||"")}${item.location?" · "+escapeHTML(item.location):""}`}</span></div><button type="button" class="day-detail-delete" data-detail-delete="${type}" data-id="${item.id}">Excluir</button></div>`).join("");
    container.querySelectorAll("[data-detail-delete]").forEach(button => button.addEventListener("click", () => { if(button.dataset.detailDelete==="task") deleteTask(button.dataset.id); else deleteAppointment(button.dataset.id); const modal=document.getElementById(modalId); if(modal?.dataset.date) openDayDetailsModal(modalId,modal.dataset.date); }));
}
function openDayDetailsModal(modalId,date) {
    const modal=document.getElementById(modalId); if(!modal) return; modal.dataset.date=date;
    const d=new Date(`${date}T12:00:00`); const text=d.toLocaleDateString("pt-BR",{weekday:"long",day:"numeric",month:"long"});
    const prefix=modalId==="weekly-details-modal"?"weekly":"monthly";
    document.getElementById(`${prefix}-details-date`).textContent=text.charAt(0).toUpperCase()+text.slice(1);
    renderDetailList(document.getElementById(`${prefix}-details-tasks`),tasks.filter(t=>t.date===date),"task",modalId);
    renderDetailList(document.getElementById(`${prefix}-details-appointments`),appointments.filter(a=>a.date===date),"appointment",modalId);
    openModal(modalId);
}


/* =========================================================
   VISÃO SEMANAL — SEM DADOS DE EXEMPLO
   ========================================================= */

function startOfWeek(date) {
    const d = new Date(date);
    const day = d.getDay();
    const diff = day === 0 ? -6 : 1 - day;
    d.setDate(d.getDate() + diff);
    d.setHours(0, 0, 0, 0);
    return d;
}

function dateKey(date) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, "0");
    const d = String(date.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
}

function updateWeeklyView() {
    const cards = document.querySelectorAll(".weekly-day-card, .weekly-weekend-card");
    if (!cards.length) return;

    const monday = startOfWeek(new Date());
    const names = ["segunda", "terca", "quarta", "quinta", "sexta", "sabado", "domingo"];

    cards.forEach(card => {
        const dayName = card.dataset.day;
        const index = names.indexOf(dayName);
        if (index < 0) return;

        const date = new Date(monday);
        date.setDate(monday.getDate() + index);

        const key = dateKey(date);

        const dateEl = card.querySelector(".weekly-date");
        if (dateEl) {
            dateEl.textContent = date.toLocaleDateString("pt-BR", {
                day: "2-digit",
                month: "short"
            }).replace(".", "");
        }

        const isToday = key === getTodayString();
        card.classList.toggle("today", isToday);

        const badge = card.querySelector(".today-badge");
        if (badge) badge.hidden = !isToday;

        const dayTasks = tasks.filter(task => task.date === key);
        const dayAppointments = appointments.filter(item => item.date === key);

        const taskCount = card.querySelector(".weekly-task-count");
        const appointmentCount = card.querySelector(".weekly-appointment-count");
        const priorityCount = card.querySelector(".weekly-priority-count");

        if (taskCount) {
            taskCount.textContent =
                `${dayTasks.length} ${dayTasks.length === 1 ? "tarefa" : "tarefas"}`;
        }

        if (appointmentCount) {
            appointmentCount.textContent =
                `${dayAppointments.length} ${dayAppointments.length === 1 ? "compromisso" : "compromissos"}`;
        }

        if (priorityCount) {
            const high = dayTasks.filter(task => task.priority === "high" && !task.completed).length;
            priorityCount.textContent =
                `${high} ${high === 1 ? "alta prioridade" : "altas prioridades"}`;
            priorityCount.hidden = high === 0;
        }

        const events = card.querySelector(".weekly-events");
        if (!events) return;

        const combined = [
            ...dayAppointments.map(item => ({
                time: item.start || "",
                title: item.title || "Compromisso"
            })),
            ...dayTasks
                .filter(task => task.time)
                .map(task => ({
                    time: task.time,
                    title: task.title
                }))
        ].sort((a, b) => a.time.localeCompare(b.time));

        events.innerHTML = "";

        if (!combined.length) {
            const empty = document.createElement("div");
            empty.className = "weekly-empty";
            empty.textContent = "Nenhuma tarefa ou compromisso.";
            events.appendChild(empty);
            return;
        }

        combined.slice(0, 2).forEach(item => {
            const row = document.createElement("div");
            row.className = "weekly-event";
            row.innerHTML = `
                <span class="weekly-event-dot"></span>
                <div>
                    <span class="weekly-event-time">${escapeHTML(item.time)}</span>
                    <span class="weekly-event-title">${escapeHTML(item.title)}</span>
                </div>
            `;
            events.appendChild(row);
        });

        if (combined.length > 2) {
            const more = document.createElement("div");
            more.className = "weekly-more";
            more.textContent = "…";
            events.appendChild(more);
        }
    });
}

document.addEventListener("DOMContentLoaded", () => {
    updateWeeklyView();
    const weeklyTaskButton=document.getElementById("weekly-add-task");
    const weeklyAppointmentButton=document.getElementById("weekly-add-appointment");
    if(weeklyTaskButton) weeklyTaskButton.addEventListener("click",()=>{ const input=document.getElementById("task-date"); if(input) input.value=getTodayString(); openModal("task-modal"); });
    if(weeklyAppointmentButton) weeklyAppointmentButton.addEventListener("click",()=>{ const input=document.getElementById("appointment-date"); if(input) input.value=getTodayString(); openModal("appointment-modal"); });
    document.querySelectorAll("[data-day-details]").forEach(button=>button.addEventListener("click",()=>{ const names=["segunda","terca","quarta","quinta","sexta","sabado","domingo"]; const index=names.indexOf(button.dataset.dayDetails); if(index<0)return; const monday=startOfWeek(new Date()); const target=new Date(monday); target.setDate(monday.getDate()+index); openDayDetailsModal("weekly-details-modal",dateKey(target)); }));
});
