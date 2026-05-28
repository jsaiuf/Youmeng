import logging

from fastapi import APIRouter, HTTPException

from app.models.ticket import TicketRequest, GetTicketRequest
from app.service.buy_ticket import buy_ticket
from app.service.get_ticket import get_ticket

router = APIRouter()

@router.post("/buy-ticket")
def buy_ticket_api(req: TicketRequest):
    logging.info(req)
    try:
        return buy_ticket(
            req.from_station,
            req.to_station,
            req.date,
            req.train_id,
        )
    except FileNotFoundError as e:
        raise HTTPException(status_code=400, detail=str(e)) from e
    except Exception as e:
        logging.exception("buy_ticket failed")
        raise HTTPException(status_code=500, detail=str(e)) from e




@router.post("/get-ticket")
def get_ticket_api(req: GetTicketRequest):
    try:
        result = get_ticket(req.from_station,
            req.to_station,
            req.date,)
        return {"tickets": result}
    except FileNotFoundError as e:
        raise HTTPException(status_code=400, detail=str(e)) from e
    except Exception as e:
        logging.exception("buy_ticket failed")
        raise HTTPException(status_code=500, detail=str(e)) from e