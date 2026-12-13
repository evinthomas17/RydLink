
import smtplib
import os
from dotenv import load_dotenv

load_dotenv("backend/.env")

email = os.getenv("EMAIL_HOST_USER")
password = os.getenv("EMAIL_HOST_PASSWORD")

try:
    with smtplib.SMTP("smtp.gmail.com", 587, timeout=30) as server:
        server.ehlo()
        server.starttls()
        server.ehlo()
        server.login(email, password)

    print("Gmail SMTP authentication successful!")

except smtplib.SMTPAuthenticationError:
    print("Gmail authentication failed. Check your App Password.")

except Exception as error:
    print("SMTP connection error:", error)
