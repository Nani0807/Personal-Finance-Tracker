# FinTrack - Personal Finance Tracker

FinTrack is a full-stack **Personal Finance Tracker** web application developed using **React.js** for the frontend, **Spring Boot 3.x** for the backend REST APIs, and **MySQL** for data persistence.

This application is designed specifically as a **B.Tech College Mini-Project**, keeping the architecture simple, clean, well-commented, and easy to explain during project evaluations (Viva).

---

## 📁 Project Directory Structure

```text
personal-finance-tracker/
├── db/
│   └── schema.sql                  # MySQL Database structure and mock dataset
├── backend/
│   ├── pom.xml                     # Maven dependencies
│   └── src/
│       └── main/
│           ├── java/
│           │   └── com/
│           │       └── finance/
│           │           └── tracker/
│           │               ├── PersonalFinanceTrackerApplication.java  # App Entry Point
│           │               ├── config/
│           │               │   └── WebConfig.java                      # Global CORS configuration
│           │               ├── controller/
│           │               │   ├── UserController.java                 # Login & Registration endpoints
│           │               │   ├── CategoryController.java             # Category CRUD endpoints
│           │               │   ├── TransactionController.java          # Transaction CRUD endpoints
│           │               │   └── DashboardController.java            # Dashboard stats endpoint
│           │               ├── dto/
│           │               │   ├── DashboardSummaryDTO.java            # Aggregate response structure
│           │               │   ├── CategorySumDTO.java                 # Category totals for Pie Chart
│           │               │   └── MonthlySumDTO.java                  # Monthly trends for Bar Chart
│           │               ├── entity/
│           │               │   ├── User.java                           # Mapped User table Entity
│           │               │   ├── Category.java                       # Mapped Category table Entity
│           │               │   └── Transaction.java                    # Mapped Transaction table Entity
│           │               ├── exception/
│           │               │   ├── FinanceException.java               # Custom validation error class
│           │               │   └── GlobalExceptionHandler.java         # Intercepts errors and returns JSON
│           │               └── repository/
│           │                   ├── UserRepository.java                 # User JPA queries
│           │                   ├── CategoryRepository.java             # Category JPA queries
│           │                   └── TransactionRepository.java          # Transaction JPA queries
│           └── resources/
│               └── application.properties                              # Database connection settings
└── frontend/
    ├── index.html                  # HTML base, loads Bootstrap CDNs
    ├── package.json                # Frontend packages & script definitions
    ├── vite.config.js              # Vite bundler options
    └── src/
        ├── App.css                 # Custom glassmorphic styles
        ├── App.jsx                 # Route manager
        ├── index.css               # Reset styles
        ├── main.jsx                # DOM mounting entrypoint
        ├── components/
        │   ├── Navbar.jsx          # Header navigation & Profile indicators
        │   ├── Footer.jsx          # Common page footer
        │   └── ProtectedRoute.jsx  # Access guard checking localStorage sessions
        ├── pages/
        │   ├── Login.jsx           # User sign-in page
        │   ├── Register.jsx        # User signup page
        │   ├── Dashboard.jsx       # Charts (Recharts) & Summary panels
        │   ├── Transactions.jsx    # Table ledger, searches, filters, edit/delete
        │   ├── AddTransaction.jsx  # Record income/expense form
        │   └── Categories.jsx      # Create/edit/delete category panel
        └── services/
            └── api.js              # Centralized Axios client & REST bindings
```

---

## 🛠️ Tech Stack & Requirements

*   **Frontend**: React.js 18.x, React Router Dom 6.x, Axios, Recharts (Charts), Bootstrap 5 (Responsive Layout), Lucide Icons.
*   **Backend**: Java 21, Spring Boot 3.2.x, Spring Data JPA, Hibernate Validator, Maven, Lombok.
*   **Database**: MySQL Server (v8.0+).

---

## 🚀 Step-by-Step Setup Guide

### Phase 1: Database Setup
1.  Open **MySQL Workbench** (or log in to MySQL via CLI client).
2.  Open the SQL script located at `db/schema.sql`.
3.  Execute the entire script. This will:
    *   Create a schema called `finance_tracker`.
    *   Create tables: `users`, `categories`, and `transactions`.
    *   Insert predefined category lists (Salary, Business, Food, Rent, utilities, etc.).
    *   Insert a default test user `john.doe@example.com` (password: `password123`).
    *   Insert mock transactions to populate charts on first login.

### Phase 2: Backend Configuration & Run
If your local MySQL uses a different username, password, or port, edit `backend/src/main/resources/application.properties` and update the connection credentials:
```properties
spring.datasource.username=YOUR_MYSQL_USERNAME
spring.datasource.password=YOUR_MYSQL_PASSWORD
```

#### Run Spring Boot:
1. Open terminal inside the `backend` folder:
   ```bash
   cd backend
   ```
2. Build and compile the project using Maven:
   ```bash
   mvn clean compile
   ```
3. Run the Spring Boot application:
   ```bash
   mvn spring-boot:run
   ```
   *The backend server will launch on **`http://localhost:8080`**.*

### Phase 3: Frontend Configuration & Run
1. Open a new terminal inside the `frontend` folder:
   ```bash
   cd frontend
   ```
2. Install npm dependencies:
   ```bash
   npm install
   ```
3. Run the Vite development server:
   ```bash
   npm run dev
   ```
   *The React dev server will spin up on **`http://localhost:5173`** (or another port outputted in the terminal).*

### Phase 4: Accessing the Application
1. Open your browser and navigate to: **`http://localhost:5173`**
2. The application will detect no session is active and redirect you to `/login`.
3. Log in using the default test account:
   *   **Email:** `john.doe@example.com`
   *   **Password:** `password123`
4. Alternatively, click **Register Here** to create a new user profile and start tracking.

---

## 📑 Core REST API Endpoint Documentation

| Category | Endpoint | Method | Payload (JSON) | Description |
| :--- | :--- | :--- | :--- | :--- |
| **Users** | `POST /api/users` | `POST` | `{ "name", "email", "password" }` | Registers a new user |
| | `POST /api/users/login` | `POST` | `{ "email", "password" }` | Validates credentials, returns user entity |
| | `GET /api/users` | `GET` | *None* | Lists all registered users (useful for testing) |
| **Categories**| `GET /api/categories` | `GET` | *Optional `type` filter parameter* | Fetch all categories (Income or Expense) |
| | `POST /api/categories` | `POST` | `{ "categoryName", "type" }` | Creates a new category label |
| | `PUT /api/categories/{id}` | `PUT` | `{ "categoryName", "type" }` | Updates a category name or type |
| | `DELETE /api/categories/{id}`| `DELETE`| *None* | Removes a category (cascades transactions) |
| **Transactions**| `GET /api/transactions` | `GET` | *Requires `userId`, optional filters `type`, `categoryId`, `search`* | Fetch filtered list of transactions |
| | `GET /api/transactions/{id}`| `GET` | *None* | Fetch single transaction details |
| | `POST /api/transactions` | `POST` | `{ "title", "amount", "date", "description", "type", "category": {"id"}, "user": {"id"} }` | Records a new transaction entry |
| | `PUT /api/transactions/{id}` | `PUT` | `{ "title", "amount", "date", "description", "type", "category": {"id"} }` | Updates transaction details |
| | `DELETE /api/transactions/{id}`| `DELETE`| *None* | Removes a transaction entry |
| **Dashboard** | `GET /api/dashboard/summary`| `GET` | *Requires `userId` parameter* | Fetches balance metrics, top 5 logs, and chart totals |

---

## 🎓 Viva Q&A - Tips for B.Tech Mini Project Defense

During evaluations, professors often ask conceptual questions to check if you actually programmed the application. Here are 5 common questions and how to answer them:

1. **Q: How are you managing user authentication without Spring Security or JWT tokens?**
   * *Answer:* For simplicity and to avoid unnecessary configuration overhead, we implement client-side session management. On successful login, the Spring Boot API returns the User's details (ID, Name, Email). The React frontend stores this user object in the browser's `localStorage` as `'user'`. We secure pages using a React `ProtectedRoute` wrapper which inspects if `'user'` exists in `localStorage`. For subsequent API requests, the React app passes the `userId` as a query parameter (e.g. `/api/transactions?userId=1`) so the backend knows which user's data to retrieve.

2. **Q: How does the backend prevent database integrity issues if a user deletes a Category or User that has active Transactions?**
   * *Answer:* In our MySQL schema, we set up foreign key constraints with cascade rules (`ON DELETE CASCADE`) on the `transactions` table. For example, `FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE`. If a User or Category is deleted, MySQL automatically deletes all transactions associated with that ID in a cascading fashion.

3. **Q: What is a DTO and why did you use `DashboardSummaryDTO`?**
   * *Answer:* DTO stands for **Data Transfer Object**. It is a clean design pattern used to group data together before passing it over the network. In our dashboard, we need total income, total expense, savings balance, recent transaction logs, category-wise expenditure, and monthly trend sums. Instead of making 6 separate API calls from React (which wastes bandwidth and slows loading), we group all these datasets into `DashboardSummaryDTO` in the backend service, allowing React to fetch the entire dashboard structure in **one single network call**.

4. **Q: How are the charts drawn and updated dynamically?**
   * *Answer:* On the frontend, we use **Recharts**, a modular React charting library based on SVG. Whenever the Dashboard loads, it calls `dashboardService.getSummary()`. The backend computes sums using JPA `@Query` aggregates (`SUM(amount) GROUP BY categoryName`) and returns it as a JSON payload. React updates its state with this payload, feeding the arrays to the `<PieChart>` and `<BarChart>` components, which re-render and paint the SVG elements automatically.

5. **Q: How is the database automatically updated when entities change?**
   * *Answer:* We configured Hibernate's `spring.jpa.hibernate.ddl-auto=update` property in `application.properties`. When the Spring Boot application initializes, Hibernate inspects our `@Entity` classes (`User`, `Category`, `Transaction`) and automatically synchronizes the MySQL tables to match the Java class structure.
