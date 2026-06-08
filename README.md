# Car Rental Management System

A modern car rental management platform built with React and a Python-based backend. The application provides an intuitive interface for browsing vehicles, managing rentals, and supporting administrative operations.

## Features

### User Features

* Browse available vehicles
* View detailed car information
* Responsive and modern UI
* Authentication and account management
* Vehicle search and filtering
* Booking and rental workflows

### Admin Features

* Vehicle management
* User management
* Booking management
* Dashboard and analytics
* Rental tracking and administration

## Tech Stack

### Frontend

* React
* Tailwind CSS
* React Router
* Context API
* CRACO Configuration

### Backend

* Python-based API services
* Authentication and authorization
* Vehicle and booking management APIs
* Database integration

## Project Structure

```text
Car/
├── frontend/      # React application
├── backend/       # Backend services and APIs
└── README.md
```

## Running Locally

### Frontend

```bash
cd frontend
npm install --legacy-peer-deps
npm start
```

### Backend

```bash
cd backend
pip install -r requirements.txt
python app.py
```

## Live Demo

Frontend is deployed using GitHub Pages.

## Important Notice

This GitHub Pages deployment currently hosts **only the frontend application**.

Backend services are **not deployed** and therefore several server-dependent features may be unavailable, including:

* User authentication
* Vehicle management operations
* Booking creation and updates
* Dashboard data retrieval
* API-driven functionality

The application is provided as a frontend demonstration and portfolio project. Full functionality requires deployment of the backend services and database.

## Future Improvements

* Deploy backend services to a cloud platform
* Connect production database
* Implement CI/CD pipeline
* Improve API monitoring and logging
* Enhance security and scalability
