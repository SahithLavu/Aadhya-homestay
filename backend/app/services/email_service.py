
import os
import json
import urllib.request
import urllib.error


def send_email_otp(to_email: str, otp: str):
    api_key = os.getenv("BREVO_API_KEY")
    sender_email = os.getenv("BREVO_FROM_EMAIL")

    if not api_key:
        raise ValueError("BREVO_API_KEY is not configured")

    if not sender_email:
        raise ValueError("BREVO_FROM_EMAIL is not configured")

    payload = {
        "sender": {
            "name": "Aditya Resort",
            "email": sender_email
        },
        "to": [
            {
                "email": to_email
            }
        ],
        "subject": "Aditya Resort - Email Verification OTP",
        "htmlContent": f"""
            <div style="font-family: Arial, sans-serif;">
                <h2>Welcome to Aditya Resort have a happy stay❤️!</h2>
                <p>Your email verification OTP is:</p>
                <h1 style="color: #2563eb; letter-spacing: 5px;">
                    {otp}
                </h1>
                <h2>Thank you for choosing Aditya Resort!🙏🙏🙏</h2>
                <p>This OTP expires in 5 minutes.</p>
                <p>Please do not share this code with anyone.</p>
            </div>
        """,
        "textContent": (
            f"Your Aditya Resort verification OTP is {otp}. "
            "It expires in 5 minutes. Do not share this code."
        )
    }

    request = urllib.request.Request(
        "https://api.brevo.com/v3/smtp/email",
        data=json.dumps(payload).encode("utf-8"),
        headers={
            "accept": "application/json",
            "api-key": api_key,
            "content-type": "application/json"
        },
        method="POST"
    )

    try:
        with urllib.request.urlopen(request, timeout=30) as response:
            result = json.loads(response.read().decode("utf-8"))
            print("Brevo email sent successfully:", result.get("messageId"))
            return result

    except urllib.error.HTTPError as error:
        error_body = error.read().decode("utf-8", errors="replace")
        print("Brevo API error:", error.code, error_body)
        raise RuntimeError(
            f"Brevo email sending failed with status {error.code}"
        ) from error

    except urllib.error.URLError as error:
        print("Brevo connection error:", error.reason)
        raise RuntimeError("Could not connect to Brevo API") from error
