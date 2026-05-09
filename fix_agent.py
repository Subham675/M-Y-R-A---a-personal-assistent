content = open('agent.py', 'r', encoding='utf-8').read()
content = content.replace(
    'from keyboard_mouse_CTRL import move_cursor_tool, mouse_click_tool, scroll_cursor_tool, type_text_tool, press_key_tool, swipe_gutube,\n                            swipe_gesture_tool, press_hotkey_tool, control_volume_tool',
    'from keyboard_mouse_CTRL import move_cursor_tool, mouse_click_tool, scroll_cursor_tool, type_text_tool, press_key_tool, swipe_gesture_tool, press_hotkey_tool, control_volume_tool'
)
content = content.replace(
    'swipe_gesture_tool\n                         ]',
    'play_youtube,\n                            swipe_gesture_tool\n                         ]'
)
open('agent.py', 'w', encoding='utf-8').write(content)
print("Done!")