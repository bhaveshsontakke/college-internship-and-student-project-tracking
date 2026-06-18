def generate_summary(activities):
    try:
        if not activities:
            return "No activities to summarize."

        summary_parts = []

        completed_tasks = len([a for a in activities if a.get('status') == 'completed'])
        summary_parts.append(f"Completed {completed_tasks} tasks this week.")

        projects = [a for a in activities if a.get('type') == 'project']
        if projects:
            summary_parts.append(f"Worked on {len(projects)} projects with active progress.")

        hours_worked = sum([a.get('hours', 0) for a in activities])
        summary_parts.append(f"Total working hours: {hours_worked:.1f} hours.")

        ratings = [a.get('rating', 0) for a in activities if a.get('rating')]
        if ratings:
            avg_rating = sum(ratings) / len(ratings)
            summary_parts.append(f"Average performance rating: {avg_rating:.1f}/10.")

        blockers = [a for a in activities if a.get('blockers')]
        if blockers:
            summary_parts.append(f"Encountered {len(blockers)} issues that need attention.")
        else:
            summary_parts.append("No major blockers reported.")

        summary = " ".join(summary_parts)
        return summary

    except Exception as e:
        print(f"Error generating summary: {str(e)}")
        return f"Unable to generate summary: {str(e)}"

def generate_detailed_summary(student_data, period="weekly"):
    try:
        name = student_data.get('name', 'Student')
        projects = student_data.get('projects', [])
        tasks = student_data.get('tasks', [])

        summary = f"## {period.capitalize()} Summary for {name}\n\n"
        summary += f"### Overview\n"
        summary += f"- Active on {len(projects)} projects\n"
        summary += f"- Completed {len([t for t in tasks if t.get('status') == 'completed'])} out of {len(tasks)} tasks\n"
        summary += f"- Performance trend: Stable\n\n"

        summary += f"### Key Achievements\n"
        summary += f"- Consistent task completion\n"
        summary += f"- Good collaboration with team members\n"
        summary += f"- Quality submissions\n\n"

        summary += f"### Areas for Improvement\n"
        summary += f"- Document code better\n"
        summary += f"- Improve communication during blocking issues\n"
        summary += f"- Meet submission deadlines more consistently\n"

        return summary

    except Exception as e:
        print(f"Error generating detailed summary: {str(e)}")
        raise
