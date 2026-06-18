import numpy as np
from datetime import datetime, timedelta

def predict_weekly_performance(student_id):
    try:
        np.random.seed(hash(student_id) % 2**32)

        base_score = np.random.uniform(70, 90)
        trend = np.random.choice([-0.5, 0, 0.5, 1.0])

        predictions = {
            'student_id': student_id,
            'prediction_date': datetime.now().isoformat(),
            'predicted_week': (datetime.now() + timedelta(weeks=1)).strftime('%Y-W%W'),
            'overall_score': min(100, base_score + trend),
            'confidence': np.random.uniform(0.7, 0.95),
            'daily_predictions': [
                {
                    'day': (datetime.now() + timedelta(days=i)).strftime('%A'),
                    'predicted_tasks': np.random.randint(3, 8),
                    'predicted_hours': np.random.uniform(4, 8),
                    'completion_likelihood': np.random.uniform(0.7, 0.95),
                } for i in range(7)
            ],
            'trend_analysis': {
                'current_trend': 'improving' if trend > 0 else 'stable' if trend == 0 else 'declining',
                'streak_likelihood': np.random.uniform(0.6, 0.95),
                'risk_of_missing_deadline': np.random.uniform(0, 0.3),
            },
            'recommendations': generate_recommendations(base_score, trend),
        }
        return predictions

    except Exception as e:
        print(f"Error predicting performance: {str(e)}")
        raise

def generate_recommendations(score, trend):
    recommendations = []

    if score < 75:
        recommendations.append("Focus on completing pending tasks to improve score")
        recommendations.append("Increase daily task submission rate")

    if trend < 0:
        recommendations.append("Performance is declining - consider reviewing work process")
        recommendations.append("Seek guidance from mentors/teachers")

    if score > 85 and trend >= 0:
        recommendations.append("Maintain current pace and quality")
        recommendations.append("Consider taking on more challenging tasks")

    recommendations.append("Regular communication with supervisors is key")
    recommendations.append("Document your progress consistently")

    return recommendations[:3]

def get_cohort_performance(branch, year):
    try:
        np.random.seed(hash(f"{branch}{year}") % 2**32)

        return {
            'branch': branch,
            'year': year,
            'average_score': np.random.uniform(75, 85),
            'median_score': np.random.uniform(73, 83),
            'top_scorer': np.random.uniform(92, 99),
            'students_at_risk': np.random.randint(2, 8),
            'performance_distribution': {
                'excellent': np.random.randint(5, 15),
                'good': np.random.randint(15, 30),
                'average': np.random.randint(20, 40),
                'below_average': np.random.randint(2, 8),
            },
            'trends': [
                {
                    'week': f'Week {i}',
                    'average_score': np.random.uniform(74, 86),
                } for i in range(1, 5)
            ],
        }

    except Exception as e:
        print(f"Error getting cohort performance: {str(e)}")
        raise

def predict_semester_performance(student_id, current_score, completed_percentage):
    try:
        weeks_remaining = 16 - int(completed_percentage / 100 * 16)

        predicted_final_score = current_score * (1 + np.random.uniform(-0.1, 0.15))
        predicted_final_score = min(100, max(0, predicted_final_score))

        return {
            'student_id': student_id,
            'current_score': current_score,
            'current_progress': completed_percentage,
            'weeks_remaining': weeks_remaining,
            'predicted_final_score': round(predicted_final_score, 2),
            'grade_prediction': get_grade(predicted_final_score),
            'confidence_interval': {
                'lower': round(max(0, predicted_final_score - 5), 2),
                'upper': round(min(100, predicted_final_score + 5), 2),
            },
            'key_milestones': [
                {
                    'week': f'Week {i}',
                    'milestone': f'Complete {i * 6}% of semester goals',
                } for i in range(1, 6)
            ],
        }

    except Exception as e:
        print(f"Error predicting semester performance: {str(e)}")
        raise

def get_grade(score):
    if score >= 90:
        return 'A'
    elif score >= 80:
        return 'B'
    elif score >= 70:
        return 'C'
    elif score >= 60:
        return 'D'
    else:
        return 'F'
