# TrackerExpense – Personal Expense Management System

## 1. Project Description

TrackerExpense is a full-stack expense management application developed using the MERN stack (MongoDB, Express.js, React.js, and Node.js).

The application helps users manage their personal finances by recording income and expenses, monitoring transactions, and viewing financial summaries through a dashboard.

The main objective is to make personal financial tracking easier, more organized, and accessible through a web application.

## 2. Features and Functionality

- **User Authentication:** Secure user registration and login using JWT authentication.
- **Income Management:** Add and manage income records.
- **Expense Management:** Record and manage daily expenses.
- **Dashboard Overview:** View financial summaries and track income and expenses.
- **REST API Integration:** Frontend communicates with backend APIs.
- **Database Integration:** MongoDB stores application and transaction data.
- **Protected Routes:** Authentication middleware protects relevant backend routes.

## 3. Technologies Used

### Frontend
- React.js
- JavaScript
- HTML5
- CSS3
- Axios / Fetch API (as implemented)

### Backend
- Node.js
- Express.js
- REST APIs
- JWT Authentication
- Mongoose

### Database
- MongoDB

### Development Tools
- Visual Studio Code
- Git and GitHub
- Postman
- Code0 VS Code Extension

## 4. Application Architecture

The application follows a client-server architecture.

```text
              USER
                |
                v
       REACT FRONTEND
                |
          HTTP Requests
                |
                v
       NODE.JS + EXPRESS
                |
        Authentication
          Middleware
                |
                v
       CONTROLLERS / APIs
                |
                v
           MONGOOSE
                |
                v
            MONGODB
```

### Architecture Explanation

1. The React frontend provides the user interface.
2. The frontend sends HTTP requests to the backend.
3. Express.js handles API requests and routes.
4. Authentication middleware verifies protected requests.
5. Controllers process business logic.
6. Mongoose communicates with MongoDB.
7. The backend returns responses to the frontend.

## 5. Installation and Setup

### Prerequisites

- Node.js and npm
- MongoDB database
- Git
- Visual Studio Code

### Clone the Repository

```bash
git clone https://github.com/anujasiddamshettiwar-ctrl/Tracker-Expense.git
```

```bash
cd Tracker-Expense
```

### Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file inside the backend folder and configure the environment variables according to the names used in your backend code.

Example:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
```

### Start Backend

Use the appropriate start command defined in `backend/package.json`, for example:

```bash
npm run dev
```

### Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
```

Configure the frontend API URL if required.

Start the frontend using the script defined in `frontend/package.json`, commonly:

```bash
npm run dev
```

Open the local URL displayed in the terminal.

## 6. Running the Application

1. Start the MongoDB database or ensure your MongoDB Atlas connection is available.
2. Start the backend server.
3. Start the React frontend.
4. Open the frontend URL in your browser.
5. Register or log in.
6. Add income and expense records.
7. View your financial information on the dashboard.



## 7. AI Development Experience – Code0

Code0 was used as an AI development assistant during application development.

The following development activities should be documented after performing and independently verifying them using Code0.

### Development Activity 1: Application Understanding

- **Task:** Understand the existing React, Node.js, Express.js and MongoDB project structure.
- **How Code0 helped:** Assisted in understanding component organization, API flow, backend controllers and database integration.
- **Independent Verification:** Reviewed the project files and traced frontend requests to their corresponding backend endpoints.
- **Outcome:** Improved understanding of the complete application architecture.

### Development Activity 2: Backend API Development and Review

- **Task:** Review income and expense API functionality.
- **How Code0 helped:** Assisted in reviewing controller logic, request handling and API response structure.
- **Independent Verification:** Tested the API endpoints using Postman and checked the MongoDB records.
- **Outcome:** Improved API understanding and backend maintainability.

### Development Activity 3: Database Integration

- **Task:** Understand MongoDB and Mongoose integration.
- **How Code0 helped:** Assisted in reviewing database connection logic, schemas and data operations.
- **Independent Verification:** Checked database connection logs and verified stored records in MongoDB.
- **Outcome:** Better understanding of database operations and backend integration.

### Development Activity 4: Authentication and Debugging

- **Task:** Review JWT authentication and protected backend routes.
- **How Code0 helped:** Assisted in understanding authentication middleware and debugging request-related issues.
- **Independent Verification:** Tested valid and invalid authentication requests and verified access to protected routes.
- **Outcome:** Improved understanding of authentication and API security.

### Development Activity 5: Code Quality and Refactoring

- **Task:** Review existing code for readability and maintainability.
- **How Code0 helped:** Suggested improvements to code organization, error handling and reusable logic.
- **Independent Verification:** Reviewed proposed changes, ran the application and tested affected functionality.
- **Outcome:** Improved code readability and maintainability.

*Note: Keep only the activities actually performed with Code0. Update the descriptions to reflect the exact assistance received and tests completed.*

## 8. Independent Understanding and Testing

The application was independently reviewed and tested to understand:

- Frontend and backend communication.
- REST API request and response handling.
- MongoDB database integration.
- JWT authentication and middleware.
- Income and expense management.
- Dashboard data retrieval.

All implementation changes should be reviewed and tested before submission.

## 9. GitHub Repository

**Repository:** https://github.com/anujasiddamshettiwar-ctrl/Tracker-Expense

**Developer:** Anuja

**Project:** TrackerExpense – Personal Expense Management System
