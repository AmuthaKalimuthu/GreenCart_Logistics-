# GreenCart Logistics - Delivery Simulation & KPI Dashboard

## Project Overview
GreenCart Logistics is an eco-friendly delivery company simulation tool that helps managers experiment with staffing, delivery schedules, and route allocations to optimize profits and efficiency. The application provides real-time KPI calculations based on custom company rules.

## Tech Stack
- **Backend**: Node.js + Express
- **Database**: MongoDB
- **Frontend**: React with Hooks
- **Authentication**: JWT
- **Charts**: Chart.js & React-ChartJS-2
- **Styling**: Tailwind CSS
- **Icons**: Lucide React
- **Deployment**: Vercel (Frontend) + Render (Backend)

## Features
- 📊 Real-time KPI Dashboard with interactive charts
- 🚚 Driver Management (CRUD) with fatigue tracking
- 🛣️ Route Management (CRUD) with traffic analysis
- 📦 Order Management (CRUD) with delivery tracking
- 🎯 Advanced Delivery Simulation Engine
- 📈 Interactive Charts & Analytics
- 🔐 Secure JWT Authentication
- 📱 Fully Responsive Design
- 🧪 Comprehensive Testing Suite
- 📊 Simulation History & Analytics

## Setup Instructions

### Prerequisites
- Node.js (v16 or higher)
- MongoDB Atlas account
- Git

### Backend Setup
1. Navigate to backend directory:
   ```bash
   cd backend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Create `.env` file with the following variables:
   ```
   PORT=5000
   MONGODB_URI=your_mongodb_atlas_connection_string
   JWT_SECRET=your_jwt_secret_key
   NODE_ENV=development
   ```

4. Start the server:
   ```bash
   npm run dev
   ```

### Frontend Setup
1. Navigate to frontend directory:
   ```bash
   cd frontend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Create `.env` file:
   ```
   REACT_APP_API_URL=http://localhost:5000
   ```

4. Start the development server:
   ```bash
   npm start
   ```

## Environment Variables

### Backend (.env)
- `PORT`: Server port (default: 5000)
- `MONGODB_URI`: MongoDB connection string
- `JWT_SECRET`: Secret key for JWT tokens
- `NODE_ENV`: Environment (development/production)

### Frontend (.env)
- `REACT_APP_API_URL`: Backend API URL

## API Documentation

### Authentication Endpoints
- `POST /api/auth/login` - User login
- `POST /api/auth/register` - User registration
- `GET /api/auth/me` - Get current user
- `POST /api/auth/logout` - User logout

### CRUD Endpoints

#### Drivers
- `GET /api/drivers` - Get all drivers (with pagination)
- `GET /api/drivers/:id` - Get driver by ID
- `POST /api/drivers` - Create driver
- `PUT /api/drivers/:id` - Update driver
- `DELETE /api/drivers/:id` - Delete driver
- `GET /api/drivers/stats/overview` - Get driver statistics

#### Routes
- `GET /api/routes` - Get all routes (with pagination)
- `GET /api/routes/:id` - Get route by ID
- `GET /api/routes/by-route-id/:routeId` - Get route by route ID number
- `POST /api/routes` - Create route
- `PUT /api/routes/:id` - Update route
- `DELETE /api/routes/:id` - Delete route
- `GET /api/routes/stats/overview` - Get route statistics

#### Orders
- `GET /api/orders` - Get all orders (with pagination)
- `GET /api/orders/:id` - Get order by ID
- `GET /api/orders/by-order-id/:orderId` - Get order by order ID number
- `POST /api/orders` - Create order
- `PUT /api/orders/:id` - Update order
- `DELETE /api/orders/:id` - Delete order
- `GET /api/orders/stats/overview` - Get order statistics

### Simulation Endpoints
- `POST /api/simulation/run` - Run delivery simulation
- `GET /api/simulation/history` - Get simulation history
- `GET /api/simulation/:id` - Get simulation details
- `DELETE /api/simulation/:id` - Delete simulation

### Dashboard Endpoints
- `GET /api/dashboard/overview` - Get dashboard overview data
- `GET /api/dashboard/charts/delivery-performance` - Get delivery performance chart data
- `GET /api/dashboard/charts/fuel-cost-breakdown` - Get fuel cost breakdown chart data
- `GET /api/dashboard/charts/driver-utilization` - Get driver utilization chart data
- `GET /api/dashboard/charts/simulation-trends` - Get simulation trends chart data

## Company Rules
1. **Late Delivery Penalty**: ₹50 if delivery time > (base route time + 10 minutes)
2. **Driver Fatigue Rule**: 30% speed decrease if driver works >8 hours
3. **High-Value Bonus**: 10% bonus for orders >₹1000 delivered on time
4. **Fuel Cost**: ₹5/km base + ₹2/km surcharge for high traffic
5. **Efficiency Score**: (On-time deliveries / Total deliveries) × 100

## Deployment

### Backend (Render)
1. Connect GitHub repository to Render
2. Set environment variables in Render dashboard
3. Deploy automatically on push to main branch

### Frontend (Vercel)
1. Connect GitHub repository to Vercel
2. Set environment variables
3. Deploy automatically

### Database (MongoDB Atlas)
1. Create cluster on MongoDB Atlas
2. Get connection string
3. Update MONGODB_URI in backend environment

## Live URLs
- Frontend: [To be deployed]
- Backend API: [To be deployed]
- API Documentation: [To be deployed]

## Testing

### Backend Tests
Run backend tests:
```bash
cd backend
npm test
```

Run tests with coverage:
```bash
npm run test:coverage
```

### Frontend Tests
Run frontend tests:
```bash
cd frontend
npm test
```

## Data Seeding

To populate the database with initial data:
```bash
cd backend
node scripts/seedData.js
```

This will create:
- Default admin and manager users
- 10 sample drivers with work history
- 10 routes with different traffic levels
- 50 sample orders with various values and delivery times

## Company Rules Implementation

The simulation engine implements the following business rules:

1. **Late Delivery Penalty**: ₹50 penalty if delivery time exceeds base route time + 10 minutes
2. **Driver Fatigue Rule**: 30% speed decrease if driver works more than 8 hours in a day
3. **High-Value Bonus**: 10% bonus for orders over ₹1000 delivered on time
4. **Fuel Cost Calculation**: Base cost ₹5/km + ₹2/km surcharge for high traffic routes
5. **Efficiency Score**: (On-time deliveries / Total deliveries) × 100

## Project Structure

```
greencart-logistics/
├── backend/
│   ├── models/          # MongoDB models
│   ├── routes/          # API routes
│   ├── middleware/      # Authentication & validation
│   ├── scripts/         # Database seeding
│   ├── tests/           # Test files
│   └── server.js        # Main server file
├── frontend/
│   ├── src/
│   │   ├── components/  # Reusable components
│   │   ├── pages/       # Page components
│   │   ├── contexts/    # React contexts
│   │   ├── services/    # API services
│   │   └── App.js       # Main app component
│   └── public/          # Static files
└── README.md
```

## Contributing
1. Fork the repository
2. Create feature branch
3. Commit changes
4. Push to branch
5. Create Pull Request

## License
MIT License - see LICENSE file for details
