import math
from flask import Flask, render_template, request, jsonify

app = Flask(__name__)

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/hub')
def hub():
    return render_template('hub.html')

@app.route('/subsidy')
def subsidy():
    return render_template('subsidy.html')

@app.route('/tracker')
def tracker():
    return render_template('tracker.html')

@app.route('/map')
def map_view():
    return render_template('map.html')

@app.route('/scanner')
def scanner():
    return render_template('scanner.html')

@app.route('/learn')
def learn():
    return render_template('learn.html')

@app.route('/dashboard')
def dashboard():
    return render_template('dashboard.html')

@app.route('/chat', methods=['POST'])
def chat_alias():
    return chatbot()

# API endpoints for calculators

@app.route('/api/calculator/solar', methods=['POST'])
def calculate_solar():
    data = request.json
    roof_area = float(data.get('roof_area', 0))
    monthly_bill = float(data.get('monthly_bill', 0))
    
    # 1 sq meter = ~0.15 kW system. Cost ~ ₹60,000 per kW in India.
    system_size_kw = roof_area * 0.15
    estimated_cost = system_size_kw * 60000
    # Assuming 1kW saves roughly ₹1,500 per month
    monthly_savings = system_size_kw * 1500
    
    return jsonify({
        "system_size_kw": round(float(system_size_kw), 2),
        "estimated_cost": round(float(estimated_cost), 2),
        "estimated_monthly_savings": round(float(monthly_savings), 2)
    })

@app.route('/api/tracker/predict', methods=['POST'])
def predict_bill_and_co2():
    data = request.json
    units = float(data.get('units', 0)) # in kWh
    
    # Bill prediction (Tiered logic in INR)
    # 0-100: ₹3, 101-300: ₹5, 301+: ₹8
    bill = 0
    if units <= 100:
        bill = units * 3.0
    elif units <= 300:
        bill = (100 * 3.0) + ((units - 100) * 5.0)
    else:
        bill = (100 * 3.0) + (200 * 5.0) + ((units - 300) * 8.0)
        
    # Fixed charges
    bill += 150.0 
    
    # CO2 calculation (approx 0.82 kg CO2 per kWh in India)
    co2_kg = units * 0.82
    
    alerts = []
    high_bill_alert = False
    
    if bill > 2500:
        high_bill_alert = True
        alerts.append("CRITICAL: Your predicted bill exceeds ₹2500! Immediate action recommended.")
        alerts.append("Optimization: Set AC thermostat to 24°C to save up to 25% on cooling.")
        alerts.append("Optimization: Turn off standby appliances. Phantom loads can add ₹300-500 to your bill.")
        alerts.append("Smart Reminder: Avoid running washing machines or water heaters during peak evening hours (6 PM - 10 PM).")
    
    if units > 400 and not high_bill_alert:
        alerts.append("High Electricity Usage! Switch to 5-star rated or LED appliances.")
        alerts.append("Optimization: Try to utilize natural lighting during the day.")
    elif units > 200:
        alerts.append("Moderate usage. Ensure AC filters are cleaned regularly to maximize efficiency.")
        
    return jsonify({
        "predicted_bill": round(float(bill), 2),
        "co2_emissions_kg": round(float(co2_kg), 2),
        "high_bill_alert": high_bill_alert,
        "alerts": alerts
    })

@app.route('/api/chat', methods=['POST'])
def chatbot():
    data = request.json
    if not data:
        return jsonify({'reply': "I didn't receive any message. How can I help you today?"})
        
    user_message = data.get('message', '').lower()
    
    # Advanced keywords and responses
    if any(k in user_message for k in ['hello', 'hi', 'hey']):
        reply = "Hello! I am Energy Bridge AI. I can help you with solar adoption, bill reduction, and clean energy tips. What's on your mind?"
    elif 'solar' in user_message:
        if 'cost' in user_message:
            reply = "Residential solar installation in India typically costs between ₹60,000 to ₹80,000 per kW before subsidies. You can get up to 40% subsidy under the PM-Surya Ghar Scheme!"
        elif 'subsidy' in user_message or 'scheme' in user_message:
            reply = "The PM-Surya Ghar: Muft Bijli Yojana provides generous subsidies for rooftop solar. For a 3kW system, you can get around ₹78,000 in support!"
        else:
            reply = "Solar energy is the cleanest way to power your home. It reduces your carbon footprint and can eliminate your electricity bill over time. Would you like to know about costs or subsidies?"
    elif 'ac' in user_message or 'air condition' in user_message:
        reply = "Air conditioners are energy-intensive. To save: 1. Set the temp to 24°C (saves ~6% per degree). 2. Use 'Dry Mode' in humid weather. 3. Ensure your room is well-insulated."
    elif 'bill' in user_message or 'reduce' in user_message or 'save' in user_message:
        reply = "To slash your electricity bill: 1. Switch to BLDC fans and LED bulbs. 2. Unplug 'vampire' appliances when not in use. 3. Use heavy appliances like washing machines during off-peak hours (morning/afternoon)."
    elif 'wind' in user_message:
        reply = "Wind energy is powerful! While harder for individual homes, community wind projects are growing. They work best in coastal or hilly regions with steady breeze."
    elif 'co2' in user_message or 'carbon' in user_message or 'emission' in user_message:
        reply = "The average Indian household emits about 0.82kg of CO2 for every unit (kWh) of electricity used. Switching to solar can offset tons of CO2 annually!"
    else:
        reply = "That's an interesting question! While I'm still learning, I recommend checking our Energy Hub for specific calculators or our Subsidy page for financial help."
        
    return jsonify({ 'reply': reply })

@app.route('/api/dashboard/stats', methods=['GET'])
def dashboard_stats():
    # Return dummy aggregated statistics for Chart.js
    return jsonify({
        "usage_trends": {
            "months": ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul"],
            "consumption": [420, 390, 450, 480, 520, 600, 580],
            "savings": [15, 20, 35, 45, 60, 85, 110]
        },
        "renewable_adoption": {
            "labels": ["Solar Power", "Wind Energy", "Grid (Fossil)", "Grid (Renewable/Hydro)"],
            "values": [35, 10, 40, 15]
        }
    })

if __name__ == '__main__':
    app.run(debug=True, port=5000)
