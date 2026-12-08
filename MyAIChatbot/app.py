
from flask import Flask, render_template, request, jsonify
from google import genai
from dotenv import load_dotenv
from google.genai import errors
import os
import time

load_dotenv()

app = Flask(__name__)

api_key = os.getenv("GEMINI_API_KEY")
client = genai.Client(api_key=api_key)

@app.route("/")
def home():
    return render_template("index.html")


@app.route("/chat", methods=["POST"])
def chat():
    try:
        data = request.get_json()
        message = data.get("message", "").strip()

        if not message:
            return jsonify({"error": "Message is empty"}), 400

        for attempt in range(3):
            try:
                response = client.models.generate_content(
                    model="gemini-3.5-flash",
                    contents=message
                )

                return jsonify({"reply": response.text})

            except errors.ServerError as e:
                if attempt == 2:
                    raise

                print(f"Gemini busy. Retry {attempt + 1}/2")
                time.sleep(2 ** (attempt + 1))

        return jsonify({"error": "Please try again later"}), 503

    except Exception as e:
        print("ERROR:", repr(e))

        return jsonify({
            "error": str(e)
        }), 500


if __name__ == "__main__":
    app.run(debug=True)


