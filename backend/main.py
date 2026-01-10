from fastapi import FastAPI
from fastapi.responses import HTMLResponse
from api.routes_system import router as system_router
from api.routes_webrtc import router as webrtc_router
from core.config import settings
from fastapi.responses import RedirectResponse
from fastapi.middleware.cors import CORSMiddleware


app = FastAPI(title="ShareMySound Backend")


app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # 或者指定你的 mobile-client 域名
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# 注册路由
app.include_router(system_router, prefix="/system")
app.include_router(webrtc_router, prefix="/webrtc")



@app.get("/", include_in_schema=False)
def root():
    return RedirectResponse(url="/docs")



# 允许 uvicorn 读取配置文件启动
if __name__ == "__main__":
    import uvicorn
    uvicorn.run(
        "main:app",
        host=settings.SERVER_HOST,
        port=settings.SERVER_PORT,
        reload=True
    )
