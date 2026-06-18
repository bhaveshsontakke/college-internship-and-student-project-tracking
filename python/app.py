from flask import Flask, jsonify, request
from flask_cors import CORS
from config import Config
import os

app = Flask(__name__)
app.config.from_object(Config)
CORS(app)

# Import services
from services import pdf_generator, analytics, ai_summary, performance_prediction

@app.route('/health', methods=['GET'])
def health():
    return jsonify({'status': 'Python service is running'})

@app.route('/api/generate-report', methods=['POST'])
def generate_report():
    try:
        data = request.get_json()
        student_id = data.get('studentId')

        report_path = pdf_generator.generate_student_report(student_id, data)
        return jsonify({
            'success': True,
            'message': 'Report generated successfully',
            'reportPath': report_path
        })
    except Exception as e:
        return jsonify({'success': False, 'message': str(e)}), 500

@app.route('/api/analytics', methods=['POST'])
def get_analytics():
    try:
        data = request.get_json()
        student_id = data.get('studentId')

        analytics_data = analytics.analyze_student_activity(student_id)
        return jsonify({
            'success': True,
            'data': analytics_data
        })
    except Exception as e:
        return jsonify({'success': False, 'message': str(e)}), 500

@app.route('/api/generate-summary', methods=['POST'])
def generate_summary():
    try:
        data = request.get_json()
        activities = data.get('activities', [])

        summary = ai_summary.generate_summary(activities)
        return jsonify({
            'success': True,
            'summary': summary
        })
    except Exception as e:
        return jsonify({'success': False, 'message': str(e)}), 500

@app.route('/api/predict-performance', methods=['POST'])
def predict_performance():
    try:
        data = request.get_json()
        student_id = data.get('studentId')

        prediction = performance_prediction.predict_weekly_performance(student_id)
        return jsonify({
            'success': True,
            'prediction': prediction
        })
    except Exception as e:
        return jsonify({'success': False, 'message': str(e)}), 500

@app.route('/api/bulk-report', methods=['POST'])
def generate_bulk_report():
    try:
        data = request.get_json()
        student_ids = data.get('studentIds', [])

        report_path = pdf_generator.generate_bulk_report(student_ids)
        return jsonify({
            'success': True,
            'message': 'Bulk report generated successfully',
            'reportPath': report_path
        })
    except Exception as e:
        return jsonify({'success': False, 'message': str(e)}), 500

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5001, debug=True)
