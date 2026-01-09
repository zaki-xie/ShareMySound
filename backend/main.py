from fastapi import FastAPI
from api.routes_system import router as system_router
from api.routes_webrtc import router as webrtc_router

app = FastAPI(title="ShareMySound Backend")

app.include_router(system_router, prefix="/system")
app.include_router(webrtc_router, prefix="/webrtc")

@app.get("/")
def root():
    return {"message": "Backend is running"}
