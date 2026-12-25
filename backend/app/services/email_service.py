
import os
import smtplib
import traceback

from pathlib import Path
from dotenv import load_dotenv
from email.message import EmailMessage


# Get backend directory
BASE_DIR = Path(__file__).resolve().parents[2]

# Load environment variables from backend/.env
load_dotenv(BASE_DIR / ".env", override=True)


def send_email_otp(to_email: str, otp: str):

    # Get Gmail credentials
    gmail_address = os.getenv("GMAIL_ADDRESS")

    gmail_password = "".join(
        os.getenv("GMAIL_APP_PASSWORD", "").split()
    )

    # Check credentials
    if not gmail_address:
        raise ValueError("GMAIL_ADDRESS is missing in .env")

    if not gmail_password:
        raise ValueError("GMAIL_APP_PASSWORD is missing in .env")

    if not os.getenv("OTP_SECRET"):
        raise ValueError("OTP_SECRET is missing in .env")

    # Create email message
    message = EmailMessage()

    message["Subject"] = "Aditya Resort- Email Verification OTP"
    message["From"] = gmail_address
    message["To"] = to_email

    message.set_content(
        f"""
Thank You For Chossing Us
Great Thank You For Using Aditya Resort! and stay Peaceful 😍 :, 
Your Aditya resort Saty email verification OTP is :

{otp}

This OTP is valid for 5 minutes.
🙏🙏🙏
Please do not share this OTP with anyone.

Thank you,
Aditya resort Team
"""
    )

    try:
        print("Connecting to Gmail SMTP...")

        with smtplib.SMTP(
            "smtp.gmail.com",
            587,
            timeout=30
        ) as server:

            server.ehlo()

            print("Starting TLS encryption...")

            server.starttls()

            server.ehlo()

            print("Authenticating Gmail account...")

            server.login(
                gmail_address,
                gmail_password
            )

            print("Gmail authentication successful!")

            print("Sending email OTP...")

            server.send_message(message)

            print("Gmail OTP sent successfully!")

            return True

    except smtplib.SMTPAuthenticationError:
        print("Gmail authentication failed.")
        raise

    except smtplib.SMTPConnectError:
        print("Could not connect to Gmail SMTP.")
        raise

    except smtplib.SMTPServerDisconnected:
        print("Gmail SMTP server disconnected unexpectedly.")
        raise

    except TimeoutError:
        print("Gmail SMTP connection timed out.")
        raise

    except Exception as error:
        print("Gmail email sending failed:", type(error).__name__)
        raise
