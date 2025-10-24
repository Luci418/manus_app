from flask import Blueprint, request, jsonify
from src.models.user import db
from src.models.invoice import Invoice
from src.models.payment import Payment
from src.models.customer import Customer
from src.models.subscription import Subscription
from datetime import datetime, date, timedelta

billing_bp = Blueprint('billing', __name__)

# Invoice routes
@billing_bp.route('/invoices', methods=['GET'])
def get_invoices():
    """Get all invoices with optional filtering"""
    try:
        page = request.args.get('page', 1, type=int)
        per_page = request.args.get('per_page', 20, type=int)
        status = request.args.get('status')
        customer_id = request.args.get('customer_id')
        overdue_only = request.args.get('overdue_only', 'false').lower() == 'true'
        
        query = Invoice.query
        
        if status:
            query = query.filter_by(status=status)
        if customer_id:
            query = query.filter_by(customer_id=customer_id)
        if overdue_only:
            query = query.filter(Invoice.due_date < date.today(), Invoice.status == 'pending')
        
        invoices = query.order_by(Invoice.invoice_date.desc()).paginate(
            page=page, per_page=per_page, error_out=False
        )
        
        return jsonify({
            'invoices': [invoice.to_dict() for invoice in invoices.items],
            'total': invoices.total,
            'pages': invoices.pages,
            'current_page': page
        })
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@billing_bp.route('/invoices', methods=['POST'])
def create_invoice():
    """Create a new invoice"""
    try:
        data = request.get_json()
        
        # Validate required fields
        required_fields = ['customer_id', 'subscription_id', 'amount']
        for field in required_fields:
            if not data.get(field):
                return jsonify({'error': f'{field} is required'}), 400
        
        # Validate customer and subscription exist
        customer = Customer.query.get(data['customer_id'])
        if not customer:
            return jsonify({'error': 'Customer not found'}), 404
        
        subscription = Subscription.query.get(data['subscription_id'])
        if not subscription:
            return jsonify({'error': 'Subscription not found'}), 404
        
        invoice_date = datetime.strptime(data.get('invoice_date', date.today().isoformat()), '%Y-%m-%d').date()
        due_date = datetime.strptime(data.get('due_date', (date.today() + timedelta(days=30)).isoformat()), '%Y-%m-%d').date()
        
        invoice = Invoice(
            customer_id=data['customer_id'],
            subscription_id=data['subscription_id'],
            invoice_date=invoice_date,
            due_date=due_date,
            amount=data['amount'],
            status=data.get('status', 'pending')
        )
        
        db.session.add(invoice)
        db.session.commit()
        
        return jsonify(invoice.to_dict()), 201
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@billing_bp.route('/invoices/<invoice_id>', methods=['GET'])
def get_invoice(invoice_id):
    """Get a specific invoice by ID"""
    try:
        invoice = Invoice.query.get_or_404(invoice_id)
        return jsonify(invoice.to_dict())
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@billing_bp.route('/invoices/<invoice_id>', methods=['PUT'])
def update_invoice(invoice_id):
    """Update an invoice"""
    try:
        invoice = Invoice.query.get_or_404(invoice_id)
        data = request.get_json()
        
        # Update fields if provided
        for field in ['invoice_date', 'due_date', 'amount', 'status']:
            if field in data:
                if field in ['invoice_date', 'due_date'] and data[field]:
                    setattr(invoice, field, datetime.strptime(data[field], '%Y-%m-%d').date())
                else:
                    setattr(invoice, field, data[field])
        
        invoice.updated_at = datetime.utcnow()
        db.session.commit()
        
        return jsonify(invoice.to_dict())
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@billing_bp.route('/invoices/generate-monthly', methods=['POST'])
def generate_monthly_invoices():
    """Generate monthly invoices for all active subscriptions"""
    try:
        data = request.get_json() or {}
        invoice_date = datetime.strptime(data.get('invoice_date', date.today().isoformat()), '%Y-%m-%d').date()
        
        # Get all active subscriptions
        active_subscriptions = Subscription.query.filter_by(status='active').all()
        created_invoices = []
        
        for subscription in active_subscriptions:
            # Check if invoice already exists for this month
            existing_invoice = Invoice.query.filter(
                Invoice.subscription_id == subscription.id,
                Invoice.invoice_date >= invoice_date.replace(day=1),
                Invoice.invoice_date < (invoice_date.replace(day=1) + timedelta(days=32)).replace(day=1)
            ).first()
            
            if not existing_invoice:
                invoice = Invoice(
                    customer_id=subscription.customer_id,
                    subscription_id=subscription.id,
                    invoice_date=invoice_date,
                    due_date=invoice_date + timedelta(days=30),
                    amount=subscription.plan.price,
                    status='pending'
                )
                db.session.add(invoice)
                created_invoices.append(invoice)
        
        db.session.commit()
        
        return jsonify({
            'message': f'Generated {len(created_invoices)} invoices',
            'invoices': [invoice.to_dict() for invoice in created_invoices]
        }), 201
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

# Payment routes
@billing_bp.route('/payments', methods=['GET'])
def get_payments():
    """Get all payments with optional filtering"""
    try:
        page = request.args.get('page', 1, type=int)
        per_page = request.args.get('per_page', 20, type=int)
        customer_id = request.args.get('customer_id')
        invoice_id = request.args.get('invoice_id')
        
        query = Payment.query
        
        if customer_id:
            query = query.filter_by(customer_id=customer_id)
        if invoice_id:
            query = query.filter_by(invoice_id=invoice_id)
        
        payments = query.order_by(Payment.payment_date.desc()).paginate(
            page=page, per_page=per_page, error_out=False
        )
        
        return jsonify({
            'payments': [payment.to_dict() for payment in payments.items],
            'total': payments.total,
            'pages': payments.pages,
            'current_page': page
        })
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@billing_bp.route('/payments', methods=['POST'])
def create_payment():
    """Create a new payment"""
    try:
        data = request.get_json()
        
        # Validate required fields
        required_fields = ['invoice_id', 'customer_id', 'amount', 'payment_method']
        for field in required_fields:
            if not data.get(field):
                return jsonify({'error': f'{field} is required'}), 400
        
        # Validate invoice and customer exist
        invoice = Invoice.query.get(data['invoice_id'])
        if not invoice:
            return jsonify({'error': 'Invoice not found'}), 404
        
        customer = Customer.query.get(data['customer_id'])
        if not customer:
            return jsonify({'error': 'Customer not found'}), 404
        
        payment_date = datetime.strptime(data.get('payment_date', datetime.utcnow().isoformat()), '%Y-%m-%dT%H:%M:%S')
        
        payment = Payment(
            invoice_id=data['invoice_id'],
            customer_id=data['customer_id'],
            amount=data['amount'],
            payment_date=payment_date,
            payment_method=data['payment_method'],
            transaction_id=data.get('transaction_id'),
            notes=data.get('notes')
        )
        
        db.session.add(payment)
        
        # Update invoice status if fully paid
        if invoice.balance_due - float(data['amount']) <= 0:
            invoice.status = 'paid'
            invoice.updated_at = datetime.utcnow()
        
        db.session.commit()
        
        return jsonify(payment.to_dict()), 201
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@billing_bp.route('/payments/<payment_id>', methods=['GET'])
def get_payment(payment_id):
    """Get a specific payment by ID"""
    try:
        payment = Payment.query.get_or_404(payment_id)
        return jsonify(payment.to_dict())
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@billing_bp.route('/dashboard/stats', methods=['GET'])
def get_dashboard_stats():
    """Get billing dashboard statistics"""
    try:
        # Total active subscriptions
        active_subscriptions = Subscription.query.filter_by(status='active').count()
        
        # Total pending invoices
        pending_invoices = Invoice.query.filter_by(status='pending').count()
        
        # Total overdue invoices
        overdue_invoices = Invoice.query.filter(
            Invoice.due_date < date.today(),
            Invoice.status == 'pending'
        ).count()
        
        # Monthly recurring revenue (MRR)
        from sqlalchemy import func
        mrr = db.session.query(func.sum(SubscriptionPlan.price)).join(
            Subscription, Subscription.plan_id == SubscriptionPlan.id
        ).filter(Subscription.status == 'active').scalar() or 0
        
        # Total revenue this month
        current_month_start = date.today().replace(day=1)
        monthly_revenue = db.session.query(func.sum(Payment.amount)).filter(
            Payment.payment_date >= current_month_start
        ).scalar() or 0
        
        return jsonify({
            'active_subscriptions': active_subscriptions,
            'pending_invoices': pending_invoices,
            'overdue_invoices': overdue_invoices,
            'monthly_recurring_revenue': float(mrr),
            'monthly_revenue': float(monthly_revenue)
        })
    except Exception as e:
        return jsonify({'error': str(e)}), 500

