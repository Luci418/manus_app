from datetime import datetime
import uuid
from src.models.user import db

class CustomerInteraction(db.Model):
    __tablename__ = 'customer_interactions'
    
    id = db.Column(db.String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    customer_id = db.Column(db.String(36), db.ForeignKey('customers.id'), nullable=False)
    user_id = db.Column(db.String(36), db.ForeignKey('users.id'), nullable=False)
    interaction_type = db.Column(db.String(50), nullable=False)  # call, email, chat, note, visit
    subject = db.Column(db.String(200), nullable=True)
    notes = db.Column(db.Text, nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    # Relationships
    user = db.relationship('User', backref='interactions')

    def __repr__(self):
        return f'<CustomerInteraction {self.id} - {self.interaction_type}>'

    def to_dict(self):
        return {
            'id': self.id,
            'customer_id': self.customer_id,
            'user_id': self.user_id,
            'interaction_type': self.interaction_type,
            'subject': self.subject,
            'notes': self.notes,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'user': self.user.to_dict() if self.user else None
        }

class ServiceProvisioningLog(db.Model):
    __tablename__ = 'service_provisioning_logs'
    
    id = db.Column(db.String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    subscription_id = db.Column(db.String(36), db.ForeignKey('subscriptions.id'), nullable=False)
    action = db.Column(db.String(50), nullable=False)  # activate, deactivate, suspend, resume
    status = db.Column(db.String(20), nullable=False, default='pending')  # success, failed, pending
    details = db.Column(db.Text, nullable=True)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    def __repr__(self):
        return f'<ServiceProvisioningLog {self.id} - {self.action} - {self.status}>'

    def to_dict(self):
        return {
            'id': self.id,
            'subscription_id': self.subscription_id,
            'action': self.action,
            'status': self.status,
            'details': self.details,
            'created_at': self.created_at.isoformat() if self.created_at else None
        }

