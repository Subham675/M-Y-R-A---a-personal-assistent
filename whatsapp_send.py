import subprocess, time, pyautogui, pyperclip, sys

contact = sys.argv[1]
message = sys.argv[2]

# Open WhatsApp Desktop
subprocess.Popen("start whatsapp:", shell=True)
time.sleep(4)

# Search contact
pyautogui.hotkey("ctrl", "f")
time.sleep(1)
pyperclip.copy(contact)
pyautogui.hotkey("ctrl", "v")
time.sleep(2)

# Open chat
pyautogui.press("enter")
time.sleep(1)

# Type and send message
pyperclip.copy(message)
pyautogui.hotkey("ctrl", "v")
pyautogui.press("enter")