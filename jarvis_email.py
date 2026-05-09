import asyncio
import logging
import smtplib
import os
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from dotenv import load_dotenv
from livekit.agents import function_tool

load_dotenv()
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

EMAIL_CONTACTS = {
    "raj": "raj@gmail.com",
    "mom": "mom@gmail.com",
    "dad": "dad@gmail.com",
}

@function_tool
async def send_email(to_name: str, subject: str, message: str) -> str:
    try:
        sender_email = os.getenv("EMAIL_ADDRESS")
        sender_password = os.getenv("EMAIL_PASSWORD")
        if not sender_email or not sender_password:
            return "❌ Email credentials not found in .env file."
        name = to_name.lower().strip()
        recipient_email = EMAIL_CONTACTS.get(name)
        if not recipient_email:
            if "@" in to_name:
                recipient_email = to_name
            else:
                return f"❌ Contact '{to_name}' not found."
        msg = MIMEMultipart()
        msg["From"] = sender_email
        msg["To"] = recipient_email
        msg["Subject"] = subject
        msg.attach(MIMEText(message, "plain"))
        with smtplib.SMTP_SSL("smtp.gmail.com", 465) as server:
            server.login(sender_email, sender_password)
            server.sendmail(sender_email, recipient_email, msg.as_string())
        return f"✅ Email sent to {to_name}!"
    except Exception as e:
        return f"❌ Failed: {e}"

@function_tool
async def send_quick_email(to_name: str, message: str) -> str:
    return await send_email(to_name, "Message from Myra", message)