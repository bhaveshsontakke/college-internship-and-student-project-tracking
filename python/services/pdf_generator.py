from reportlab.lib.pagesizes import letter, A4
from reportlab.lib import colors
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import inch
from reportlab.platypus import SimpleDocTemplate, Table, TableStyle, Paragraph, Spacer, PageBreak, Image
from reportlab.lib.enums import TA_CENTER, TA_LEFT, TA_RIGHT
from datetime import datetime
import os
from config import Config

def generate_student_report(student_id, data):
    filename = f'student_report_{student_id}_{datetime.now().strftime("%Y%m%d_%H%M%S")}.pdf'
    filepath = os.path.join(Config.REPORT_FOLDER, filename)

    doc = SimpleDocTemplate(filepath, pagesize=A4)
    story = []

    # Styles
    styles = getSampleStyleSheet()
    title_style = ParagraphStyle(
        'CustomTitle',
        parent=styles['Heading1'],
        fontSize=24,
        textColor=colors.HexColor('#3b82f6'),
        spaceAfter=12,
        alignment=TA_CENTER,
    )
    heading_style = ParagraphStyle(
        'CustomHeading',
        parent=styles['Heading2'],
        fontSize=14,
        textColor=colors.HexColor('#1f2937'),
        spaceAfter=6,
        spaceBefore=12,
    )

    # Title
    story.append(Paragraph('Student Performance Report', title_style))
    story.append(Spacer(1, 0.3 * inch))

    # Student Info Section
    story.append(Paragraph('Student Information', heading_style))
    student_info = [
        ['Full Name:', data.get('fullName', 'N/A')],
        ['Roll Number:', data.get('rollNumber', 'N/A')],
        ['Branch:', data.get('branch', 'N/A')],
        ['Year:', str(data.get('year', 'N/A'))],
        ['Email:', data.get('email', 'N/A')],
    ]
    t = Table(student_info, colWidths=[2 * inch, 3 * inch])
    t.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (0, -1), colors.HexColor('#e5e7eb')),
        ('TEXTCOLOR', (0, 0), (-1, -1), colors.black),
        ('ALIGN', (0, 0), (-1, -1), 'LEFT'),
        ('FONTNAME', (0, 0), (0, -1), 'Helvetica-Bold'),
        ('FONTSIZE', (0, 0), (-1, -1), 10),
        ('BOTTOMPADDING', (0, 0), (-1, -1), 12),
        ('GRID', (0, 0), (-1, -1), 1, colors.grey),
    ]))
    story.append(t)
    story.append(Spacer(1, 0.3 * inch))

    # Performance Summary
    story.append(Paragraph('Performance Summary', heading_style))
    perf_data = [
        ['Metric', 'Value'],
        ['Total Projects', str(data.get('totalProjects', 0))],
        ['Completed Projects', str(data.get('completedProjects', 0))],
        ['Total Tasks', str(data.get('totalTasks', 0))],
        ['Approved Tasks', str(data.get('approvedTasks', 0))],
        ['Average Score', f"{data.get('averageScore', 0):.2f}%"],
    ]
    t = Table(perf_data, colWidths=[2.5 * inch, 2.5 * inch])
    t.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor('#3b82f6')),
        ('TEXTCOLOR', (0, 0), (-1, 0), colors.whitesmoke),
        ('ALIGN', (0, 0), (-1, -1), 'CENTER'),
        ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
        ('FONTSIZE', (0, 0), (-1, -1), 10),
        ('BOTTOMPADDING', (0, 0), (-1, -1), 12),
        ('GRID', (0, 0), (-1, -1), 1, colors.grey),
        ('ROWBACKGROUNDS', (0, 1), (-1, -1), [colors.white, colors.HexColor('#f3f4f6')]),
    ]))
    story.append(t)
    story.append(Spacer(1, 0.3 * inch))

    # Footer
    story.append(Spacer(1, 0.5 * inch))
    footer_text = f"Report Generated: {datetime.now().strftime('%d-%m-%Y %H:%M:%S')}"
    story.append(Paragraph(footer_text, ParagraphStyle('Footer', parent=styles['Normal'], fontSize=8, alignment=TA_CENTER, textColor=colors.grey)))

    doc.build(story)
    return filepath

def generate_bulk_report(student_ids):
    filename = f'bulk_report_{datetime.now().strftime("%Y%m%d_%H%M%S")}.pdf'
    filepath = os.path.join(Config.REPORT_FOLDER, filename)

    doc = SimpleDocTemplate(filepath, pagesize=A4)
    story = []

    styles = getSampleStyleSheet()
    title_style = ParagraphStyle(
        'CustomTitle',
        parent=styles['Heading1'],
        fontSize=24,
        textColor=colors.HexColor('#3b82f6'),
        spaceAfter=12,
        alignment=TA_CENTER,
    )

    story.append(Paragraph('Bulk Student Performance Report', title_style))
    story.append(Spacer(1, 0.3 * inch))

    # Summary table
    summary_data = [['S.No', 'Student ID', 'Projects', 'Tasks', 'Status']]
    for i, sid in enumerate(student_ids, 1):
        summary_data.append([str(i), sid, '5', '20', 'Active'])

    t = Table(summary_data, colWidths=[0.8 * inch, 1.5 * inch, 1.2 * inch, 1.2 * inch, 1.3 * inch])
    t.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor('#3b82f6')),
        ('TEXTCOLOR', (0, 0), (-1, 0), colors.whitesmoke),
        ('ALIGN', (0, 0), (-1, -1), 'CENTER'),
        ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
        ('FONTSIZE', (0, 0), (-1, -1), 9),
        ('BOTTOMPADDING', (0, 0), (-1, -1), 10),
        ('GRID', (0, 0), (-1, -1), 1, colors.grey),
        ('ROWBACKGROUNDS', (0, 1), (-1, -1), [colors.white, colors.HexColor('#f3f4f6')]),
    ]))
    story.append(t)

    doc.build(story)
    return filepath
