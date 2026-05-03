from fastapi import FastAPI, File, UploadFile, Form, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv
import base64
import httpx
import os

load_dotenv()

app = FastAPI(title="Image Q&A AI API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000"], 
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

API_KEY = os.getenv("GROQ_API_KEY")
API_URL = "https://api.groq.com/openai/v1/chat/completions"
MODEL_NAME = "meta-llama/llama-4-scout-17b-16e-instruct"

@app.post("/analyze-image")
async def analyze_image(
    image: UploadFile = File(...),
    question: str = Form(...) # We now accept a custom question!
):
    if not image.content_type.startswith("image/"):
        raise HTTPException(status_code=400, detail="File uploaded is not a valid image.")

    if not API_KEY:
        raise HTTPException(status_code=500, detail="API Key is not configured on the server.")

    try:
        image_bytes = await image.read()
        base64_image = base64.b64encode(image_bytes).decode('utf-8')
    except Exception:
        raise HTTPException(status_code=500, detail="Failed to process image file.")

    # We instruct the AI to be concise and answer the specific question
    system_prompt = f"You are a helpful AI analyzing an image. Answer the user's question accurately and keep your response short, direct, and to the point (1-3 sentences maximum)."

    headers = {
        "Authorization": f"Bearer {API_KEY}",
        "Content-Type": "application/json"
    }
    
    payload = {
        "model": MODEL_NAME,
        "messages": [
            {
                "role": "system",
                "content": system_prompt
            },
            {
                "role": "user",
                "content": [
                    {"type": "text", "text": question},
                    {
                        "type": "image_url",
                        "image_url": {
                            "url": f"data:{image.content_type};base64,{base64_image}"
                        }
                    }
                ]
            }
        ],
        "max_tokens": 150, # Reduced tokens to ensure short answers
        "temperature": 0.2
    }

    async with httpx.AsyncClient() as client:
        try:
            response = await client.post(API_URL, headers=headers, json=payload, timeout=60.0)
            response.raise_for_status() 
            data = response.json()
            
            return {
                "status": "success",
                "question": question,
                "result": data["choices"][0]["message"]["content"]
            }
            
        except httpx.HTTPStatusError as e:
            raise HTTPException(status_code=e.response.status_code, detail=f"API Error: {e.response.text}")
        except Exception as e:
            raise HTTPException(status_code=500, detail=f"Internal Server Error: {str(e)}")