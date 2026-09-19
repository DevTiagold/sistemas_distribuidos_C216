from fastapi import FastAPI

app = FastAPI()


@app.get("/")
def root():
    return {"message": "Backend C216 funcionando!"}


@app.get("/health")
def health():
    return {"status": "ok"}