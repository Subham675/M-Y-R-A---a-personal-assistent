from dotenv import load_dotenv

import subprocess, os, sys, asyncio
import logging

from livekit import agents
from livekit.agents import AgentSession, Agent, RoomInputOptions
from livekit.plugins import (
    google,
    noise_cancellation,
)
from Jarvis_prompts import behavior_prompts, Reply_prompts
from Jarvis_screenshot import screenshot_tool
from Jarvis_google_search import google_search, get_current_datetime
from memory.jarvis_memory import load_memory, save_memory, get_recent_conversations, add_memory_entry
from memory_interceptor import MEMORY_KEYWORDS
from jarvis_get_whether import get_weather
from jarvis_whatsapp import send_whatsapp_message, send_whatsapp_by_name
from jarvis_youtube import search_youtube, play_youtube_result
from jarvis_email import send_email, send_quick_email
from jarvis_jokes import tell_joke, tell_joke_in_hindi
from jarvis_pc_control import shutdown_pc, restart_pc, cancel_shutdown, lock_pc, sleep_pc, check_internet_speed, calculate, get_news, copy_to_clipboard, get_clipboard, clear_clipboard, get_pc_performance, empty_recycle_bin, get_wifi_password
from jarvis_coder import write_code_file, run_python_file
from Jarvis_window_CTRL import open, close, folder_file, play_youtube
from Jarvis_file_opner import Play_file
from keyboard_mouse_CTRL import move_cursor_tool, mouse_click_tool, scroll_cursor_tool, type_text_tool, press_key_tool, swipe_gesture_tool, press_hotkey_tool, control_volume_tool

load_dotenv()
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

ENABLE_MEMORY_INTERCEPTOR = True


class Assistant(Agent):
    def __init__(self) -> None:
        super().__init__(instructions=behavior_prompts,
                         tools=[
                            google_search,
                            get_current_datetime,
                            get_weather,
                            open,
                            close,
                            load_memory,
                            save_memory,
                            get_recent_conversations,
                            add_memory_entry,
                            folder_file,
                            play_youtube,
                            search_youtube,
                            play_youtube_result,
                            Play_file,
                            screenshot_tool,
                            move_cursor_tool,
                            mouse_click_tool,
                            scroll_cursor_tool,
                            type_text_tool,
                            press_key_tool,
                            press_hotkey_tool,
                            control_volume_tool,
                            send_whatsapp_message,
                            send_whatsapp_by_name,
                            send_email,
                            send_quick_email,
                            tell_joke,
                            tell_joke_in_hindi,
			    shutdown_pc,
         		    restart_pc,
                            cancel_shutdown,
                            lock_pc,
                            sleep_pc,
                            check_internet_speed,
                            calculate,
                            get_news,
                            copy_to_clipboard,
                            get_clipboard,
                            clear_clipboard,
                            get_pc_performance,
                            empty_recycle_bin,
                            get_wifi_password,
                            write_code_file,
                            run_python_file,
                            swipe_gesture_tool,
                            write_code_file,
                            run_python_file,
                            swipe_gesture_tool
                         ]
                         )


async def entrypoint(ctx: agents.JobContext):
    max_retries = 5
    retry_count = 0
    base_wait_time = 3

    while retry_count < max_retries:
        try:
            print(f"\n🚀 Starting agent session (attempt {retry_count + 1}/{max_retries})...")

            session = AgentSession(
                llm=google.beta.realtime.RealtimeModel(
                    voice="Zephyr"
                )
            )

            await session.start(
                room=ctx.room,
                agent=Assistant(),
                room_input_options=RoomInputOptions(
                    noise_cancellation=noise_cancellation.BVC(),
                    video_enabled=False
                ),
            )

            await ctx.connect()
            print("✅ Connected to room, waiting for audio input...")

            try:
                instructions = Reply_prompts

                if ENABLE_MEMORY_INTERCEPTOR:
                    try:
                        print("🧠 Fetching memory context...")
                        memory_context = await get_recent_conversations(limit=2)

                        if "अभी तक कोई बातचीत याद नहीं है" not in memory_context:
                            instructions = f"""{Reply_prompts}

[RECENT CONTEXT]
{memory_context}
[/CONTEXT]"""
                            print("✅ Memory context injected")
                        else:
                            instructions = Reply_prompts
                            print("ℹ️ No previous conversations to inject")
                    except Exception as e:
                        print(f"⚠️ Memory injection skipped: {e}")
                        instructions = Reply_prompts

                print("📡 Sending instructions to LLM...")
                await session.generate_reply(
                    instructions=instructions
                )

                try:
                    await add_memory_entry("System", "Myra session started")
                    print("✅ Memory saved")
                except Exception as e:
                    print(f"⚠️ Memory save failed: {e}")

                print("✅ Session completed successfully")
                break

            except Exception as e:
                error_msg = str(e).lower()
                print(f"⚠️ Reply generation error (attempt {retry_count + 1}/{max_retries}): {e}")

                if any(keyword in error_msg for keyword in ["timed out", "timeout", "connection", "websocket", "closed"]):
                    if retry_count < max_retries - 1:
                        retry_count += 1
                        wait_time = base_wait_time * retry_count
                        print(f"🔄 Retrying in {wait_time}s... ({retry_count}/{max_retries})")
                        await asyncio.sleep(wait_time)
                        continue
                    else:
                        print("❌ Max retries exceeded")
                        raise
                else:
                    raise

        except KeyboardInterrupt:
            print("\n⛔ Agent stopped by user")
            break
        except Exception as e:
            print(f"❌ Session error (attempt {retry_count + 1}/{max_retries}): {e}")
            retry_count += 1

            if retry_count < max_retries:
                wait_time = base_wait_time * retry_count
                print(f"⏳ Waiting {wait_time}s before retry...")
                await asyncio.sleep(wait_time)
            else:
                print("❌ Max retries exceeded. Shutting down.")
                raise


if __name__ == "__main__":
    try:
        ui_path = os.path.join(os.path.dirname(__file__), "UI", "index.html")
        if os.path.exists(ui_path):
            import webbrowser
            webbrowser.open("http://localhost:3000")
            print("✅ Browser UI opened!")
        else:
            print("UI/index.html not found.")
    except Exception as e:
        print("Failed to open UI:", e)

    agents.cli.run_app(agents.WorkerOptions(entrypoint_fnc=entrypoint))