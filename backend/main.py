from fastapi import FastAPI, Request
from fastapi.responses import JSONResponse
from fastapi.responses import StreamingResponse
import json
from pydantic import BaseModel
from google import genai
import os
import asyncio
from dotenv import load_dotenv
from helper import chat_history
from services.token_service import TokenService
from fastapi.middleware.cors import CORSMiddleware
import time

token_service = TokenService()
app = FastAPI()
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    status_code = getattr(exc, "status_code", 500)
    return JSONResponse(
        status_code=status_code,
        content={"status": False, "error_type": type(exc).__name__, "Error": str(exc)},
    )


load_dotenv()  # Load environment variables from .env file

API_KEY = os.getenv("GEMINI_API_KEY")
client = genai.Client(api_key=API_KEY)

history = []


class Message(BaseModel):
    message: str


@app.get("/")
async def root():
    return {"status": "Running...."}


@app.post("/chat")
async def chat(req: Message):

    prompt = req.message

    async def event_generator():

        stream = client.models.generate_content_stream(
            model="gemini-2.5-flash", contents=prompt
        )

        full_response = ""

        for chunk in stream:
            if chunk.text:
                print("CHUNK AT:", time.time(), "=>", repr(chunk.text[:30]))
                full_response += chunk.text

                yield (f"data: {json.dumps({'delta': chunk.text})}\n\n")

                await asyncio.sleep(0)

        yield "data: [DONE]\n\n"

        usage = token_service.calculate_usage(prompt, full_response)

        chat_history("Gemini_AI", {"response": full_response, **usage})

    return StreamingResponse(
        event_generator(),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "Connection": "keep-alive",
            "X-Accel-Buffering": "no",
        },
    )
