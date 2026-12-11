# StudyFlow — Student Task Manager

A beginner-friendly full-stack student planner built with **HTML, CSS, JavaScript, Python Flask and SQLite**.

## Features
- Add tasks with subject, due date and priority.
- View task counts on a dashboard.
- Change task status: Pending, In Progress or Completed.
- Search and filter tasks.
- Delete tasks.
- Store tasks in a local SQLite database.

## Run in VS Code (Windows)

1. Extract the ZIP file.
2. Open the extracted `STUDYFLOW_Student_Task_Manager` folder in VS Code.
3. Open **Terminal → New Terminal**.
4. Check Python:
   ```bash
   py --version
   ```
5. Install Flask:
   ```bash
   py -m pip install -r requirements.txt
   ```
6. Start the app:
   ```bash
   py app.py
   ```
7. Open this address in your browser:
   `http://127.0.0.1:5000`

If `py` is not recognised, install Python from https://www.python.org/downloads/ and select **Add Python to PATH** during setup.

## Project structure
```text
STUDYFLOW_Student_Task_Manager/
├── app.py
├── requirements.txt
├── README.md
├── templates/
│   └── index.html
└── static/
    ├── app.js
    └── style.css
```

## Notes
This is a local demo. Tasks are stored in `studyflow.db` on the computer running the app. The app does not require a third-party account or API key.
