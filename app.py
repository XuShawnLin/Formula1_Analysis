from flask import Flask, render_template, jsonify, request
import requests

app = Flask(__name__)

OPENF1_BASE_URL = "https://api.openf1.org/v1"

@app.route("/")
def index():
    return render_template("index.html")

@app.route("/api/sessions")
def get_sessions():
    """Fetch sessions from OpenF1 API."""
    year = request.args.get("year")
    circuit_name = request.args.get("circuit_name")
    
    params = {}
    if year:
        params["year"] = year
    if circuit_name:
        params["circuit_name"] = circuit_name
        
    try:
        response = requests.get(f"{OPENF1_BASE_URL}/sessions", params=params)
        response.raise_for_status()
        return jsonify(response.json())
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route("/api/laps")
def get_laps():
    """Fetch lap data for a specific session."""
    session_key = request.args.get("session_key")
    driver_number = request.args.get("driver_number")
    
    if not session_key:
        return jsonify({"error": "session_key is required"}), 400
        
    params = {"session_key": session_key}
    if driver_number:
        params["driver_number"] = driver_number
        
    try:
        response = requests.get(f"{OPENF1_BASE_URL}/laps", params=params)
        response.raise_for_status()
        return jsonify(response.json())
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route("/api/drivers")
def get_drivers():
    """Fetch driver details for a specific session."""
    session_key = request.args.get("session_key")
    
    if not session_key:
        return jsonify({"error": "session_key is required"}), 400
        
    try:
        response = requests.get(f"{OPENF1_BASE_URL}/drivers", params={"session_key": session_key})
        response.raise_for_status()
        return jsonify(response.json())
    except Exception as e:
        return jsonify({"error": str(e)}), 500

if __name__ == "__main__":
    app.run(debug=True, port=5000)
