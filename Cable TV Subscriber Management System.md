# Cable TV Subscriber Management System

A comprehensive web-based subscriber management system designed specifically for cable TV businesses, featuring customer management, subscription plans, billing operations, and network infrastructure tracking.

## 🚀 Live Demo

**Deployed Application:** https://60h5imc0x9do.manus.space

## ✨ Key Features

### Core Functionality
- **Customer Management**: Complete customer database with contact information and service details
- **Subscription Plans**: Flexible plan management with pricing and duration options
- **Billing System**: Invoice generation, payment tracking, and financial reporting
- **Dashboard Analytics**: Real-time business metrics and performance indicators

### Enhanced Cable TV Features
- **Location Coordinates**: GPS coordinates for each customer property to optimize field operations
- **Property Images**: Store property and service entrance photos for easy technician identification
- **Network Infrastructure**: Track optical nodes, amplifiers, and network equipment
- **Service Area Mapping**: Connect customers to specific network nodes for targeted maintenance

## 🏗️ System Architecture

### Backend (Flask)
- **Framework**: Flask with SQLAlchemy ORM
- **Database**: SQLite (easily upgradeable to PostgreSQL/MySQL)
- **API**: RESTful endpoints with JSON responses
- **CORS**: Enabled for frontend-backend communication

### Frontend (React)
- **Framework**: React 18 with modern hooks
- **UI Library**: Tailwind CSS with shadcn/ui components
- **Icons**: Lucide React icon library
- **Charts**: Recharts for data visualization

### Database Schema

#### Core Tables
- **customers**: Customer information with location and network data
- **subscription_plans**: Available service packages
- **subscriptions**: Active customer subscriptions
- **invoices**: Billing records
- **payments**: Payment transactions
- **customer_interactions**: Service history and notes

#### Network Infrastructure Tables
- **optical_nodes**: Network equipment (nodes, amplifiers, hubs)
- **network_outages**: Outage tracking and management

## 📊 Dashboard Features

### Key Metrics
- Active subscriber count with growth trends
- Monthly revenue tracking
- Pending and overdue invoice monitoring
- Subscription status distribution

### Visual Analytics
- Monthly revenue trend charts
- Subscription status pie charts
- Network infrastructure statistics
- Customer distribution maps

## 👥 Customer Management

### Customer Information
- Personal details (name, email, phone)
- Complete address information
- GPS coordinates for field operations
- Property and service entrance photos
- Network node assignment

### Service Tracking
- Subscription history
- Payment records
- Service interactions
- Technical support notes

## 📦 Subscription Plans

### Plan Management
- Flexible pricing structures
- Duration-based subscriptions
- Channel package descriptions
- Active/inactive status control

### Plan Features
- Monthly, quarterly, or annual billing
- Custom pricing per plan
- Service level descriptions
- Easy plan modifications

## 💳 Billing System

### Invoice Management
- Automated monthly invoice generation
- Custom invoice numbering
- Due date tracking
- Payment status monitoring

### Payment Processing
- Payment method tracking
- Transaction history
- Outstanding balance calculations
- Late payment notifications

## 🌐 Network Infrastructure

### Equipment Management
- Optical node tracking
- Amplifier and hub management
- Capacity monitoring
- Maintenance scheduling

### Network Features
- **Node Types**: Optical nodes, amplifiers, hubs, headends
- **Capacity Tracking**: Current load vs maximum capacity
- **Location Mapping**: GPS coordinates for all equipment
- **Maintenance Alerts**: Scheduled maintenance reminders
- **Outage Management**: Track and resolve network issues

### Customer-Network Integration
- Link customers to specific optical nodes
- Targeted outage notifications
- Service area optimization
- Field technician routing

## 🛠️ Technical Specifications

### Backend Dependencies
```python
Flask==2.3.3
Flask-SQLAlchemy==3.0.5
Flask-CORS==4.0.0
```

### Frontend Dependencies
```json
{
  "react": "^18.2.0",
  "tailwindcss": "^3.3.0",
  "@radix-ui/react-*": "Various UI components",
  "lucide-react": "^0.263.1",
  "recharts": "^2.7.2"
}
```

### API Endpoints

#### Customer Management
- `GET /api/customers` - List all customers
- `POST /api/customers` - Create new customer
- `PUT /api/customers/{id}` - Update customer
- `DELETE /api/customers/{id}` - Delete customer

#### Subscription Plans
- `GET /api/subscription-plans` - List all plans
- `POST /api/subscription-plans` - Create new plan
- `PUT /api/subscription-plans/{id}` - Update plan

#### Network Infrastructure
- `GET /api/optical-nodes` - List all network nodes
- `POST /api/optical-nodes` - Create new node
- `PUT /api/optical-nodes/{id}` - Update node
- `GET /api/optical-nodes/{id}/customers` - Get node customers

#### Billing
- `GET /api/invoices` - List all invoices
- `POST /api/invoices` - Create invoice
- `GET /api/payments` - List all payments
- `POST /api/payments` - Record payment

## 🚀 Deployment

The system is deployed using Manus deployment services with:
- Automatic HTTPS certificates
- Global CDN distribution
- High availability infrastructure
- Automatic scaling capabilities

## 📱 Mobile Responsiveness

The system is fully responsive and optimized for:
- Desktop computers
- Tablets
- Mobile phones
- Field technician devices

## 🔒 Security Features

- CORS protection
- Input validation
- SQL injection prevention
- Secure API endpoints

## 🎯 Business Benefits

### Operational Efficiency
- Streamlined customer onboarding
- Automated billing processes
- Efficient field operations with GPS coordinates
- Centralized network management

### Customer Service
- Quick customer lookup
- Complete service history
- Visual property identification
- Proactive outage notifications

### Financial Management
- Real-time revenue tracking
- Automated invoice generation
- Payment status monitoring
- Financial reporting and analytics

### Network Operations
- Equipment capacity monitoring
- Maintenance scheduling
- Outage tracking and resolution
- Service area optimization

## 🔧 Future Enhancements

### Potential Additions
- Mobile app for field technicians
- SMS/Email notification system
- Advanced reporting and analytics
- Integration with payment gateways
- Customer self-service portal
- Network topology visualization
- Predictive maintenance alerts

## 📞 Support

For technical support or feature requests, please refer to the system administrator or development team.

---

**Version**: 1.0.0  
**Last Updated**: August 2025  
**License**: Proprietary

