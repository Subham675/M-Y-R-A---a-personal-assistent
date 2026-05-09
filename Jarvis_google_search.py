import logging
from duckduckgo_search import DDGS
from livekit.agents import function_tool
from datetime import datetime

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

@function_tool
async def google_search(query: str) -> str:
    """Search the web using DuckDuckGo - free, no API key needed"""
    logger.info(f"Searching for: {query}")
    
    try:
        with DDGS() as ddgs:
            results = list(ddgs.text(query, max_results=3))
        
        if not results:
            return "No results found for your search."
        
        formatted = ""
        for i, result in enumerate(results, start=1):
            title = result.get("title", "No title")
            link = result.get("href", "No link")
            snippet = result.get("body", "")
            formatted += f"{i}. {title}\n{link}\n{snippet}\n\n"
            logger.info(f"{i}. {title}")
        
        return formatted.strip()
    
    except Exception as e:
        logger.error(f"Search error: {e}")
        return f"Search failed: {e}"

@function_tool
async def get_current_datetime() -> str:
    """Get the current date and time"""
    return datetime.now().isoformat()
