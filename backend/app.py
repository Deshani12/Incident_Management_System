from flask import Flask, request, jsonify
from flask_cors import CORS
from pymongo import MongoClient
from bson import ObjectId
import os

# Initialize the Flask application
app = Flask(__name__)
CORS(app)

# MongoDB connection setup
MONGO_URI = "mongodb+srv://tharindudrm:incident123@cluster0.egbrs.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0"
client = MongoClient(MONGO_URI)
db = client.IncidentManagement  # database name
collection = db.incidents  # collection name


# Route to handle POST requests for reporting an incident
@app.route('/report-incident', methods=['POST'])
def report_incident():
    try:
        data = request.json
        if not data:
            return jsonify({'error': 'No data provided'}), 400
        
        # Add the 'status' field with 'Pending' as the default value
        data['status'] = 'Pending'

        # Insert the data into MongoDB
        collection.insert_one(data)
        return jsonify({'message': 'Incident reported successfully'}), 201

    except Exception as e:
        return jsonify({'error': str(e)}), 500
    
# Route to handle GET requests for view incident
@app.route('/incidents', methods=['GET'])
def get_incidents():
    query_params = {}
    category = request.args.get('category')
    status = request.args.get('status')
    search = request.args.get('search')  

    if category:
        query_params['category'] = category
    if status:
        query_params['status'] = status
    if search:
        # 'search' should check both 'incidentTitle' and 'description'
        query_params['$or'] = [{'incidentTitle': {'$regex': search, '$options': 'i'}},
                                {'description': {'$regex': search, '$options': 'i'}}]

    try:
        incidents = list(collection.find(query_params))
        for incident in incidents:
            incident['_id'] = str(incident['_id'])  # Convert ObjectId to string for JSON serialization
        return jsonify(incidents), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500
    

# Route to handle GET requests for a single incident by ID
@app.route('/incidents/<id>', methods=['GET'])
def get_incident(id):
    try:
        incident = collection.find_one({"_id": ObjectId(id)})
        if incident:
            incident['_id'] = str(incident['_id'])  # Convert ObjectId to string for JSON serialization
            return jsonify(incident), 200
        else:
            return jsonify({'error': 'Incident not found'}), 404
    except Exception as e:
        return jsonify({'error': str(e)}), 500


# Run the Flask application
if __name__ == '__main__':
    app.run(debug=True, port=5001)  # Running port
