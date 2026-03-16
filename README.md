# RideSmart - Taxi Booking Web Application

A full-stack taxi booking web application built with **Java Spring Boot** backend and a modern **HTML/CSS/JavaScript** frontend. Features real-time location detection, simulated taxi availability, and a **Dijkstra's graph algorithm** for optimal taxi recommendations.

## Features

- **Auto Location Detection** - Detects user's real location via browser Geolocation API
- **Taxi Simulation** - Generates nearby taxis with realistic Indian driver names, vehicle numbers, and price variations
- **Graph-Based Recommendations** - Uses Dijkstra's algorithm on a weighted graph (distance x price) to recommend the best taxi
- **Smart Recommendations** - Three recommendation categories: Best Overall, Nearest, and Cheapest
- **User Authentication** - JWT-based login/signup with MongoDB storage and BCrypt password hashing
- **RESTful API** - Clean REST endpoints with Spring Security
- **State Management** - Client-side state management pattern
- **Interactive Map** - Leaflet.js map showing user location and taxi positions
- **Booking System** - Complete booking lifecycle (confirm, view history, cancel)
- **Currency** - All prices in Indian Rupees (₹)
- **Responsive UI** - Beautiful, modern interface that works on desktop and mobile

## Tech Stack

### Backend
- Java 17
- Spring Boot 3.2.3
- Spring Security (JWT authentication)
- Spring Data MongoDB
- Lombok
- JJWT 0.12.5

### Frontend
- HTML5 / CSS3 / JavaScript (ES6+)
- Leaflet.js (OpenStreetMap)
- Font Awesome icons
- Google Fonts (Poppins)

### Database
- MongoDB

## Project Structure

```
Taxi_booking_web/
├── backend/
│   ├── pom.xml
│   └── src/main/java/com/taxibooking/
│       ├── TaxiBookingApplication.java
│       ├── algorithm/
│       │   └── TaxiGraph.java              # Dijkstra's algorithm
│       ├── config/
│       │   ├── CorsConfig.java
│       │   ├── JwtAuthFilter.java
│       │   ├── JwtUtil.java
│       │   └── SecurityConfig.java
│       ├── controller/
│       │   ├── AuthController.java
│       │   ├── BookingController.java
│       │   └── TaxiController.java
│       ├── dto/
│       │   ├── AuthResponse.java
│       │   ├── BookingRequest.java
│       │   ├── LoginRequest.java
│       │   ├── SignupRequest.java
│       │   └── TaxiResponse.java
│       ├── model/
│       │   ├── Booking.java
│       │   ├── Taxi.java
│       │   └── User.java
│       ├── repository/
│       │   ├── BookingRepository.java
│       │   └── UserRepository.java
│       └── service/
│           ├── BookingService.java
│           ├── GraphService.java
│           ├── TaxiSimulationService.java
│           └── UserService.java
├── frontend/
│   ├── index.html
│   ├── css/
│   │   └── style.css
│   └── js/
│       ├── app.js          # Main application logic
│       ├── api.js           # API service layer
│       ├── auth.js          # Authentication module
│       ├── map.js           # Leaflet map module
│       └── state.js         # State management
└── README.md
```

## Prerequisites

1. **Java 17+** - [Download](https://adoptium.net/)
2. **Maven 3.8+** - [Download](https://maven.apache.org/download.cgi)
3. **MongoDB 6.0+** - [Download](https://www.mongodb.com/try/download/community)

## Setup & Run

### 1. Start MongoDB

Make sure MongoDB is running on `localhost:27017`:

```bash
# Windows (if installed as service, it runs automatically)
# Or start manually:
mongod
```

### 2. Run the Backend

```bash
cd backend
mvn spring-boot:run
```

The backend starts on `http://localhost:8080`.

### 3. Open the Frontend

Open `frontend/index.html` in your browser, or serve it with any static server:

```bash
# Using Python
cd frontend
python -m http.server 3000

# Then open http://localhost:3000
```

Alternatively, simply double-click `frontend/index.html` to open it directly in your browser.

## API Endpoints

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/auth/signup` | No | Register new user |
| POST | `/api/auth/login` | No | Login user |
| GET | `/api/auth/profile` | Yes | Get user profile |
| GET | `/api/taxis/nearby?lat=X&lng=Y` | Yes | Find nearby taxis with recommendations |
| POST | `/api/bookings` | Yes | Create a booking |
| GET | `/api/bookings/history` | Yes | Get booking history |
| PUT | `/api/bookings/{id}/cancel` | Yes | Cancel a booking |

## Graph Algorithm (Dijkstra's)

The taxi recommendation engine uses **Dijkstra's shortest path algorithm** on a weighted graph:

1. **Graph Construction**: Creates nodes for user location, each taxi, and 15 simulated road waypoints
2. **Edge Weights**: Calculated as `distance × pricePerKm`, combining both proximity and cost
3. **Shortest Path**: Dijkstra's finds the optimal weighted path from user to each taxi
4. **Ranking**: Taxis are sorted by their graph score (lower = better deal)

This ensures recommendations consider both how far away a taxi is AND how expensive it is, finding the true best value through the simulated road network.

## Vehicle Types & Pricing (₹)

| Type | Price Range (₹/km) |
|------|-------------------|
| Auto | ₹8 - ₹12 |
| Mini | ₹10 - ₹15 |
| Sedan | ₹14 - ₹20 |
| SUV | ₹18 - ₹25 |
| Premium | ₹25 - ₹35 |
