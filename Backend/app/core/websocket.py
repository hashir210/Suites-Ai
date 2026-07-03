from fastapi import WebSocket
from typing import Dict, List
import json
import logging

logger = logging.getLogger(__name__)

class ConnectionManager:
    def __init__(self):
        # Map user_id -> List of active WebSocket connections
        self.active_connections: Dict[int, List[WebSocket]] = {}

    async def connect(self, user_id: int, websocket: WebSocket):
        await websocket.accept()
        if user_id not in self.active_connections:
            self.active_connections[user_id] = []
        self.active_connections[user_id].append(websocket)
        logger.info(f"User {user_id} connected to WebSocket.")

    def disconnect(self, user_id: int, websocket: WebSocket):
        if user_id in self.active_connections:
            if websocket in self.active_connections[user_id]:
                self.active_connections[user_id].remove(websocket)
            if not self.active_connections[user_id]:
                del self.active_connections[user_id]
        logger.info(f"User {user_id} disconnected from WebSocket.")

    async def send_notification(self, user_id: int, title: str, content: str, category: str = "general"):
        if user_id in self.active_connections:
            payload = {
                "title": title,
                "content": content,
                "category": category
            }
            logger.info(f"Broadcasting live notification to user {user_id}: {title}")
            for websocket in self.active_connections[user_id]:
                try:
                    await websocket.send_text(json.dumps(payload))
                except Exception as e:
                    logger.error(f"Error sending WebSocket message to user {user_id}: {str(e)}")

ws_manager = ConnectionManager()
