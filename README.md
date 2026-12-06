# Quote Generator with History

A polished, multi-page Flask website for finding motivational quotes and keeping a personal history of the ones you generate. Quotes come from the live [DummyJSON Quotes API](https://dummyjson.com/quotes/random) and are stored in SQLite.

## Requirements

- Python 3.9 or later
- Internet access for generating quotes

## Run locally

From this folder, create and activate a virtual environment, install the dependencies, and start Flask:

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
python app.py
```

Then open **http://127.0.0.1:5000**. On macOS or Linux, activate the virtual environment with `source .venv/bin/activate`.

Flask automatically creates `quotes.db` and the `quotes` table when the app starts. The database is stored alongside `app.py`. Quote generation requires internet access; an unavailable service or invalid API response returns an error and is not saved.

## Pages

- `/` — landing page with links to generation and history.
- `/generate` — fetch a quote, copy it, and save it to the database.
- `/history` — browse saved quotes newest-first, remove individual entries, or clear history.
- `/about` — learn about the quote API, SQLite storage, and technologies used.

All pages share a responsive navigation bar and footer. On small screens, the navigation links are available from the menu button.

## API routes

| Method | Route | Description |
| --- | --- | --- |
| GET | `/api/quote/random` | Fetch and save one valid quote |
| GET | `/api/quotes/history` | Return saved quotes, newest first |
| DELETE | `/api/quotes/<id>` | Delete one quote; returns 404 if it does not exist |
| DELETE | `/api/quotes/history/clear` | Delete all saved quotes |

The history response contains a `quotes` array. Each timestamp is returned as UTC with a `Z` suffix and formatted in the visitor's local time zone.

## Project structure

```text
app.py
requirements.txt
README.md
quotes.db                 # generated automatically at startup
templates/
  base.html
  index.html
  generate.html
  history.html
  about.html
static/
  css/style.css
  js/navigation.js
  js/generate.js
  js/history.js
```
