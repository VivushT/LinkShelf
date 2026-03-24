# Link Shelf - MERN Stack Bookmark Manager

A modern, full-stack bookmark management application built with the MERN stack (MongoDB, Express.js, React, Node.js). Link Shelf helps you organize, manage, and access your favorite websites with a clean, intuitive interface.

## 🚀 Features

- **Full CRUD Operations**: Add, edit, delete, and view bookmarks
- **Search & Filter**: Search by name or filter by category
- **Category Management**: Organize bookmarks with custom categories
- **Import/Export**: Backup and restore your bookmarks as JSON
- **Responsive Design**: Works perfectly on desktop, tablet, and mobile
- **Modern UI**: Clean, gradient-based design with smooth animations
- **Favicon Support**: Automatically displays website favicons
- **Real-time Updates**: Instant feedback for all operations

## 🛠️ Tech Stack

### Frontend
- **React 18** with Hooks
- **CSS3** with custom styling (no UI frameworks)
- **React Icons** for beautiful icons
- **Axios** for API communication

### Backend
- **Node.js** with Express.js
- **MongoDB** with Mongoose ODM
- **Express Validator** for input validation
- **Helmet** for security headers
- **CORS** for cross-origin requests

## 📋 Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** (v14 or higher)
- **npm** or **yarn**
- **MongoDB** (local installation) or **MongoDB Atlas** account

## 🚀 Quick Start

### 1. Clone the Repository

```bash
git clone <repository-url>
cd Link_Shelf
```

### 2. Install Dependencies

Install all dependencies for root, client, and server:

```bash
npm run install-all
```

Or install manually:

```bash
# Root dependencies
npm install

# Server dependencies
cd server && npm install

# Client dependencies
cd ../client && npm install
```

### 3. Set Up Environment Variables

#### For MongoDB Atlas (Recommended):

1. Create a free account at [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Create a new cluster
3. Get your connection string

#### For Local MongoDB:

Make sure MongoDB is running on your system.

#### Configure Environment:

Copy the example environment file:

```bash
cd server
cp .env.example .env
```

Edit the `.env` file with your configuration:

```env
# MongoDB Configuration
MONGO_URI=mongodb+srv://username:password@cluster.mongodb.net/link-shelf?retryWrites=true&w=majority
# Or for local MongoDB:
# MONGO_URI=mongodb://localhost:27017/link-shelf

# Server Configuration
PORT=5000
NODE_ENV=development

# CORS Configuration
FRONTEND_URL=http://localhost:3000
```

### 4. Run the Application

Start both the frontend and backend simultaneously:

```bash
# From the root directory
npm run dev
```

Or run them separately:

```bash
# Backend (from server directory)
npm run dev

# Frontend (from client directory)
npm start
```

### 5. Access the Application

- **Frontend**: [http://localhost:3000](http://localhost:3000)
- **Backend API**: [http://localhost:5000/api](http://localhost:5000/api)

## 📁 Project Structure

```
Link_Shelf/
├── client/                 # React frontend
│   ├── public/
│   │   ├── index.html
│   │   └── manifest.json
│   ├── src/
│   │   ├── components/     # React components
│   │   │   ├── BookmarkCard.js
│   │   │   BookmarkForm.js
│   │   │   BookmarkList.js
│   │   │   SearchBar.js
│   │   │   └── FilterDropdown.js
│   │   ├── services/       # API service layer
│   │   │   └── api.js
│   │   ├── App.js          # Main application component
│   │   ├── App.css         # Application styles
│   │   └── index.js        # Entry point
│   └── package.json
├── server/                 # Node.js backend
│   ├── controllers/
│   │   └── bookmarkController.js
│   ├── models/
│   │   └── Bookmark.js      # Mongoose model
│   ├── routes/
│   │   └── bookmarks.js    # Express routes
│   ├── .env.example        # Environment variables template
│   ├── server.js           # Main server file
│   └── package.json
├── package.json            # Root package.json
└── README.md
```

## 🔧 Available Scripts

### Root Directory
- `npm run dev` - Start both frontend and backend
- `npm run server` - Start backend only
- `npm run client` - Start frontend only
- `npm run install-all` - Install all dependencies
- `npm run build` - Build frontend for production
- `npm start` - Start production server

### Server Directory
- `npm start` - Start server in production mode
- `npm run dev` - Start server in development mode with nodemon

### Client Directory
- `npm start` - Start development server
- `npm run build` - Build for production
- `npm test` - Run tests
- `npm run eject` - Eject from Create React App

## 📚 API Endpoints

### Bookmarks
- `GET /api/bookmarks` - Get all bookmarks (with pagination)
- `GET /api/bookmarks/:id` - Get single bookmark
- `POST /api/bookmarks` - Create new bookmark
- `PUT /api/bookmarks/:id` - Update bookmark
- `DELETE /api/bookmarks/:id` - Delete bookmark

### Search & Filter
- `GET /api/bookmarks/search?q=query&category=cat` - Search bookmarks
- `GET /api/bookmarks/categories` - Get all unique categories

### Health Check
- `GET /api/health` - Check API status

## 🎨 UI Features

### Bookmark Card
- Automatic favicon display
- Truncated URLs for better layout
- Category badges
- Date added information
- Quick action buttons (Visit, Edit, Delete)

### Search & Filter
- Real-time search
- Category-based filtering
- Search result indicators

### Forms
- Client-side validation
- Server-side validation
- Error handling with visual feedback
- Loading states

### Responsive Design
- Mobile-first approach
- Grid layout that adapts to screen size
- Touch-friendly buttons on mobile

## 🔒 Security Features

- Input validation and sanitization
- SQL injection prevention (MongoDB-specific)
- XSS protection
- CORS configuration
- Security headers with Helmet
- Duplicate URL prevention

## 🚀 Deployment

### Frontend (React)
```bash
cd client
npm run build
# Deploy the build/ folder to your hosting service
```

### Backend (Node.js)
```bash
cd server
# Set NODE_ENV=production
npm start
```

### Environment Variables for Production
```env
NODE_ENV=production
MONGO_URI=your-production-mongodb-connection-string
PORT=80
FRONTEND_URL=https://your-domain.com
```

## 🐛 Troubleshooting

### Common Issues

1. **MongoDB Connection Error**
   - Ensure MongoDB is running (local) or connection string is correct (Atlas)
   - Check firewall settings for local MongoDB

2. **Port Already in Use**
   - Change the PORT in server/.env file
   - Kill processes using the port: `lsof -ti:5000 | xargs kill -9`

3. **CORS Errors**
   - Ensure FRONTEND_URL matches your frontend URL
   - Check that both servers are running

4. **Dependency Issues**
   - Delete node_modules and package-lock.json
   - Run `npm install` again

### Debug Mode

Enable debug logging by setting:
```env
NODE_ENV=development
DEBUG=link-shelf:*
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- React Icons for the beautiful icon library
- Google Favicon API for automatic favicon display
- MongoDB Atlas for hosting the database
- The MERN stack community for excellent documentation and tools
