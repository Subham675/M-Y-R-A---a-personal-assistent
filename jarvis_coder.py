import os
import subprocess
import asyncio
import logging
from livekit.agents import function_tool

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

@function_tool
async def write_code_file(filename: str, code: str) -> str:
    try:
        desktop = os.path.join(os.path.expanduser("~"), "OneDrive", "Desktop")
        if not os.path.exists(desktop):
            desktop = os.path.join(os.path.expanduser("~"), "Desktop")
        filepath = os.path.join(desktop, filename)
        with open(filepath, 'w', encoding='utf-8') as f:
            f.write(code)
        vscode_path = r"C:\Users\Asus\AppData\Local\Programs\Microsoft VS Code\Code.exe"
        if os.path.exists(vscode_path):
            subprocess.Popen([vscode_path, filepath])
        else:
            os.startfile(filepath)
        await asyncio.sleep(1)
        return f"✅ Code written and opened in VS Code: {filepath}"
    except Exception as e:
        return f"❌ Failed: {e}"

@function_tool
async def run_python_file(filename: str) -> str:
    try:
        desktop = os.path.join(os.path.expanduser("~"), "OneDrive", "Desktop")
        if not os.path.exists(desktop):
            desktop = os.path.join(os.path.expanduser("~"), "Desktop")
        filepath = os.path.join(desktop, filename)
        if not os.path.exists(filepath):
            return f"❌ File not found: {filepath}"
        result = subprocess.run(["python", filepath], capture_output=True, text=True, timeout=30)
        output = result.stdout or result.stderr
        return f"✅ Output:\n{output}"
    except Exception as e:
        return f"❌ Failed: {e}"