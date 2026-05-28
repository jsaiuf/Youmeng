from typing import Optional
from pydantic import BaseModel, Field

class BookHotelRequest(BaseModel):
    booking_hash:Optional[str]

class HotelAgentConstants:
    DEFAULT_RADIUS_METERS = 3000
    DEFAULT_STAR_RATING = [2, 3, 4, 5]
    DEFAULT_HOTEL_TYPES = ["Hotel"]
    DEFAULT_SORT_BY = "recommended"
    DEFAULT_LIMIT = 4
    REQUIRED_FIELDS = ["location","checkin","checkout","persons"]
    HIGHLIGHT_AMENITIES_MIN = 3
    HIGHLIGHT_AMENITIES_MAX = 7

class HotelInfo(BaseModel):
    hotel_id: int
    name: str
    image: Optional[str] = None
    star_rating: int
    review_score: float
    total_price: float
    currency: str
    distance_meters: int
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    room_name: str
    refundable: bool
    breakfast: bool
    amenities: list[str] = Field(default_factory=list)
    highlight_amenities: list[str] = Field(
        default_factory=list,
        description="特色服务",
    )
    booking_hash: str

class HotelSearchRequest(BaseModel):
    location: str
    checkin: str
    checkout: str
    persons: int
    radius_meters: int = 3000
    min_price: Optional[int] = None
    max_price: Optional[int] = None
    star_rating: list[int] = Field(default_factory=lambda: [2, 3, 4, 5])
    hotel_types: list[str] = Field(default_factory=lambda: ["Hotel"])
    meal_types: list[str] = Field(default_factory=list)
    sort_by: str = "recommended"
    limit: int = 4

class HotelSearchResponse(BaseModel):
    hotels: list[HotelInfo] = Field(default_factory=list)

class HotelsNLSearchPayload(BaseModel):
    apikey: str
    location: str
    checkin: str
    checkout: str
    persons: int
    radius: int = 3000
    price_from: Optional[int] = None
    price_to: Optional[int] = None
    star_rating: list[int] = Field(default_factory=lambda: [2, 3, 4, 5])
    kind: list[str] = Field(default_factory=lambda: ["Hotel"])
    meal_type: list[str] = Field(default_factory=list)
    sort: str = "recommended"
    limit: int = 4

class HotelsNLSearchRawResponse(BaseModel):
    status: str
    hotels: list[dict] = Field(default_factory=list)

class BookingResponse(BaseModel):
    booking_url: str

class HotelsNLBookingPayload(BaseModel):
    apikey: str
    hotelsnl_hash: str

class HotelsNLBookingRawResponse(BaseModel):
    status: str
    booking_url: Optional[str] = None

class BookHotelResponse(BaseModel):
    url:Optional[str]