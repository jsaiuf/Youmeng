import sys
from pathlib import Path

_root = Path(__file__).resolve().parent.parent
if str(_root) not in sys.path:
    sys.path.insert(0, str(_root))

from fastapi import FastAPI
from app.api.ticket import router as ticket_router

app = FastAPI()

app.include_router(ticket_router)