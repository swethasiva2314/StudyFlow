from flask import Flask, render_template, request, jsonify
import sqlite3
from pathlib import Path

app = Flask(__name__)
DB = Path(__file__).with_name("studyflow.db")

def connect():
    con = sqlite3.connect(DB)
    con.row_factory = sqlite3.Row
    return con

def init_db():
    with connect() as con:
        con.execute("""
            CREATE TABLE IF NOT EXISTS tasks (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                title TEXT NOT NULL,
                subject TEXT NOT NULL,
                due_date TEXT,
                priority TEXT NOT NULL DEFAULT 'Medium',
                status TEXT NOT NULL DEFAULT 'Pending'
            )
        """)
        count = con.execute("SELECT COUNT(*) FROM tasks").fetchone()[0]
        if count == 0:
            con.executemany(
                "INSERT INTO tasks(title, subject, due_date, priority, status) VALUES(?,?,?,?,?)",
                [
                    ("Complete data structures assignment", "Computer Science", "2026-12-15", "High", "Pending"),
                    ("Revise database normalization", "DBMS", "2026-12-18", "Medium", "In Progress"),
                    ("Prepare presentation slides", "Communication Skills", "2026-12-20", "Low", "Completed"),
                ]
            )

@app.get("/")
def home():
    return render_template("index.html")

@app.get("/api/tasks")
def get_tasks():
    with connect() as con:
        rows = con.execute("SELECT * FROM tasks ORDER BY CASE status WHEN 'Pending' THEN 1 WHEN 'In Progress' THEN 2 ELSE 3 END, due_date").fetchall()
    return jsonify([dict(row) for row in rows])

@app.post("/api/tasks")
def add_task():
    data = request.get_json(silent=True) or {}
    title = (data.get("title") or "").strip()
    subject = (data.get("subject") or "").strip()
    if not title or not subject:
        return jsonify(error="Please enter both a task title and subject."), 400
    priority = data.get("priority", "Medium")
    if priority not in ("Low", "Medium", "High"):
        priority = "Medium"
    due_date = data.get("due_date", "")
    with connect() as con:
        cur = con.execute(
            "INSERT INTO tasks(title, subject, due_date, priority) VALUES(?,?,?,?)",
            (title, subject, due_date, priority)
        )
        task_id = cur.lastrowid
        row = con.execute("SELECT * FROM tasks WHERE id=?", (task_id,)).fetchone()
    return jsonify(dict(row)), 201

@app.patch("/api/tasks/<int:task_id>")
def update_task(task_id):
    data = request.get_json(silent=True) or {}
    status = data.get("status")
    if status not in ("Pending", "In Progress", "Completed"):
        return jsonify(error="Invalid status."), 400
    with connect() as con:
        cur = con.execute("UPDATE tasks SET status=? WHERE id=?", (status, task_id))
        if cur.rowcount == 0:
            return jsonify(error="Task not found."), 404
        row = con.execute("SELECT * FROM tasks WHERE id=?", (task_id,)).fetchone()
    return jsonify(dict(row))

@app.delete("/api/tasks/<int:task_id>")
def delete_task(task_id):
    with connect() as con:
        cur = con.execute("DELETE FROM tasks WHERE id=?", (task_id,))
    if cur.rowcount == 0:
        return jsonify(error="Task not found."), 404
    return jsonify(message="Task deleted.")

if __name__ == "__main__":
    init_db()
    app.run(debug=True)
