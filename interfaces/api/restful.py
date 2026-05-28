import logging

from fastapi import APIRouter, HTTPException

from models.model_flight import BookFlightRequest
from models.model_hotel import BookHotelRequest
from services.service_flight import book_flight
from services.service_hotel import book_hotel

router = APIRouter()

@router.post("/book-flight")
def search_flights_api(req: BookFlightRequest):
    logging.info(req)
    try:
        return book_flight(req)
    except FileNotFoundError as e:
        raise HTTPException(status_code=400, detail=str(e)) from e
    except Exception as e:
        logging.exception("book_flight failed")
        raise HTTPException(status_code=500, detail=str(e)) from e

@router.post("/book-hotel")
def search_hotels_api(req: BookHotelRequest):
    logging.info(req)
    try:
        return book_hotel(req)
    except FileNotFoundError as e:
        raise HTTPException(status_code=400, detail=str(e)) from e
    except Exception as e:
        logging.exception("book_hotel failed")
        raise HTTPException(status_code=500, detail=str(e)) from e