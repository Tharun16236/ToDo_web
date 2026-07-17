// Application State variables
let tasks = [];
let currentView = "all"; // Views: "all", "today", "upcoming", "completed"
let currentCategoryFilter = null; // Filter Category like "Personal", "Work", etc.
let searchQuery = "";
let sortMethod = "newest";
let editingTaskId = null;

// DOM Elements Selection
const taskInput = document.getElementById("taskInput");
const taskDescription = document.getElementById("taskDescription");
const dueDate = document.getElementById("dueDate");
const priority = document.getElementById("priority");
const category = document.getElementById("category");
const taskList = document.getElementById("taskList");
const addBtn = document.getElementById("addBtn");
const searchInput = document.getElementById("searchInput");
const sortSelect = document.getElementById("sortSelect");

// Sidebar & Badges
const sidebar = document.getElementById("sidebar");
const menuToggle = document.getElementById("menuToggle");
const navItems = document.querySelectorAll(".nav-menu .nav-item");
const categoryLinks = document.querySelectorAll(".category-link");
const greetingTitle = document.getElementById("greetingTitle");
const currentDateText = document.getElementById("currentDateText");

// Theme controls
const themeToggleBtn = document.getElementById("themeToggleBtn");
const themeIcon = document.getElementById("themeIcon");
const themeText = document.getElementById("themeText");

// Dashboard DOM elements
const totalTasksSpan = document.getElementById("totalTasks");
const completedTasksSpan = document.getElementById("completedTasks");
const remainingTasksSpan = document.getElementById("remainingTasks");
const productivityScoreSpan = document.getElementById("productivityScore");
const progressCircle = document.getElementById("progressCircle");
const progressPercentageText = document.getElementById("progressPercentageText");

// Modal DOM elements
const editModal = document.getElementById("editModal");
const editTitleInput = document.getElementById("editTitle");
const editDescInput = document.getElementById("editDesc");
const editDateInput = document.getElementById("editDate");
const editPrioritySelect = document.getElementById("editPriority");
const editCategorySelect = document.getElementById("editCategory");
const closeModalBtn = document.getElementById("closeModalBtn");
const cancelModalBtn = document.getElementById("cancelModalBtn");
const saveModalBtn = document.getElementById("saveModalBtn");

// General controls
const clearCompletedBtn = document.getElementById("clearCompleted");
const toastContainer = document.getElementById("toastContainer");
const listHeading = document.getElementById("listHeading");
const listCount = document.getElementById("listCount");

// SVG Ring Circumference constant (2 * pi * r = 2 * 3.14159 * 28 = 175.93)
const RING_CIRCUMFERENCE = 175.93;

// Initialize App
document.addEventListener("DOMContentLoaded", () => {
    loadTheme();
    loadTasks();
    updateDateDisplay();
    bindEvents();
    displayTasks();
    
    // Initial run of Lucide icons parser
    if (window.lucide) {
        window.lucide.createIcons();
    }
});

// Bind Event Listeners
function bindEvents() {
    addBtn.addEventListener("click", addTask);
    searchInput.addEventListener("input", (e) => {
        searchQuery = e.target.value;
        displayTasks();
    });
    sortSelect.addEventListener("change", (e) => {
        sortMethod = e.target.value;
        displayTasks();
    });

    // Sidebar View Navigation
    navItems.forEach(item => {
        item.addEventListener("click", () => {
            navItems.forEach(i => i.classList.remove("active"));
            categoryLinks.forEach(c => c.classList.remove("active"));
            item.classList.add("active");
            
            currentView = item.getAttribute("data-view");
            currentCategoryFilter = null; // Clear category filter when changing views
            
            // Close mobile menu if open
            sidebar.classList.remove("mobile-open");
            
            displayTasks();
        });
    });

    // Category Quick Filters
    categoryLinks.forEach(link => {
        link.addEventListener("click", (e) => {
            e.preventDefault();
            navItems.forEach(i => i.classList.remove("active"));
            categoryLinks.forEach(c => c.parentElement.classList.remove("active"));
            
            link.parentElement.classList.add("active");
            currentCategoryFilter = link.getAttribute("data-category");
            currentView = null; // Clear dashboard view filtering
            
            // Close mobile menu if open
            sidebar.classList.remove("mobile-open");
            
            displayTasks();
        });
    });

    // Theme toggle button
    themeToggleBtn.addEventListener("click", toggleTheme);

    // Mobile Hamburger Toggle
    menuToggle.addEventListener("click", (e) => {
        e.stopPropagation();
        sidebar.classList.toggle("mobile-open");
    });

    // Close mobile sidebar when clicking outside
    document.addEventListener("click", (e) => {
        if (!sidebar.contains(e.target) && !menuToggle.contains(e.target)) {
            sidebar.classList.remove("mobile-open");
        }
    });

    // Modal Events
    closeModalBtn.addEventListener("click", hideEditModal);
    cancelModalBtn.addEventListener("click", hideEditModal);
    saveModalBtn.addEventListener("click", saveEditedTask);
    
    // Close modal when clicking on dark backdrop overlay
    editModal.addEventListener("click", (e) => {
        if (e.target === editModal) {
            hideEditModal();
        }
    });

    // Clear completed tasks
    clearCompletedBtn.addEventListener("click", clearCompletedTasks);
}

// Format and display Date Info
function updateDateDisplay() {
    const today = new Date();
    
    // Greeting
    const hour = today.getHours();
    let greeting = "Good morning! ☀️";
    if (hour >= 12 && hour < 17) greeting = "Good afternoon! 🌤️";
    else if (hour >= 17 && hour < 22) greeting = "Good evening! 🌆";
    else if (hour >= 22 || hour < 5) greeting = "Working late? 🌙";
    
    greetingTitle.textContent = greeting;

    // Readable Calendar Date
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    currentDateText.textContent = today.toLocaleDateString('en-US', options);
}

// Toast Notifications Helper
function showToast(message, type = "success") {
    const toast = document.createElement("div");
    toast.className = `toast toast-${type}`;
    
    let iconName = "check-circle";
    if (type === "warning") iconName = "alert-triangle";
    if (type === "danger") iconName = "x-circle";
    if (type === "info") iconName = "info";

    toast.innerHTML = `
        <i data-lucide="${iconName}"></i>
        <span>${message}</span>
    `;

    toastContainer.appendChild(toast);
    
    // Refresh icons inside toast
    if (window.lucide) {
        window.lucide.createIcons();
    }

    // Slide in
    setTimeout(() => {
        toast.classList.add("show");
    }, 10);

    // Slide out and remove
    setTimeout(() => {
        toast.classList.remove("show");
        setTimeout(() => {
            toast.remove();
        }, 300);
    }, 3200);
}

// Local Storage Load
function loadTasks() {
    const stored = localStorage.getItem("taskflow_tasks");
    if (stored) {
        try {
            tasks = JSON.parse(stored);
        } catch (e) {
            tasks = [];
            showToast("Failed to parse saved data.", "danger");
        }
    } else {
        // Initial Demo Tasks
        tasks = [
            {
                id: Date.now() - 48 * 3600 * 1000,
                title: "Build Premium Web Design Portfolio",
                description: "Overhaul site layouts, integrate micro-animations, and publish styles.",
                date: getRelativeDateString(1),
                priority: "High",
                category: "Work",
                completed: false
            },
            {
                id: Date.now() - 24 * 3600 * 1000,
                title: "Pick up fresh groceries",
                description: "Apples, spinach, whole oats, berries, and oat milk.",
                date: getRelativeDateString(0),
                priority: "Medium",
                category: "Shopping",
                completed: true
            },
            {
                id: Date.now() - 12 * 3600 * 1000,
                title: "Cardio conditioning session",
                description: "Run 5k at aerobic zone 2 pace and do core stretches.",
                date: getRelativeDateString(0),
                priority: "Low",
                category: "Fitness",
                completed: false
            }
        ];
        saveTasks();
    }
}

function saveTasks() {
    localStorage.setItem("taskflow_tasks", JSON.stringify(tasks));
}

// Helper to get dates relative to today
function getRelativeDateString(daysOffset) {
    const d = new Date();
    d.setDate(d.getDate() + daysOffset);
    const yr = d.getFullYear();
    const mo = String(d.getMonth() + 1).padStart(2, '0');
    const dy = String(d.getDate()).padStart(2, '0');
    return `${yr}-${mo}-${dy}`;
}

// Get string of local today (YYYY-MM-DD)
function getLocalTodayString() {
    const d = new Date();
    const yr = d.getFullYear();
    const mo = String(d.getMonth() + 1).padStart(2, '0');
    const dy = String(d.getDate()).padStart(2, '0');
    return `${yr}-${mo}-${dy}`;
}

// Add New Task
function addTask() {
    const title = taskInput.value.trim();
    if (!title) {
        showToast("Please enter a task title.", "warning");
        return;
    }

    const newTask = {
        id: Date.now(),
        title: title,
        description: taskDescription.value.trim(),
        date: dueDate.value,
        priority: priority.value,
        category: category.value,
        completed: false
    };

    tasks.push(newTask);
    saveTasks();

    // Clear composer inputs
    taskInput.value = "";
    taskDescription.value = "";
    dueDate.value = "";
    priority.value = "Medium";
    category.value = "Personal";

    showToast("Task successfully created!");
    displayTasks();
}

// Delete Task
function deleteTask(id) {
    const taskToDelete = tasks.find(t => t.id === id);
    if (!taskToDelete) return;

    tasks = tasks.filter(t => t.id !== id);
    saveTasks();

    showToast(`Deleted task: "${taskToDelete.title.substring(0, 18)}..."`, "info");
    displayTasks();
}

// Toggle Completed State
function completeTask(id) {
    tasks = tasks.map(task => {
        if (task.id === id) {
            const nextCompleted = !task.completed;
            if (nextCompleted) {
                // Confetti blast on completions!
                triggerConfettiCelebrate();
                showToast("Task marked completed! Great job 🎉", "success");
            } else {
                showToast("Task active again.", "info");
            }
            return { ...task, completed: nextCompleted };
        }
        return task;
    });

    saveTasks();
    displayTasks();
}

// Confetti blast implementation
function triggerConfettiCelebrate() {
    if (window.confetti) {
        window.confetti({
            particleCount: 75,
            spread: 60,
            origin: { y: 0.75 },
            colors: ['#6366f1', '#10b981', '#f59e0b', '#ec4899', '#8b5cf6']
        });
    }
}

// Show Edit Modal
function editTask(id) {
    const task = tasks.find(t => t.id === id);
    if (!task) return;

    editingTaskId = id;
    
    // Populate form fields
    editTitleInput.value = task.title;
    editDescInput.value = task.description || "";
    editDateInput.value = task.date || "";
    editPrioritySelect.value = task.priority || "Medium";
    editCategorySelect.value = task.category || "Personal";

    // Show modal overlay
    editModal.classList.add("active");
}

function hideEditModal() {
    editModal.classList.remove("active");
    editingTaskId = null;
}

// Save Edited Task
function saveEditedTask() {
    const newTitle = editTitleInput.value.trim();
    if (!newTitle) {
        showToast("Task title cannot be empty.", "warning");
        return;
    }

    tasks = tasks.map(task => {
        if (task.id === editingTaskId) {
            return {
                ...task,
                title: newTitle,
                description: editDescInput.value.trim(),
                date: editDateInput.value,
                priority: editPrioritySelect.value,
                category: editCategorySelect.value
            };
        }
        return task;
    });

    saveTasks();
    hideEditModal();
    showToast("Task properties saved.");
    displayTasks();
}

// Clear Completed tasks
function clearCompletedTasks() {
    const completedCount = tasks.filter(t => t.completed).length;
    if (completedCount === 0) {
        showToast("No completed tasks to clear.", "info");
        return;
    }

    tasks = tasks.filter(t => !t.completed);
    saveTasks();

    showToast(`Removed ${completedCount} completed task(s).`, "danger");
    displayTasks();
}

// Theme Handling Logic
function loadTheme() {
    const savedTheme = localStorage.getItem("taskflow_theme") || "light";
    document.documentElement.setAttribute("data-theme", savedTheme);
    applyThemeUIElements(savedTheme);
}

function toggleTheme() {
    const currentTheme = document.documentElement.getAttribute("data-theme") || "light";
    const nextTheme = currentTheme === "light" ? "dark" : "light";
    
    document.documentElement.setAttribute("data-theme", nextTheme);
    localStorage.setItem("taskflow_theme", nextTheme);
    applyThemeUIElements(nextTheme);

    showToast(`Theme switched to ${nextTheme} mode.`, "info");
}

function applyThemeUIElements(theme) {
    if (theme === "dark") {
        themeIcon.setAttribute("data-lucide", "sun");
        themeText.textContent = "Light Mode";
    } else {
        themeIcon.setAttribute("data-lucide", "moon");
        themeText.textContent = "Dark Mode";
    }
    // Refresh icons inside footer
    if (window.lucide) {
        window.lucide.createIcons();
    }
}

// Filter and Display Task Logic
function displayTasks() {
    // Clear list
    taskList.innerHTML = "";

    const search = searchQuery.toLowerCase().trim();
    const todayStr = getLocalTodayString();

    // 1. FILTERING
    let filteredTasks = tasks.filter(task => {
        // Search filter matching title or description
        const titleMatch = task.title.toLowerCase().includes(search);
        const descMatch = (task.description || "").toLowerCase().includes(search);
        const matchesSearch = titleMatch || descMatch;

        if (!matchesSearch) return false;

        // View Filtering
        if (currentView) {
            if (currentView === "completed") {
                return task.completed === true;
            }
            if (currentView === "today") {
                return task.date === todayStr && !task.completed;
            }
            if (currentView === "upcoming") {
                return task.date > todayStr && !task.completed;
            }
            // default 'all' view shows all non-completed tasks or shows everything. Let's list everything in 'all' view
            return true;
        }

        // Category filter
        if (currentCategoryFilter) {
            return task.category === currentCategoryFilter;
        }

        return true;
    });

    // 2. SORTING
    filteredTasks.sort((a, b) => {
        if (sortMethod === "dueDate") {
            // Sort blank dates to the bottom
            if (!a.date) return 1;
            if (!b.date) return -1;
            return a.date.localeCompare(b.date);
        }
        if (sortMethod === "priority") {
            const weights = { High: 3, Medium: 2, Low: 1 };
            return weights[b.priority] - weights[a.priority];
        }
        if (sortMethod === "alphabetical") {
            return a.title.localeCompare(b.title);
        }
        // default "newest" sorting (highest ID first)
        return b.id - a.id;
    });

    // Heading UI Title text update
    updateHeadingText(filteredTasks.length);

    // Render list
    if (filteredTasks.length === 0) {
        renderEmptyState();
    } else {
        filteredTasks.forEach(task => {
            const li = document.createElement("li");
            li.className = `task-item ${task.completed ? "completed" : ""}`;
            li.setAttribute("data-id", task.id);

            // Calculate overdue styling
            const isOverdue = task.date && task.date < todayStr && !task.completed;
            let dateBadgeClass = "meta-date";
            let dateIcon = "calendar";
            let dateText = task.date ? formatDateString(task.date) : "No Date";

            if (isOverdue) {
                dateBadgeClass = "meta-date overdue";
                dateIcon = "alert-circle";
                dateText = `Overdue: ${formatDateString(task.date)}`;
            }

            li.innerHTML = `
                <div class="task-left">
                    <label class="checkbox-container">
                        <input type="checkbox" ${task.completed ? "checked" : ""} onchange="completeTask(${task.id})">
                        <span class="checkmark"></span>
                    </label>
                    <div class="task-body">
                        <span class="task-title">${task.title}</span>
                        ${task.description ? `<span class="task-desc">${task.description}</span>` : ""}
                        <div class="task-meta">
                            <span class="meta-tag ${dateBadgeClass}">
                                <i data-lucide="${dateIcon}" style="width: 12px; height: 12px;"></i>
                                <span>${dateText}</span>
                            </span>
                            <span class="meta-tag category-tag-${task.category}">
                                <span>${task.category}</span>
                            </span>
                            <span class="meta-tag priority-tag-${task.priority}">
                                <span>${task.priority}</span>
                            </span>
                        </div>
                    </div>
                </div>
                <div class="task-actions">
                    <button class="action-btn edit-btn" onclick="editTask(${task.id})" title="Edit properties">
                        <i data-lucide="edit-3"></i>
                    </button>
                    <button class="action-btn delete-btn" onclick="deleteTask(${task.id})" title="Delete task">
                        <i data-lucide="trash-2"></i>
                    </button>
                </div>
            `;

            taskList.appendChild(li);
        });
    }

    // Refresh icons inside rendered items
    if (window.lucide) {
        window.lucide.createIcons();
    }

    // Update Counts
    updateStatsAndSidebarBadges();
}

// Convert YYYY-MM-DD date string to a pretty visual presentation
function formatDateString(dateStr) {
    if (!dateStr) return "";
    const [year, month, day] = dateStr.split('-');
    const date = new Date(year, month - 1, day);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

// Update Heading Label text based on filter context
function updateHeadingText(count) {
    let title = "All Tasks";
    if (currentView) {
        if (currentView === "completed") title = "Completed Tasks";
        else if (currentView === "today") title = "Today's Agenda";
        else if (currentView === "upcoming") title = "Upcoming Tasks";
    } else if (currentCategoryFilter) {
        title = `${currentCategoryFilter} Tasks`;
    }

    listHeading.innerHTML = `${title} <span>(<span id="listCount">${count}</span>)</span>`;
}

// Render empty states inside lists
function renderEmptyState() {
    let title = "All Caught Up! 🎉";
    let desc = "Enjoy your day or create a new task below to start tracking your goals.";
    let icon = "party-popper";

    if (searchQuery) {
        title = "No Matches Found";
        desc = "Try refining your search keyword details to find what you are looking for.";
        icon = "search-slash";
    } else if (currentView === "today") {
        title = "Free Day! ☕";
        desc = "There are no pending tasks due today. Have a relaxed day!";
        icon = "smile";
    } else if (currentView === "upcoming") {
        title = "Schedule Clear";
        desc = "No future upcoming tasks scheduled. Plan ahead if needed!";
        icon = "calendar-heart";
    } else if (currentView === "completed") {
        title = "No Completed Tasks";
        desc = "Complete items on your checklist to see your records populate here.";
        icon = "award";
    } else if (currentCategoryFilter) {
        title = `No ${currentCategoryFilter} Tasks`;
        desc = `Create a task and assign it to Category: "${currentCategoryFilter}" to see it here.`;
        icon = "folder-open";
    }

    taskList.innerHTML = `
        <div class="empty-state">
            <div class="empty-icon">
                <i data-lucide="${icon}"></i>
            </div>
            <h4 class="empty-title">${title}</h4>
            <p class="empty-desc">${desc}</p>
        </div>
    `;
}

// Calculate and Render Dashboard Stats & Badges
function updateStatsAndSidebarBadges() {
    // 1. Sidebar Badges
    const todayStr = getLocalTodayString();
    
    const countAll = tasks.length;
    const countToday = tasks.filter(t => t.date === todayStr && !t.completed).length;
    const countUpcoming = tasks.filter(t => t.date > todayStr && !t.completed).length;
    const countCompleted = tasks.filter(t => t.completed).length;

    document.getElementById("badge-all").textContent = countAll;
    document.getElementById("badge-today").textContent = countToday;
    document.getElementById("badge-upcoming").textContent = countUpcoming;
    document.getElementById("badge-completed").textContent = countCompleted;

    // 2. Dashboard Widgets
    totalTasksSpan.textContent = countAll;
    completedTasksSpan.textContent = countCompleted;
    
    const countPending = countAll - countCompleted;
    remainingTasksSpan.textContent = countPending;

    // 3. Productivity Score & SVG Circular gauges
    const score = countAll > 0 ? Math.round((countCompleted / countAll) * 100) : 0;
    
    productivityScoreSpan.textContent = `${score}%`;
    progressPercentageText.textContent = `${score}%`;

    // SVG Offset calculation
    const offset = RING_CIRCUMFERENCE - (score / 100) * RING_CIRCUMFERENCE;
    progressCircle.style.strokeDashoffset = offset;
}