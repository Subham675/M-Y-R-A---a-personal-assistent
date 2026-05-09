@echo off
start cmd /k "cd C:\Users\Asus\AppData\Local\Packages\jarvis\Jarvis.v3.0-main-main\UI && node token_server.js"
ping -n 3 127.0.0.1 > nul
start cmd /k "cd /d C:\Users\Asus\OneDrive\Desktop\JARVIS\JARVIS-AI-Assistant\myra-ui && npx serve ."
ping -n 5 127.0.0.1 > nul
start cmd /k "cd C:\Users\Asus\AppData\Local\Packages\jarvis\Jarvis.v3.0-main-main && .venv\Scripts\activate && python agent.py console"