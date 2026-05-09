import os
import sys
import asyncio
import logging
import subprocess
import psutil
import pyperclip
import requests
from datetime import datetime
from livekit.agents import function_tool

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


# ============================================
# SYSTEM SHUTDOWN / RESTART / LOCK
# ============================================

@function_tool
async def shutdown_pc(minutes: int = 0) -> str:
    """Shutdown PC immediately or after specified minutes"""
    try:
        if minutes > 0:
            seconds = minutes * 60
            os.system(f"shutdown /s /t {seconds}")
            return f"✅ PC will shutdown in {minutes} minutes."
        else:
            os.system("shutdown /s /t 10")
            return "✅ PC shutting down in 10 seconds!"
    except Exception as e:
        return f"❌ Shutdown failed: {e}"


@function_tool
async def restart_pc(minutes: int = 0) -> str:
    """Restart PC immediately or after specified minutes"""
    try:
        if minutes > 0:
            seconds = minutes * 60
            os.system(f"shutdown /r /t {seconds}")
            return f"✅ PC will restart in {minutes} minutes."
        else:
            os.system("shutdown /r /t 10")
            return "✅ PC restarting in 10 seconds!"
    except Exception as e:
        return f"❌ Restart failed: {e}"


@function_tool
async def cancel_shutdown() -> str:
    """Cancel a scheduled shutdown or restart"""
    try:
        os.system("shutdown /a")
        return "✅ Shutdown/Restart cancelled!"
    except Exception as e:
        return f"❌ Cancel failed: {e}"


@function_tool
async def lock_pc() -> str:
    """Lock the PC screen"""
    try:
        os.system("rundll32.exe user32.dll,LockWorkStation")
        return "✅ PC locked!"
    except Exception as e:
        return f"❌ Lock failed: {e}"


@function_tool
async def sleep_pc() -> str:
    """Put PC to sleep"""
    try:
        os.system("rundll32.exe powrprof.dll,SetSuspendState 0,1,0")
        return "✅ PC going to sleep!"
    except Exception as e:
        return f"❌ Sleep failed: {e}"


# ============================================
# SPEED TEST
# ============================================

@function_tool
async def check_internet_speed() -> str:
    """Check internet speed - download and upload"""
    try:
        import speedtest
        st = speedtest.Speedtest()
        st.get_best_server()

        download = st.download() / 1_000_000
        upload = st.upload() / 1_000_000
        ping = st.results.ping

        return (f"✅ Internet Speed Results:\n"
                f"📥 Download: {download:.2f} Mbps\n"
                f"📤 Upload: {upload:.2f} Mbps\n"
                f"🏓 Ping: {ping:.0f} ms")
    except ImportError:
        return "❌ speedtest module not installed. Run: pip install speedtest-cli"
    except Exception as e:
        return f"❌ Speed test failed: {e}"


# ============================================
# CALCULATOR
# ============================================

@function_tool
async def calculate(expression: str) -> str:
    """
    Calculate mathematical expressions.
    Examples: calculate("25% of 5000"), calculate("2+2"), calculate("sqrt(16)")
    """
    try:
        # Handle percentage calculations
        if "% of" in expression.lower():
            parts = expression.lower().replace("% of", "").split()
            percentage = float(parts[0])
            number = float(parts[1])
            result = (percentage / 100) * number
            return f"✅ {percentage}% of {number} = {result}"

        # Handle basic math safely
        import math
        allowed = {
            'abs': abs, 'round': round,
            'sqrt': math.sqrt, 'pow': math.pow,
            'sin': math.sin, 'cos': math.cos, 'tan': math.tan,
            'pi': math.pi, 'e': math.e,
            'log': math.log, 'log10': math.log10,
            'ceil': math.ceil, 'floor': math.floor
        }

        result = eval(expression, {"__builtins__": {}}, allowed)
        return f"✅ {expression} = {result}"

    except Exception as e:
        return f"❌ Calculation failed: {e}"


# ============================================
# NEWS READER
# ============================================

@function_tool
async def get_news(category: str = "technology") -> str:
    """
    Get latest news headlines.
    Categories: technology, sports, business, entertainment, health, science
    """
    try:
        api_key = os.getenv("NEWS_API_KEY")

        if api_key:
            url = f"https://newsapi.org/v2/top-headlines?category={category}&language=en&pageSize=5&apiKey={api_key}"
            response = requests.get(url, timeout=10)
            data = response.json()

            if data.get("status") == "ok":
                articles = data.get("articles", [])
                if articles:
                    news_text = f"📰 Top {category.title()} News:\n\n"
                    for i, article in enumerate(articles[:5], 1):
                        title = article.get("title", "No title")
                        news_text += f"{i}. {title}\n"
                    return news_text

        # Fallback - use DuckDuckGo search
        from duckduckgo_search import DDGS
        with DDGS() as ddgs:
            results = list(ddgs.news(f"latest {category} news", max_results=5))

        if results:
            news_text = f"📰 Latest {category.title()} News:\n\n"
            for i, result in enumerate(results[:5], 1):
                title = result.get("title", "No title")
                news_text += f"{i}. {title}\n"
            return news_text

        return "❌ No news found."

    except Exception as e:
        return f"❌ News fetch failed: {e}"


# ============================================
# CLIPBOARD
# ============================================

@function_tool
async def copy_to_clipboard(text: str) -> str:
    """Copy text to clipboard"""
    try:
        pyperclip.copy(text)
        return f"✅ Copied to clipboard: '{text}'"
    except Exception as e:
        return f"❌ Copy failed: {e}"


@function_tool
async def get_clipboard() -> str:
    """Get current clipboard content"""
    try:
        text = pyperclip.paste()
        if text:
            return f"✅ Clipboard contains: '{text}'"
        return "📋 Clipboard is empty."
    except Exception as e:
        return f"❌ Failed to read clipboard: {e}"


@function_tool
async def clear_clipboard() -> str:
    """Clear clipboard content"""
    try:
        pyperclip.copy("")
        return "✅ Clipboard cleared!"
    except Exception as e:
        return f"❌ Failed to clear clipboard: {e}"


# ============================================
# PC PERFORMANCE MONITOR
# ============================================

@function_tool
async def get_pc_performance() -> str:
    """Get current PC performance stats"""
    try:
        cpu = psutil.cpu_percent(interval=1)
        ram = psutil.virtual_memory()
        disk = psutil.disk_usage('/')
        battery = psutil.sensors_battery()

        result = (f"💻 PC Performance:\n"
                  f"🔲 CPU Usage: {cpu}%\n"
                  f"🧠 RAM: {ram.percent}% used ({ram.used // (1024**3):.1f}GB / {ram.total // (1024**3):.1f}GB)\n"
                  f"💾 Disk: {disk.percent}% used ({disk.used // (1024**3):.1f}GB / {disk.total // (1024**3):.1f}GB)\n")

        if battery:
            result += f"🔋 Battery: {battery.percent:.0f}% ({'Charging' if battery.power_plugged else 'Discharging'})\n"

        return result

    except Exception as e:
        return f"❌ Performance check failed: {e}"


@function_tool
async def empty_recycle_bin() -> str:
    """Empty the Windows recycle bin"""
    try:
        import winshell
        winshell.recycle_bin().empty(confirm=False, show_progress=False, sound=False)
        return "✅ Recycle bin emptied!"
    except ImportError:
        # Alternative method
        subprocess.run(["PowerShell.exe", "-Command", "Clear-RecycleBin -Force"], capture_output=True)
        return "✅ Recycle bin emptied!"
    except Exception as e:
        return f"❌ Failed: {e}"


@function_tool
async def get_wifi_password() -> str:
    """Get saved WiFi password"""
    try:
        result = subprocess.run(
            ["netsh", "wlan", "show", "profiles"],
            capture_output=True, text=True
        )
        profiles = [line.split(":")[1].strip() for line in result.stdout.split("\n") if "All User Profile" in line]

        if not profiles:
            return "❌ No WiFi profiles found."

        wifi_info = "📶 Saved WiFi Networks:\n\n"
        for profile in profiles[:5]:
            try:
                pwd_result = subprocess.run(
                    ["netsh", "wlan", "show", "profile", profile, "key=clear"],
                    capture_output=True, text=True
                )
                password = ""
                for line in pwd_result.stdout.split("\n"):
                    if "Key Content" in line:
                        password = line.split(":")[1].strip()
                        break
                wifi_info += f"📡 {profile}: {password or 'No password'}\n"
            except Exception:
                wifi_info += f"📡 {profile}: Unable to retrieve\n"

        return wifi_info

    except Exception as e:
        return f"❌ Failed: {e}"