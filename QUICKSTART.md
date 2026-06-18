# Quick Start Guide

## 🚀 Get Started in 5 Minutes

### Prerequisites Check
- ✅ Node.js 16+ installed
- ✅ Python 3.8+ installed
- ✅ MongoDB running (local or Atlas)
- ✅ Git installed

### Step 1: Clone & Setup
```bash
git clone <repo>
cd college-internship-tracker
```

### Step 2: Backend Setup (Terminal 1)
```bash
cd backend
cp .env.example .env

# Edit .env and update MONGODB_URI if needed

npm install
npm run dev
```
✅ Backend running at `http://localhost:5000`

### Step 3: Frontend Setup (Terminal 2)
```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```
✅ Frontend running at `http://localhost:5173`

### Step 4: Python Services (Terminal 3)
```bash
cd python

# Windows
python -m venv venv
venv\Scripts\activate

# macOS/Linux
python -m venv venv
source venv/bin/activate

# All platforms
pip install -r requirements.txt
python app.py
```
✅ Python service running at `http://localhost:5001`

## 🔓 Login with Demo Accounts

### Student Account
- Email: `student@example.com`
- Password: `password123`
- Role: Student

### Teacher Account
- Email: `teacher@example.com`
- Password: `password123`
- Role: Teacher

### Principal Account
- Email: `principal@example.com`
- Password: `password123`
- Role: Principal

## 📱 Access the App

Open `http://localhost:5173` in your browser

## 🛑 Stop Services

Press `Ctrl+C` in each terminal to stop the services

## 📋 Features to Explore

1. **Home Page**: Landing page with features overview
2. **Authentication**: Register as student or login with demo accounts
3. **Student Dashboard**: Upload projects, submit daily tasks, view stats
4. **Teacher Dashboard**: Monitor students, approve tasks, view reports
5. **Principal Dashboard**: Analytics, charts, performance metrics
6. **File Uploads**: Resume, project files, screenshots
7. **Dark Mode**: Toggle theme in navbar

## 🔧 Troubleshooting

### Port Already in Use
```bash
# Change port in .env or kill process
lsof -i :5000  # Find process on port 5000
kill -9 <PID>  # Kill process
```

### MongoDB Connection Error
- Ensure MongoDB is running
- Check MONGODB_URI in .env
- Use MongoDB Atlas cloud if local doesn't work

### CORS Issues
- Ensure all services running on correct ports
- Check CORS settings in backend/server.js

### Python Dependencies Issues
```bash
pip install --upgrade pip
pip install -r requirements.txt --force-reinstall
```

## 📚 Available Scripts

### Frontend
```bash
npm run dev       # Development server
npm run build     # Production build
npm run preview   # Preview build
```

### Backend
```bash
npm run dev       # Development with nodemon
npm start         # Production mode
```

### Python
```bash
python app.py              # Development
gunicorn app:app          # Production
```

## 🎯 Next Steps

1. Explore the codebase in `/frontend/src` and `/backend`
2. Customize dashboard components
3. Add more API endpoints as needed
4. Configure email notifications
5. Deploy to production

## 📞 Need Help?

Refer to the main README.md for:
- Complete API documentation
- Architecture details
- Deployment instructions
- Troubleshooting guide

Happy Coding! 🚀
