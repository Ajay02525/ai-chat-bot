import os
import json

CHAT_HISTORY_FILE = "document/chat_history.json"


def chat_history(role, content):
    if not os.path.exists(CHAT_HISTORY_FILE):
        with open(CHAT_HISTORY_FILE, "w") as f:
            json.dump([], f)
    try:
        with open(CHAT_HISTORY_FILE, "r") as f:
            data = json.load(f)
    except (json.JSONDecodeError, FileNotFoundError):
        data = []

    data.append({role: content})

    with open(CHAT_HISTORY_FILE, "w") as f:
        json.dump(data, f, indent=4)
