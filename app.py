from flask import Flask, render_template, request, jsonify
import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart

app = Flask(__name__)

# Email Configuration - UPDATE THESE WITH YOUR DETAILS
EMAIL_ADDRESS = "kirtimuneshwar177@gmail.com"  # Your Gmail address
EMAIL_PASSWORD = "kirti@123"    # Gmail App Password (NOT your regular password)
RECIPIENT_EMAIL = "kirtimuneshwar177@gmail.com"  # Where you want to receive messages

@app.route('/')
def home():
    return render_template('index.html')

@app.route('/about')
def about():
    return render_template('index.html', section='about')

@app.route('/projects')
def projects():
    return render_template('index.html', section='projects')

@app.route('/skills')
def skills():
    return render_template('index.html', section='skills')

@app.route('/experience')
def experience():
    return render_template('index.html', section='experience')

@app.route('/contact')
def contact():
    return render_template('index.html', section='contact')

@app.route('/send-message', methods=['POST'])
def send_message():
    try:
        # Get form data
        name = request.form.get('name')
        email = request.form.get('email')
        message = request.form.get('message')
        
        # Print to console for debugging
        print(f"Contact form submission:")
        print(f"Name: {name}")
        print(f"Email: {email}")
        print(f"Message: {message}")
        
        # Validate data
        if not name or not email or not message:
            return jsonify({'success': False, 'message': 'All fields are required!'}), 400
        
        # Create email message
        msg = MIMEMultipart()
        msg['From'] = EMAIL_ADDRESS
        msg['To'] = RECIPIENT_EMAIL
        msg['Subject'] = f"Portfolio Contact: Message from {name}"
        
        body = f"""
New message from your portfolio contact form:

Name: {name}
Email: {email}

Message:
{message}

---
Reply to: {email}
        """
        
        msg.attach(MIMEText(body, 'plain'))
        
        # Send email via Gmail SMTP
        try:
            with smtplib.SMTP('smtp.gmail.com', 587) as server:
                server.starttls()
                server.login(EMAIL_ADDRESS, EMAIL_PASSWORD)
                server.send_message(msg)
            
            return jsonify({'success': True, 'message': 'Message sent successfully! I will get back to you soon.'})
        
        except smtplib.SMTPAuthenticationError:
            print("SMTP Authentication Error - Check your email and app password")
            return jsonify({'success': False, 'message': 'Email configuration error. Please contact directly via email.'}), 500
        
        except Exception as smtp_error:
            print(f"SMTP Error: {str(smtp_error)}")
            return jsonify({'success': False, 'message': 'Failed to send email. Please try again or contact directly.'}), 500
    
    except Exception as e:
        print(f"Error: {str(e)}")
        return jsonify({'success': False, 'message': 'An error occurred. Please try again.'}), 500

if __name__ == '__main__':
    app.run(debug=True)