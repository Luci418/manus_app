from datetime import datetime
import uuid
from src.models.user import db

class OpticalNode(db.Model):
    __tablename__ = 'optical_nodes'
    
    id = db.Column(db.String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    node_name = db.Column(db.String(100), unique=True, nullable=False)
    node_type = db.Column(db.String(50), nullable=False)  # optical_node, amplifier, hub, headend
    location_name = db.Column(db.String(200), nullable=False)
    latitude = db.Column(db.Float, nullable=True)
    longitude = db.Column(db.Float, nullable=True)
    
    # Technical specifications
    frequency_range = db.Column(db.String(100), nullable=True)  # e.g., "5-1002 MHz"
    max_capacity = db.Column(db.Integer, nullable=True)  # Maximum number of customers
    current_load = db.Column(db.Integer, default=0)  # Current number of connected customers
    
    # Status and health
    status = db.Column(db.String(20), default='active')  # active, maintenance, offline, faulty
    last_maintenance = db.Column(db.DateTime, nullable=True)
    next_maintenance = db.Column(db.DateTime, nullable=True)
    
    # Parent-child relationships for network hierarchy
    parent_node_id = db.Column(db.String(36), db.ForeignKey('optical_nodes.id'), nullable=True)
    
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    # Relationships
    customers = db.relationship('Customer', backref='optical_node', lazy=True)
    child_nodes = db.relationship('OpticalNode', backref=db.backref('parent_node', remote_side=[id]), lazy=True)

    @property
    def capacity_percentage(self):
        if self.max_capacity and self.max_capacity > 0:
            return (self.current_load / self.max_capacity) * 100
        return 0

    @property
    def is_overloaded(self):
        return self.capacity_percentage > 90

    @property
    def needs_maintenance(self):
        if self.next_maintenance:
            return self.next_maintenance <= datetime.utcnow()
        return False

    @property
    def google_maps_url(self):
        if self.latitude and self.longitude:
            return f"https://maps.google.com/?q={self.latitude},{self.longitude}"
        return None

    def __repr__(self):
        return f'<OpticalNode {self.node_name} - {self.node_type}>'

    def to_dict(self):
        return {
            'id': self.id,
            'node_name': self.node_name,
            'node_type': self.node_type,
            'location_name': self.location_name,
            'latitude': self.latitude,
            'longitude': self.longitude,
            'frequency_range': self.frequency_range,
            'max_capacity': self.max_capacity,
            'current_load': self.current_load,
            'capacity_percentage': self.capacity_percentage,
            'is_overloaded': self.is_overloaded,
            'status': self.status,
            'last_maintenance': self.last_maintenance.isoformat() if self.last_maintenance else None,
            'next_maintenance': self.next_maintenance.isoformat() if self.next_maintenance else None,
            'needs_maintenance': self.needs_maintenance,
            'parent_node_id': self.parent_node_id,
            'google_maps_url': self.google_maps_url,
            'customer_count': len(self.customers),
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'updated_at': self.updated_at.isoformat() if self.updated_at else None
        }

class NetworkOutage(db.Model):
    __tablename__ = 'network_outages'
    
    id = db.Column(db.String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    optical_node_id = db.Column(db.String(36), db.ForeignKey('optical_nodes.id'), nullable=False)
    outage_type = db.Column(db.String(50), nullable=False)  # planned, unplanned, maintenance
    severity = db.Column(db.String(20), nullable=False)  # low, medium, high, critical
    description = db.Column(db.Text, nullable=False)
    
    start_time = db.Column(db.DateTime, nullable=False, default=datetime.utcnow)
    estimated_end_time = db.Column(db.DateTime, nullable=True)
    actual_end_time = db.Column(db.DateTime, nullable=True)
    
    status = db.Column(db.String(20), default='active')  # active, resolved, cancelled
    affected_customers = db.Column(db.Integer, default=0)
    
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    # Relationships
    optical_node = db.relationship('OpticalNode', backref='outages')

    @property
    def is_active(self):
        return self.status == 'active'

    @property
    def duration_minutes(self):
        end_time = self.actual_end_time or datetime.utcnow()
        return int((end_time - self.start_time).total_seconds() / 60)

    def __repr__(self):
        return f'<NetworkOutage {self.id} - {self.severity} - {self.status}>'

    def to_dict(self):
        return {
            'id': self.id,
            'optical_node_id': self.optical_node_id,
            'outage_type': self.outage_type,
            'severity': self.severity,
            'description': self.description,
            'start_time': self.start_time.isoformat() if self.start_time else None,
            'estimated_end_time': self.estimated_end_time.isoformat() if self.estimated_end_time else None,
            'actual_end_time': self.actual_end_time.isoformat() if self.actual_end_time else None,
            'status': self.status,
            'affected_customers': self.affected_customers,
            'is_active': self.is_active,
            'duration_minutes': self.duration_minutes,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'updated_at': self.updated_at.isoformat() if self.updated_at else None
        }

