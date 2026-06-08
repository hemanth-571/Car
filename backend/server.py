from fastapi import FastAPI, APIRouter, HTTPException, Depends, UploadFile, File, Query
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, EmailStr
from typing import List, Optional
import uuid
from datetime import datetime, timezone, timedelta
import jwt
import bcrypt
import base64

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# JWT Config
JWT_SECRET = os.environ.get('JWT_SECRET', 'automotive-secret-key-2024')
JWT_ALGORITHM = "HS256"
JWT_EXPIRATION_HOURS = 24

# PayPal Config
PAYPAL_CLIENT_ID = os.environ.get('PAYPAL_CLIENT_ID', '')
PAYPAL_SECRET = os.environ.get('PAYPAL_SECRET', '')
PAYPAL_MODE = os.environ.get('PAYPAL_MODE', 'sandbox')

app = FastAPI()
api_router = APIRouter(prefix="/api")
security = HTTPBearer()

# Configure logging
logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(name)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)

# ============== MODELS ==============

class UserCreate(BaseModel):
    email: EmailStr
    password: str
    name: str
    phone: Optional[str] = None

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class UserResponse(BaseModel):
    id: str
    email: str
    name: str
    phone: Optional[str] = None
    role: str = "user"
    created_at: str

class CarCreate(BaseModel):
    title: str
    brand: str
    model: str
    year: int
    price: float
    rental_price_per_day: Optional[float] = None
    listing_type: str  # "sale", "rent", "both"
    description: str
    mileage: int
    fuel_type: str  # "petrol", "diesel", "electric", "hybrid"
    transmission: str  # "automatic", "manual"
    seats: int
    color: str
    images: List[str] = []
    features: List[str] = []
    location: str

class CarResponse(BaseModel):
    id: str
    title: str
    brand: str
    model: str
    year: int
    price: float
    rental_price_per_day: Optional[float] = None
    listing_type: str
    description: str
    mileage: int
    fuel_type: str
    transmission: str
    seats: int
    color: str
    images: List[str]
    features: List[str]
    location: str
    owner_id: str
    status: str
    created_at: str
    is_featured: bool = False

class RentalCreate(BaseModel):
    car_id: str
    start_date: str
    end_date: str

class RentalResponse(BaseModel):
    id: str
    car_id: str
    user_id: str
    start_date: str
    end_date: str
    total_price: float
    status: str
    payment_status: str
    created_at: str

class PurchaseCreate(BaseModel):
    car_id: str

class PurchaseResponse(BaseModel):
    id: str
    car_id: str
    user_id: str
    price: float
    status: str
    payment_status: str
    created_at: str

class SellRequestCreate(BaseModel):
    title: str
    brand: str
    model: str
    year: int
    expected_price: float
    description: str
    mileage: int
    fuel_type: str
    transmission: str
    seats: int
    color: str
    images: List[str] = []
    features: List[str] = []
    location: str
    contact_phone: str

class SellRequestResponse(BaseModel):
    id: str
    title: str
    brand: str
    model: str
    year: int
    expected_price: float
    description: str
    mileage: int
    fuel_type: str
    transmission: str
    seats: int
    color: str
    images: List[str]
    features: List[str]
    location: str
    contact_phone: str
    user_id: str
    status: str
    created_at: str

class PaymentCreate(BaseModel):
    order_id: str
    amount: float
    payment_type: str  # "rental" or "purchase"
    reference_id: str  # rental_id or purchase_id

# ============== AUTH HELPERS ==============

def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')

def verify_password(password: str, hashed: str) -> bool:
    return bcrypt.checkpw(password.encode('utf-8'), hashed.encode('utf-8'))

def create_token(user_id: str, email: str, role: str) -> str:
    payload = {
        "user_id": user_id,
        "email": email,
        "role": role,
        "exp": datetime.now(timezone.utc) + timedelta(hours=JWT_EXPIRATION_HOURS)
    }
    return jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALGORITHM)

async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    try:
        payload = jwt.decode(credentials.credentials, JWT_SECRET, algorithms=[JWT_ALGORITHM])
        user = await db.users.find_one({"id": payload["user_id"]}, {"_id": 0})
        if not user:
            raise HTTPException(status_code=401, detail="User not found")
        return user
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token expired")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid token")

async def get_admin_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    user = await get_current_user(credentials)
    if user.get("role") != "admin":
        raise HTTPException(status_code=403, detail="Admin access required")
    return user

# ============== AUTH ROUTES ==============

@api_router.post("/auth/register")
async def register(user_data: UserCreate):
    existing = await db.users.find_one({"email": user_data.email})
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    user_id = str(uuid.uuid4())
    user_doc = {
        "id": user_id,
        "email": user_data.email,
        "password": hash_password(user_data.password),
        "name": user_data.name,
        "phone": user_data.phone,
        "role": "user",
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    await db.users.insert_one(user_doc)
    
    token = create_token(user_id, user_data.email, "user")
    return {
        "token": token,
        "user": {
            "id": user_id,
            "email": user_data.email,
            "name": user_data.name,
            "phone": user_data.phone,
            "role": "user"
        }
    }

@api_router.post("/auth/login")
async def login(credentials: UserLogin):
    user = await db.users.find_one({"email": credentials.email}, {"_id": 0})
    if not user or not verify_password(credentials.password, user["password"]):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    token = create_token(user["id"], user["email"], user.get("role", "user"))
    return {
        "token": token,
        "user": {
            "id": user["id"],
            "email": user["email"],
            "name": user["name"],
            "phone": user.get("phone"),
            "role": user.get("role", "user")
        }
    }

@api_router.get("/auth/me")
async def get_me(user: dict = Depends(get_current_user)):
    return {
        "id": user["id"],
        "email": user["email"],
        "name": user["name"],
        "phone": user.get("phone"),
        "role": user.get("role", "user")
    }

# ============== CAR ROUTES ==============

@api_router.post("/cars", response_model=CarResponse)
async def create_car(car_data: CarCreate, user: dict = Depends(get_current_user)):
    car_id = str(uuid.uuid4())
    car_doc = {
        "id": car_id,
        **car_data.model_dump(),
        "owner_id": user["id"],
        "status": "available",
        "is_featured": False,
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    await db.cars.insert_one(car_doc)
    car_doc.pop("_id", None)
    return car_doc

@api_router.get("/cars", response_model=List[CarResponse])
async def get_cars(
    listing_type: Optional[str] = None,
    brand: Optional[str] = None,
    min_price: Optional[float] = None,
    max_price: Optional[float] = None,
    min_year: Optional[int] = None,
    max_year: Optional[int] = None,
    fuel_type: Optional[str] = None,
    transmission: Optional[str] = None,
    search: Optional[str] = None,
    featured: Optional[bool] = None,
    limit: int = Query(default=50, le=100),
    skip: int = 0
):
    query = {"status": "available"}
    
    if listing_type:
        if listing_type in ["sale", "rent"]:
            query["$or"] = [{"listing_type": listing_type}, {"listing_type": "both"}]
        else:
            query["listing_type"] = listing_type
    if brand:
        query["brand"] = {"$regex": brand, "$options": "i"}
    if min_price is not None:
        query["price"] = {"$gte": min_price}
    if max_price is not None:
        query.setdefault("price", {})["$lte"] = max_price
    if min_year:
        query["year"] = {"$gte": min_year}
    if max_year:
        query.setdefault("year", {})["$lte"] = max_year
    if fuel_type:
        query["fuel_type"] = fuel_type
    if transmission:
        query["transmission"] = transmission
    if featured:
        query["is_featured"] = True
    if search:
        query["$or"] = [
            {"title": {"$regex": search, "$options": "i"}},
            {"brand": {"$regex": search, "$options": "i"}},
            {"model": {"$regex": search, "$options": "i"}},
            {"description": {"$regex": search, "$options": "i"}}
        ]
    
    cars = await db.cars.find(query, {"_id": 0}).skip(skip).limit(limit).to_list(limit)
    return cars

@api_router.get("/cars/brands")
async def get_brands():
    brands = await db.cars.distinct("brand")
    return brands

@api_router.get("/cars/{car_id}", response_model=CarResponse)
async def get_car(car_id: str):
    car = await db.cars.find_one({"id": car_id}, {"_id": 0})
    if not car:
        raise HTTPException(status_code=404, detail="Car not found")
    return car

@api_router.put("/cars/{car_id}", response_model=CarResponse)
async def update_car(car_id: str, car_data: CarCreate, user: dict = Depends(get_current_user)):
    car = await db.cars.find_one({"id": car_id})
    if not car:
        raise HTTPException(status_code=404, detail="Car not found")
    if car["owner_id"] != user["id"] and user.get("role") != "admin":
        raise HTTPException(status_code=403, detail="Not authorized")
    
    await db.cars.update_one({"id": car_id}, {"$set": car_data.model_dump()})
    updated = await db.cars.find_one({"id": car_id}, {"_id": 0})
    return updated

@api_router.delete("/cars/{car_id}")
async def delete_car(car_id: str, user: dict = Depends(get_current_user)):
    car = await db.cars.find_one({"id": car_id})
    if not car:
        raise HTTPException(status_code=404, detail="Car not found")
    if car["owner_id"] != user["id"] and user.get("role") != "admin":
        raise HTTPException(status_code=403, detail="Not authorized")
    
    await db.cars.delete_one({"id": car_id})
    return {"message": "Car deleted successfully"}

# ============== RENTAL ROUTES ==============

@api_router.post("/rentals", response_model=RentalResponse)
async def create_rental(rental_data: RentalCreate, user: dict = Depends(get_current_user)):
    car = await db.cars.find_one({"id": rental_data.car_id}, {"_id": 0})
    if not car:
        raise HTTPException(status_code=404, detail="Car not found")
    if car["listing_type"] not in ["rent", "both"]:
        raise HTTPException(status_code=400, detail="Car not available for rent")
    if not car.get("rental_price_per_day"):
        raise HTTPException(status_code=400, detail="Rental price not set")
    
    start = datetime.fromisoformat(rental_data.start_date)
    end = datetime.fromisoformat(rental_data.end_date)
    days = (end - start).days
    if days < 1:
        raise HTTPException(status_code=400, detail="Minimum rental is 1 day")
    
    total_price = days * car["rental_price_per_day"]
    
    rental_id = str(uuid.uuid4())
    rental_doc = {
        "id": rental_id,
        "car_id": rental_data.car_id,
        "user_id": user["id"],
        "start_date": rental_data.start_date,
        "end_date": rental_data.end_date,
        "total_price": total_price,
        "status": "pending",
        "payment_status": "pending",
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    await db.rentals.insert_one(rental_doc)
    rental_doc.pop("_id", None)
    return rental_doc

@api_router.get("/rentals", response_model=List[RentalResponse])
async def get_user_rentals(user: dict = Depends(get_current_user)):
    rentals = await db.rentals.find({"user_id": user["id"]}, {"_id": 0}).to_list(100)
    return rentals

@api_router.get("/rentals/{rental_id}", response_model=RentalResponse)
async def get_rental(rental_id: str, user: dict = Depends(get_current_user)):
    rental = await db.rentals.find_one({"id": rental_id}, {"_id": 0})
    if not rental:
        raise HTTPException(status_code=404, detail="Rental not found")
    if rental["user_id"] != user["id"] and user.get("role") != "admin":
        raise HTTPException(status_code=403, detail="Not authorized")
    return rental

# ============== PURCHASE ROUTES ==============

@api_router.post("/purchases", response_model=PurchaseResponse)
async def create_purchase(purchase_data: PurchaseCreate, user: dict = Depends(get_current_user)):
    car = await db.cars.find_one({"id": purchase_data.car_id}, {"_id": 0})
    if not car:
        raise HTTPException(status_code=404, detail="Car not found")
    if car["listing_type"] not in ["sale", "both"]:
        raise HTTPException(status_code=400, detail="Car not available for sale")
    if car["status"] != "available":
        raise HTTPException(status_code=400, detail="Car not available")
    
    purchase_id = str(uuid.uuid4())
    purchase_doc = {
        "id": purchase_id,
        "car_id": purchase_data.car_id,
        "user_id": user["id"],
        "price": car["price"],
        "status": "pending",
        "payment_status": "pending",
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    await db.purchases.insert_one(purchase_doc)
    purchase_doc.pop("_id", None)
    return purchase_doc

@api_router.get("/purchases", response_model=List[PurchaseResponse])
async def get_user_purchases(user: dict = Depends(get_current_user)):
    purchases = await db.purchases.find({"user_id": user["id"]}, {"_id": 0}).to_list(100)
    return purchases

@api_router.get("/purchases/{purchase_id}", response_model=PurchaseResponse)
async def get_purchase(purchase_id: str, user: dict = Depends(get_current_user)):
    purchase = await db.purchases.find_one({"id": purchase_id}, {"_id": 0})
    if not purchase:
        raise HTTPException(status_code=404, detail="Purchase not found")
    if purchase["user_id"] != user["id"] and user.get("role") != "admin":
        raise HTTPException(status_code=403, detail="Not authorized")
    return purchase

# ============== SELL REQUEST ROUTES ==============

@api_router.post("/sell-requests", response_model=SellRequestResponse)
async def create_sell_request(request_data: SellRequestCreate, user: dict = Depends(get_current_user)):
    request_id = str(uuid.uuid4())
    request_doc = {
        "id": request_id,
        **request_data.model_dump(),
        "user_id": user["id"],
        "status": "pending",
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    await db.sell_requests.insert_one(request_doc)
    request_doc.pop("_id", None)
    return request_doc

@api_router.get("/sell-requests", response_model=List[SellRequestResponse])
async def get_user_sell_requests(user: dict = Depends(get_current_user)):
    requests = await db.sell_requests.find({"user_id": user["id"]}, {"_id": 0}).to_list(100)
    return requests

@api_router.get("/sell-requests/{request_id}", response_model=SellRequestResponse)
async def get_sell_request(request_id: str, user: dict = Depends(get_current_user)):
    request = await db.sell_requests.find_one({"id": request_id}, {"_id": 0})
    if not request:
        raise HTTPException(status_code=404, detail="Sell request not found")
    if request["user_id"] != user["id"] and user.get("role") != "admin":
        raise HTTPException(status_code=403, detail="Not authorized")
    return request

# ============== PAYMENT ROUTES ==============

@api_router.post("/payments/create-order")
async def create_payment_order(payment_data: PaymentCreate, user: dict = Depends(get_current_user)):
    payment_id = str(uuid.uuid4())
    payment_doc = {
        "id": payment_id,
        "order_id": payment_data.order_id,
        "user_id": user["id"],
        "amount": payment_data.amount,
        "payment_type": payment_data.payment_type,
        "reference_id": payment_data.reference_id,
        "status": "created",
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    await db.payments.insert_one(payment_doc)
    return {"payment_id": payment_id, "order_id": payment_data.order_id}

@api_router.post("/payments/capture")
async def capture_payment(order_id: str, user: dict = Depends(get_current_user)):
    payment = await db.payments.find_one({"order_id": order_id, "user_id": user["id"]})
    if not payment:
        raise HTTPException(status_code=404, detail="Payment not found")
    
    await db.payments.update_one(
        {"order_id": order_id},
        {"$set": {"status": "completed", "completed_at": datetime.now(timezone.utc).isoformat()}}
    )
    
    if payment["payment_type"] == "rental":
        await db.rentals.update_one(
            {"id": payment["reference_id"]},
            {"$set": {"payment_status": "paid", "status": "confirmed"}}
        )
    elif payment["payment_type"] == "purchase":
        await db.purchases.update_one(
            {"id": payment["reference_id"]},
            {"$set": {"payment_status": "paid", "status": "completed"}}
        )
        purchase = await db.purchases.find_one({"id": payment["reference_id"]})
        if purchase:
            await db.cars.update_one({"id": purchase["car_id"]}, {"$set": {"status": "sold"}})
    
    return {"status": "success", "message": "Payment captured successfully"}

@api_router.get("/payments/config")
async def get_paypal_config():
    return {"client_id": PAYPAL_CLIENT_ID}

# ============== ADMIN ROUTES ==============

@api_router.get("/admin/stats")
async def get_admin_stats(user: dict = Depends(get_admin_user)):
    total_cars = await db.cars.count_documents({})
    total_users = await db.users.count_documents({})
    total_rentals = await db.rentals.count_documents({})
    total_purchases = await db.purchases.count_documents({})
    pending_sell_requests = await db.sell_requests.count_documents({"status": "pending"})
    
    return {
        "total_cars": total_cars,
        "total_users": total_users,
        "total_rentals": total_rentals,
        "total_purchases": total_purchases,
        "pending_sell_requests": pending_sell_requests
    }

@api_router.get("/admin/sell-requests", response_model=List[SellRequestResponse])
async def get_all_sell_requests(user: dict = Depends(get_admin_user)):
    requests = await db.sell_requests.find({}, {"_id": 0}).to_list(100)
    return requests

@api_router.put("/admin/sell-requests/{request_id}/approve")
async def approve_sell_request(request_id: str, user: dict = Depends(get_admin_user)):
    request = await db.sell_requests.find_one({"id": request_id})
    if not request:
        raise HTTPException(status_code=404, detail="Request not found")
    
    car_id = str(uuid.uuid4())
    car_doc = {
        "id": car_id,
        "title": request["title"],
        "brand": request["brand"],
        "model": request["model"],
        "year": request["year"],
        "price": request["expected_price"],
        "rental_price_per_day": None,
        "listing_type": "sale",
        "description": request["description"],
        "mileage": request["mileage"],
        "fuel_type": request["fuel_type"],
        "transmission": request["transmission"],
        "seats": request["seats"],
        "color": request["color"],
        "images": request["images"],
        "features": request["features"],
        "location": request["location"],
        "owner_id": request["user_id"],
        "status": "available",
        "is_featured": False,
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    await db.cars.insert_one(car_doc)
    await db.sell_requests.update_one({"id": request_id}, {"$set": {"status": "approved"}})
    
    return {"message": "Sell request approved", "car_id": car_id}

@api_router.put("/admin/sell-requests/{request_id}/reject")
async def reject_sell_request(request_id: str, user: dict = Depends(get_admin_user)):
    result = await db.sell_requests.update_one({"id": request_id}, {"$set": {"status": "rejected"}})
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Request not found")
    return {"message": "Sell request rejected"}

@api_router.put("/admin/cars/{car_id}/feature")
async def toggle_featured(car_id: str, user: dict = Depends(get_admin_user)):
    car = await db.cars.find_one({"id": car_id})
    if not car:
        raise HTTPException(status_code=404, detail="Car not found")
    
    new_featured = not car.get("is_featured", False)
    await db.cars.update_one({"id": car_id}, {"$set": {"is_featured": new_featured}})
    return {"is_featured": new_featured}

@api_router.get("/admin/users")
async def get_all_users(user: dict = Depends(get_admin_user)):
    users = await db.users.find({}, {"_id": 0, "password": 0}).to_list(100)
    return users

@api_router.put("/admin/users/{user_id}/role")
async def update_user_role(user_id: str, role: str, admin: dict = Depends(get_admin_user)):
    if role not in ["user", "admin"]:
        raise HTTPException(status_code=400, detail="Invalid role")
    result = await db.users.update_one({"id": user_id}, {"$set": {"role": role}})
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="User not found")
    return {"message": f"User role updated to {role}"}

# ============== IMAGE UPLOAD ==============

@api_router.post("/upload")
async def upload_image(file: UploadFile = File(...)):
    contents = await file.read()
    base64_image = base64.b64encode(contents).decode('utf-8')
    mime_type = file.content_type or 'image/jpeg'
    data_url = f"data:{mime_type};base64,{base64_image}"
    return {"url": data_url}

# ============== COMPARE ==============

@api_router.post("/cars/compare")
async def compare_cars(car_ids: List[str]):
    if len(car_ids) < 2 or len(car_ids) > 4:
        raise HTTPException(status_code=400, detail="Select 2-4 cars to compare")
    
    cars = await db.cars.find({"id": {"$in": car_ids}}, {"_id": 0}).to_list(4)
    return cars

# Root endpoint
@api_router.get("/")
async def root():
    return {"message": "AutoMotive API - Car Rentals & Sales"}

# Include router
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
