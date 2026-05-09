import asyncio
import logging
import random
import requests
from livekit.agents import function_tool

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Offline jokes backup
OFFLINE_JOKES = [
    "Why do programmers prefer dark mode? Because light attracts bugs! 🐛",
    "Why did the programmer quit his job? Because he didn't get arrays! 😄",
    "A SQL query walks into a bar, walks up to two tables and asks... 'Can I join you?' 😂",
    "Why do Java developers wear glasses? Because they don't C#! 🤓",
    "How many programmers does it take to change a light bulb? None, that's a hardware problem! 💡",
    "Why was the computer cold? Because it left its Windows open! 🪟",
    "I told my wife she should embrace her mistakes. She gave me a hug! 🤗",
    "Why don't scientists trust atoms? Because they make up everything! ⚛️",
    "I'm reading a book about anti-gravity. It's impossible to put down! 📚",
    "Did you hear about the mathematician who's afraid of negative numbers? He'll stop at nothing to avoid them! 🔢",
    "Why did the scarecrow win an award? Because he was outstanding in his field! 🌾",
    "I asked the librarian if they had books about paranoia. She whispered: 'They're right behind you!' 📖",
    "What do you call a fish without eyes? A fsh! 🐟",
    "Why can't you give Elsa a balloon? Because she'll let it go! 🎈",
    "What's a computer's favorite snack? Microchips! 💻",
    "Why did the bicycle fall over? Because it was two-tired! 🚲",
    "What do you call cheese that isn't yours? Nacho cheese! 🧀",
    "Why did the math book look so sad? Because it had too many problems! 📐",
    "What do you call a sleeping dinosaur? A dino-snore! 🦕",
    "Why did the golfer bring extra pants? In case he got a hole in one! ⛳",
]

@function_tool
async def tell_joke(category: str = "random") -> str:
    """
    Tell a joke. Categories: random, programming, general, dark
    Example: tell_joke("programming") or tell_joke()
    """
    try:
        # Try online API first
        if category == "programming":
            url = "https://v2.jokeapi.dev/joke/Programming?type=single"
        elif category == "dark":
            url = "https://v2.jokeapi.dev/joke/Dark?type=single"
        elif category == "general":
            url = "https://v2.jokeapi.dev/joke/General?type=single"
        else:
            url = "https://v2.jokeapi.dev/joke/Any?type=single&blacklistFlags=nsfw,racist,sexist"

        response = requests.get(url, timeout=5)
        if response.status_code == 200:
            data = response.json()
            if data.get("type") == "single":
                joke = data.get("joke", "")
            else:
                setup = data.get("setup", "")
                delivery = data.get("delivery", "")
                joke = f"{setup} ... {delivery}"

            if joke:
                logger.info(f"Online joke fetched: {joke}")
                return f"😄 {joke}"

    except Exception as e:
        logger.warning(f"Online joke failed, using offline: {e}")

    # Fallback to offline jokes
    joke = random.choice(OFFLINE_JOKES)
    return f"😄 {joke}"


@function_tool
async def tell_joke_in_hindi() -> str:
    """Tell a joke in Hindi/Hinglish"""
    hindi_jokes = [
        "Teacher: 2+2 kitna hota hai? Student: Sir, kya yeh aane wala hai ya jaane wala? 😂",
        "Ek aadmi doctor ke paas gaya aur bola: Doctor, mujhe lagta hai main ek parda hun. Doctor: Toh apne aap ko kholo! 🤣",
        "Papa: Beta, school mein kya seekha? Beta: Sir ne kaha positive raho... toh main ghar hi reh gaya! 😄",
        "Dost: Yaar tu bahut smart lag raha hai aaj. Main: Haan, Google kar ke aaya hun! 🤓",
        "Exam mein likha: 'Mujhe nahi pata' Teacher ne likha: 'Mujhe bhi nahi pata, dono fail!' 😂",
        "Wife: Aaj dinner mein kya banao? Husband: Kuch bhi. Wife: Main bhi wohi soch rahi thi! 😄",
        "Beta: Papa mujhe cycle chahiye. Papa: Padhai karo. Beta: Papa ko cycle chahiye thi toh? 🤣",
    ]
    joke = random.choice(hindi_jokes)
    return f"😄 {joke}"