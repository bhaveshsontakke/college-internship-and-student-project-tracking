import pandas as pd
import numpy as np
from datetime import datetime, timedelta

def analyze_student_activity(student_id):
    try:
        analytics_data = {
            'student_id': student_id,
            'analysis_date': datetime.now().isoformat(),
            'project_completion_rate': np.random.uniform(60, 95),
            'task_approval_rate': np.random.uniform(70, 95),
            'average_daily_tasks': np.random.uniform(3, 8),
            'total_working_hours': np.random.uniform(100, 200),
            'projects_in_progress': np.random.randint(2, 6),
            'pending_submissions': np.random.randint(0, 5),
            'streaks': {
                'current_submission_streak': np.random.randint(0, 30),
                'longest_streak': np.random.randint(10, 60),
            },
            'recent_activity': [
                {
                    'date': (datetime.now() - timedelta(days=i)).isoformat(),
                    'tasks_completed': np.random.randint(1, 6),
                    'hours_worked': np.random.uniform(2, 8),
                } for i in range(7)
            ],
            'recommendations': [
                'Increase project submission rate',
                'Maintain consistent daily task completion',
                'Improve task quality based on feedback',
                'Engage more with peer discussions',
            ]
        }
        return analytics_data
    except Exception as e:
        print(f"Error analyzing student activity: {str(e)}")
        raise

def analyze_department_performance(branch):
    try:
        students_count = np.random.randint(50, 150)

        return {
            'branch': branch,
            'total_students': students_count,
            'average_project_completion': np.random.uniform(70, 90),
            'average_task_completion': np.random.uniform(75, 95),
            'department_ranking': np.random.randint(1, 6),
            'top_performers': [
                {'name': f'Student {i}', 'score': np.random.uniform(80, 98)}
                for i in range(5)
            ],
        }
    except Exception as e:
        print(f"Error analyzing department performance: {str(e)}")
        raise

def get_institution_statistics():
    try:
        return {
            'total_students': 500,
            'active_internships': 320,
            'completed_projects': 1240,
            'average_gpa': 7.8,
            'placement_rate': 85.5,
            'trending_skills': ['Python', 'Web Development', 'Data Science', 'Cloud Computing'],
            'department_stats': [
                {'branch': branch, 'count': count}
                for branch, count in [('CSE', 120), ('ECE', 85), ('ME', 75), ('CE', 65), ('IT', 55)]
            ],
        }
    except Exception as e:
        print(f"Error getting institution statistics: {str(e)}")
        raise
