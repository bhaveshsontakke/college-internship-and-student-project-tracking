# College Internship & Project Tracking System

A modern, full-stack web application for managing college internships and projects. Students can upload projects, resumes, and daily progress updates, while teachers and principals monitor activities through comprehensive dashboards and analytics.

## 🌟 Features

### Student Features
- **Profile Management**: Upload resume, profile photo, and manage personal information
- **Project Management**: Create, edit, and track internship projects with file uploads
- **Daily Task Reporting**: Submit daily progress updates with screenshots and blockers
- **Progress Tracking**: View task history and project timeline
- **Notifications**: Receive deadline reminders and approval notifications
- **Analytics**: View personal performance metrics and predictions

### Teacher/Admin Features
- **Student Monitoring**: View and filter all students by branch/year
- **Task Management**: Approve/reject task submissions and provide feedback
- **Project Tracking**: Monitor student project progress
- **Announcements**: Create and manage announcements for students
- **Reporting**: Download student reports in PDF format
- **Search & Filter**: Advanced search functionality

### Principal Features
- **Dashboard Analytics**: System-wide statistics and KPIs
- **Department Analytics**: Branch-wise performance tracking
- **Charts & Graphs**: Visual representation of data using Recharts
- **Top Performers**: Identify and highlight top-performing students
- **Weekly Reports**: Generate comprehensive weekly performance reports
- **Bulk Downloads**: Export data to PDF/Excel format

## 🏗️ Project Structure

```
college-internship-tracker/
├── frontend/              # React + Tailwind CSS application
│   ├── src/
│   │   ├── components/   # Reusable React components
│   │   ├── pages/        # Page components
│   │   ├── services/     # API services
│   │   ├── stores/       # State management (Zustand)
│   │   ├── App.jsx       # Main app component
│   │   └── main.jsx      # Entry point
│   └── package.json
├── backend/              # Node.js + Express API
│   ├── routes/           # API routes
│   ├── controllers/      # Route controllers
│   ├── models/           # MongoDB schemas
│   ├── middleware/       # Auth & utility middleware
│   ├── services/         # Business logic
│   ├── config/           # Configuration files
│   ├── server.js         # Main server file
│   └── package.json
├── python/               # Python Flask services
│   ├── services/         # Analytics, PDF generation, AI
│   ├── app.py           # Flask application
│   └── requirements.txt
└── README.md
```

## 🛠️ Tech Stack

### Frontend
- **React 18** - UI library
- **Vite** - Build tool
- **Tailwind CSS** - Styling
- **React Router** - Routing
- **Zustand** - State management
- **Axios** - HTTP client
- **Framer Motion** - Animations
- **Recharts** - Charts & graphs
- **Socket.io** - Real-time notifications

### Backend
- **Node.js** - Runtime
- **Express.js** - Web framework
- **MongoDB** - Database
- **Mongoose** - ODM
- **JWT** - Authentication
- **Multer** - File uploads
- **Socket.io** - WebSockets

### Python Services
- **Flask** - Web framework
- **ReportLab** - PDF generation
- **Pandas** - Data analysis
- **NumPy** - Numerical computing

## 📋 Prerequisites

- Node.js 16+ and npm
- Python 3.8+
- MongoDB (local or Atlas)
- Git

## 🚀 Installation & Setup

### 1. Clone Repository
```bash
git clone <repository-url>
cd college-internship-tracker
```

### 2. Backend Setup
```bash
cd backend

# Copy environment file
cp .env.example .env

# Install dependencies
npm install

# Start the server
npm run dev
```

Server runs on: `http://localhost:5000`

### 3. Frontend Setup
```bash
cd frontend

# Copy environment file
cp .env.example .env

# Install dependencies
npm install

# Start development server
npm run dev
```

Frontend runs on: `http://localhost:5173`

### 4. Python Services Setup
```bash
cd python

# Create virtual environment
python -m venv venv

# Activate virtual environment
# On Windows:
venv\Scripts\activate
# On macOS/Linux:
source venv/bin/activate

# Copy environment file
cp .env.example .env

# Install dependencies
pip install -r requirements.txt

# Start Flask server
python app.py
```

Python service runs on: `http://localhost:5001`

### 5. Database Setup

#### Option A: Local MongoDB
```bash
# Install MongoDB Community Edition
# Start MongoDB service
```

#### Option B: MongoDB Atlas (Cloud)
1. Create account at [mongodb.com/cloud/atlas](https://www.mongodb.com/cloud/atlas)
2. Create a cluster
3. Get connection string
4. Update `MONGODB_URI` in `.env` files

## 📚 API Documentation

### Authentication Endpoints
```
POST /api/auth/register      - Register new student
POST /api/auth/login         - Login (Student/Teacher/Principal)
GET  /api/auth/verify        - Verify token
```

### Student Endpoints
```
GET  /api/students/me                 - Get profile
PUT  /api/students/me                 - Update profile
POST /api/students/me/resume          - Upload resume
GET  /api/students/me/stats           - Get stats
GET  /api/students                    - Get all students (teacher only)
GET  /api/students/:id                - Get student by ID
```

### Project Endpoints
```
POST   /api/projects              - Create project
GET    /api/projects/my-projects  - Get my projects
GET    /api/projects/:id          - Get project details
PUT    /api/projects/:id          - Update project
DELETE /api/projects/:id          - Delete project
POST   /api/projects/:id/files    - Upload files
POST   /api/projects/:id/remarks  - Add remarks
```

### Task Endpoints
```
POST   /api/tasks              - Submit task
GET    /api/tasks/my-tasks     - Get my tasks
GET    /api/tasks/:id          - Get task details
PUT    /api/tasks/:id          - Update task
POST   /api/tasks/:id/files    - Upload files
POST   /api/tasks/:id/approve  - Approve task (teacher)
POST   /api/tasks/:id/reject   - Reject task (teacher)
```

### Python Services Endpoints
```
POST /api/generate-report         - Generate PDF report
POST /api/analytics               - Get analytics
POST /api/generate-summary        - Generate AI summary
POST /api/predict-performance     - Predict weekly performance
POST /api/bulk-report             - Generate bulk report
```

## 🔐 Authentication

### Login Credentials (Demo)
- **Student**: `student@example.com` / `password123`
- **Teacher**: `teacher@example.com` / `password123`
- **Principal**: `principal@example.com` / `password123`

## 📁 File Upload

Files are stored in `backend/uploads/` directory. Supported file types:
- **Documents**: PDF, DOC, DOCX, TXT
- **Images**: JPG, JPEG, PNG, GIF, WEBP
- **Archives**: ZIP, RAR

Max file size: 10MB

## 🌙 Dark Mode

The application includes automatic dark mode support. Toggle dark mode using the theme button in the navbar.

## 📊 Dashboard Features

### Student Dashboard
- Personal statistics
- Project list and progress
- Daily task submission
- Activity timeline
- Notifications

### Teacher Dashboard
- Student list with filters
- Task monitoring and approval
- Project tracking
- Remarks and feedback
- Report downloads

### Principal Dashboard
- System statistics
- Department-wise analytics
- Weekly activity charts
- Top performers list
- Bulk report generation

## 🔧 Development

### Running Tests
```bash
# Backend
cd backend
npm test

# Frontend
cd frontend
npm test
```

### Building for Production

**Frontend:**
```bash
cd frontend
npm run build
```

**Backend:**
No build required for Node.js/Express

**Python:**
```bash
cd python
# Keep virtual environment for production
```

## 📦 Deployment

### Frontend (Vercel)
```bash
npm install -g vercel
vercel
```

### Backend (Render/Railway)
1. Push code to GitHub
2. Connect repository to Render/Railway
3. Set environment variables
4. Deploy

### Python Services (Render/Railway)
Similar to backend setup

## 🔒 Security Features

- **Password Hashing**: bcryptjs
- **JWT Authentication**: Secure token-based auth
- **CORS Protection**: Configured CORS policies
- **File Validation**: Type and size validation
- **Input Sanitization**: Protected against XSS
- **Protected Routes**: Role-based access control
- **httpOnly Cookies**: Secure token storage (optional)

## 📈 Performance

- Responsive design for all devices
- Lazy loading of components
- Image optimization
- Database indexing
- API response caching (optional)

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see LICENSE file for details.

## 👥 Authors

- **Your Name** - Full Stack Developer

## 📞 Support

For support, email support@collegetracker.com or open an issue on GitHub.

## 🎯 Future Enhancements

- [ ] Email notifications
- [ ] Mobile app (React Native)
- [ ] Integration with GitHub API
- [ ] Advanced AI-powered analytics
- [ ] Blockchain certificates
- [ ] Video conferencing integration
- [ ] Real-time collaboration tools
- [ ] Machine learning predictions

## 🙏 Acknowledgments

- React documentation
- MongoDB documentation
- Tailwind CSS community
- ReportLab developers
- All contributors and testers

---

**Happy Tracking! 🎓**
#   c o l l e g e - i n t e r n s h i p - a n d - s t u d e n t - p r o j e c t - t r a c k i n g  
 #   c o l l e g e - i n t e r n s h i p - a n d - s t u d e n t - p r o j e c t - t r a c k i n g  
 #   c o l l e g e - i n t e r n s h i p - a n d - s t u d e n t - p r o j e c t - t r a c k i n g  
 