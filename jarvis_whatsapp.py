import asyncio
import logging
import subprocess
import pyautogui
import time
from livekit.agents import function_tool

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

CONTACTS = {
    "raj": "919876543210",
    "mom": "919876543211",
    "dad": "919876543212",
}

@function_tool
async def send_whatsapp_message(contact_name: str, message: str) -> str:
    try:
        name = contact_name.lower().strip()
        
        import webbrowser
        phone = CONTACTS.get(name)
        
        if phone:
            import urllib.parse
            encoded = urllib.parse.quote(message)
            webbrowser.open(f"whatsapp://send?phone={phone}&text={encoded}")
        else:
            webbrowser.open("whatsapp://")
        
        await asyncio.sleep(3)
        
        if not phone:
            pyautogui.hotkey('ctrl', 'f')
            await asyncio.sleep(1)
            pyautogui.typewrite(contact_name, interval=0.05)
            await asyncio.sleep(1.5)
            pyautogui.press('enter')
            await asyncio.sleep(1)
            pyautogui.typewrite(message, interval=0.05)
            await asyncio.sleep(0.5)
        
        pyautogui.press('enter')
        await asyncio.sleep(0.5)
        
        return f"✅ Message sent to {contact_name}: '{message}'"
    
    except Exception as e:
        return f"❌ Failed: {e}"

@function_tool
async def send_whatsapp_by_name(contact_name: str, message: str) -> str:
    return await send_whatsapp_message(contact_name, message)