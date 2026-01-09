
### 启动后端
'''
cd backend
uvicorn main:app --reload --host 127.0.0.1 --port 5000


uvicorn main:app --reload --host 127.0.0.1 --port 5000 ; Start-Process "http://127.0.0.1:5000/docs"

Start-Process powershell -ArgumentList "=uvicorn main:app --reload --host 127.0.0.1 --port 5000" ; Start-Sleep 1 ; Start-Process "http://127.0.0.1:5000/docs"


'''