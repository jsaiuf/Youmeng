from pydantic import BaseModel

class TicketRequest(BaseModel):
    from_station: str
    to_station: str
    date: str
    train_id: str

class GetTicketRequest(BaseModel):
    from_station: str
    to_station: str
    date: str
