# 🚀 TaskFlow — Premium Personal Productivity Dashboard

TaskFlow is a production-level, high-fidelity personal productivity dashboard application. Built using clean, modern Vanilla HTML5, CSS3, and JavaScript, it delivers a high-end interface utilizing glassmorphism, responsive sidebar widgets, interactive dashboard analytics, and persistent storage.

It is designed to give you a fluid, responsive, and gorgeous experience for managing your daily operations, goals, and checklists.

---

## ✨ Premium Features

- **📊 Interactive Analytics Dashboard**: Get real-time stats including total tasks, completed counts, pending counts, and an animated radial productivity score gauge.
- **🎨 Stunning Light & Dark Mode**: Transitions smoothly between themes using dynamic CSS custom properties, remembering your preferences across sessions.
- **🏷️ Smart Categorization & Priorities**: Organize items by workspace groups (Work, Personal, Shopping, Fitness, Other) and weights (High, Medium, Low) with customized colors.
- **🔍 Quick Search & Sorting**: Find items instantly by keywords matching title or descriptions, and sort tasks by due date, priority, or alphabetical order.
- **📱 Responsive Mobile Sidebar**: Integrates a clean off-canvas sidebar drawer for tablets and smartphones.
- **💬 Premium Custom Modal & Toast system**: Replaces outdated native alerts and prompts with smooth glassmorphic modals and animated floating notifications.
- **🎉 Completion Celebrations**: Triggers confetti burst animations upon task completion to keep you motivated.
- **💾 Local Storage Persistence**: Saves all your preferences, tasks, list selections, and themes automatically.

---

## 🛠️ Technology Stack

- **Structure**: Semantic HTML5 markup
- **Styling**: Vanilla CSS3 Custom Properties (CSS variables) + Glassmorphism overlay + Custom Scrollbars + Cubic-bezier transition curves
- **Logic**: Vanilla ES6+ Javascript
- **Icons**: Lucide Icons CDN Integration
- **Special Effects**: Canvas Confetti Javascript Library

---

## 📂 Project Structure

```text
├── index.html     # Semantic UI layout and dependencies
├── styles.css     # Premium style sheets & typography controls
└── script.js     # State manager, event bindings & analytics engine
```

---

## 🚀 How to Run Locally

Since this app is built purely on client-side technologies, you can open and run it directly in your browser:

1. **Clone the Repository**:
   ```bash
   git clone https://github.com/your-username/ToDo-App.git
   cd ToDo-App
   ```
2. **Launch the Index**:
   Simply double-click `index.html` to open it in your browser, or run a local dev server:
   ```bash
   # If you use VSCode, click 'Go Live' with Live Server, or run via python:
   python -m http.server 8000
   ```
3. Open `http://localhost:8000` in your web browser.

---

## 📦 Deployment to GitHub Pages

TaskFlow is fully static and ready for instant deployment to GitHub Pages:

1. Create a public repository on GitHub named `ToDo-App`.
2. Push your files to the repository:
   ```bash
   git init
   git add .
   git commit -m "feat: launch premium TaskFlow dashboard"
   git branch -M main
   git remote add origin https://github.com/your-username/ToDo-App.git
   git push -u origin main
   ```
3. Navigate to **Settings** > **Pages** inside your repository.
4. Under **Build and deployment**, select **Deploy from a branch** and choose `main` (or root folder) and click **Save**.
5. Your application will be live at `https://your-username.github.io/ToDo-App/` within a few minutes!
