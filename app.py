import sqlite3
from pathlib import Path
import requests
from flask import Flask, jsonify, render_template

BASE_DIR = Path(__file__).resolve().parent
DATABASE_PATH = BASE_DIR / "quotes.db"
QUOTE_API_URL = "https://dummyjson.com/quotes/random"
app = Flask(__name__)

def get_connection():
    connection = sqlite3.connect(DATABASE_PATH)
    connection.row_factory = sqlite3.Row
    return connection

def initialize_database():
    with get_connection() as connection:
        connection.execute("""CREATE TABLE IF NOT EXISTS quotes (
            id INTEGER PRIMARY KEY AUTOINCREMENT, quote_text TEXT NOT NULL,
            author TEXT NOT NULL, created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )""")

def quote_as_dict(row):
    result = dict(row)
    result["created_at"] += "Z"
    return result

@app.get("/")
def home():
    return render_template("index.html", active_page="home")

@app.get("/generate")
def generate_page():
    return render_template("generate.html", active_page="generate")

@app.get("/history")
def history_page():
    return render_template("history.html", active_page="history")

@app.get("/about")
def about_page():
    return render_template("about.html", active_page="about")

@app.get("/api/quote/random")
def random_quote():
    try:
        response = requests.get(QUOTE_API_URL, timeout=10)
        response.raise_for_status()
        data = response.json()
    except (requests.RequestException, ValueError):
        return jsonify(error="We couldn't reach the quote service. Please try again shortly."), 502
    if not isinstance(data, dict):
        return jsonify(error="The quote service returned an unexpected response. Please try again."), 502
    quote_text, author = data.get("quote"), data.get("author")
    if not isinstance(quote_text, str) or not quote_text.strip() or not isinstance(author, str) or not author.strip():
        return jsonify(error="The quote service returned an incomplete quote. Please try again."), 502
    with get_connection() as connection:
        cursor = connection.execute("INSERT INTO quotes (quote_text, author) VALUES (?, ?)", (quote_text.strip(), author.strip()))
        row = connection.execute("SELECT * FROM quotes WHERE id = ?", (cursor.lastrowid,)).fetchone()
    return jsonify(quote=quote_as_dict(row), message="Your quote has been saved."), 201

@app.get("/api/quotes/history")
def quote_history():
    with get_connection() as connection:
        rows = connection.execute("SELECT * FROM quotes ORDER BY id DESC").fetchall()
    return jsonify(quotes=[quote_as_dict(row) for row in rows])

@app.delete("/api/quotes/history/clear")
def clear_history():
    with get_connection() as connection:
        connection.execute("DELETE FROM quotes")
    return jsonify(message="Quote history cleared.")

@app.delete("/api/quotes/<int:quote_id>")
def delete_quote(quote_id):
    with get_connection() as connection:
        cursor = connection.execute("DELETE FROM quotes WHERE id = ?", (quote_id,))
    if cursor.rowcount == 0:
        return jsonify(error="That quote was not found."), 404
    return jsonify(message="Quote deleted.")

initialize_database()
if __name__ == "__main__":
    app.run(debug=True)
