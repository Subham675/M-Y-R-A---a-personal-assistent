import asyncio
import logging
import webbrowser
import urllib.parse
import requests
import re
from livekit.agents import function_tool

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Store search results globally so user can pick one
_last_search_results = []

@function_tool
async def search_youtube(query: str) -> str:
    """Search YouTube and return top 10 results for user to choose from"""
    global _last_search_results
    
    try:
        search_query = urllib.parse.quote_plus(query)
        url = f"https://www.youtube.com/results?search_query={search_query}"
        
        headers = {
            "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36"
        }
        
        response = requests.get(url, headers=headers, timeout=10)
        html = response.text
        
        # Extract video titles and URLs
        video_ids = re.findall(r'"videoId":"([a-zA-Z0-9_-]{11})"', html)
        titles = re.findall(r'"title":{"runs":\[{"text":"([^"]+)"', html)
        
        # Remove duplicates while preserving order
        seen = set()
        results = []
        for vid_id, title in zip(video_ids, titles):
            if vid_id not in seen and len(results) < 10:
                seen.add(vid_id)
                results.append({
                    "title": title,
                    "url": f"https://www.youtube.com/watch?v={vid_id}",
                    "id": vid_id
                })
        
        if not results:
            return "❌ No results found. Please try a different search."
        
        _last_search_results = results
        
        # Format results for Myra to read out
        response_text = f"I found {len(results)} results for '{query}':\n\n"
        for i, video in enumerate(results, 1):
            response_text += f"{i}. {video['title']}\n"
        
        response_text += "\nWhich number would you like to play?"
        
        return response_text
    
    except Exception as e:
        logger.error(f"YouTube search error: {e}")
        return f"❌ Search failed: {e}"


@function_tool
async def play_youtube_result(number: int) -> str:
    """Play a YouTube video by its number from the last search results"""
    global _last_search_results
    
    if not _last_search_results:
        return "❌ No search results found. Please search first."
    
    if number < 1 or number > len(_last_search_results):
        return f"❌ Please choose a number between 1 and {len(_last_search_results)}"
    
    video = _last_search_results[number - 1]
    
    try:
        webbrowser.open(video["url"])
        await asyncio.sleep(1)
        return f"✅ Now playing: {video['title']}"
    
    except Exception as e:
        return f"❌ Failed to play: {e}"


@function_tool
async def play_youtube(song_name: str) -> str:
    """Quick play - search and open YouTube with the song"""
    try:
        query = urllib.parse.quote_plus(song_name)
        url = f"https://www.youtube.com/results?search_query={query}"
        webbrowser.open(url)
        await asyncio.sleep(1)
        return f"✅ Searching '{song_name}' on YouTube. Tell me which number to play!"
    except Exception as e:
        return f"❌ Failed: {e}"