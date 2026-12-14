from pathlib import Path
import traceback
import json

from fastapi import FastAPI, HTTPException, Depends
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, HttpUrl
from sqlalchemy.orm import Session
from starlette.concurrency import run_in_threadpool
from playwright.sync_api import sync_playwright

from database import TaskHistory, get_db

app = FastAPI(
    title="BrowserBuddy AI Automation Agent",
    version="4.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://localhost:5174"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"]
)

DOWNLOAD_DIR = Path(__file__).resolve().parent / "downloads"
DOWNLOAD_DIR.mkdir(parents=True, exist_ok=True)


class TaskRequest(BaseModel):
    task: str
    url: HttpUrl


@app.get("/")
def home():
    return {
        "application": "BrowserBuddy",
        "version": "4.0",
        "message": "BrowserBuddy backend and database connected"
    }


@app.get("/api/health")
def health():
    return {"status": "healthy"}


def inspect_website(page):
    return {
        "title": page.title(),
        "url": page.url,
        "links": page.locator("a").all_text_contents()[:30],
        "buttons": page.locator("button").all_text_contents()[:30],
        "inputs": page.locator("input").evaluate_all(
            """elements => elements.map(el => ({
                type: el.type,
                name: el.name,
                placeholder: el.placeholder
            }))"""
        )[:30]
    }


def execute_browser_task(task, url):
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)

        try:
            context = browser.new_context(accept_downloads=True)
            page = context.new_page()

            page.goto(
                url,
                wait_until="domcontentloaded",
                timeout=60000
            )

            page.wait_for_timeout(2000)

            website_data = inspect_website(page)

            login_required = (
                page.locator('input[type="password"]').count() > 0
            )

            return {
                "application": "BrowserBuddy",
                "task": task,
                "status": "website_inspected",
                "website": page.url,
                "page_title": page.title(),
                "login_required": login_required,
                "website_structure": website_data,
                "download_folder": str(DOWNLOAD_DIR),
                "actions_performed": [
                    "Opened requested website",
                    "Inspected website structure",
                    "Identified links",
                    "Identified buttons",
                    "Identified input fields"
                ],
                "message": (
                    "Login detected. Please log in manually."
                    if login_required
                    else "Website inspected successfully."
                ),
                "verification": "Website loaded successfully"
            }

        finally:
            browser.close()


@app.post("/api/plan")
def create_plan(request: TaskRequest):

    if not request.task.strip():
        raise HTTPException(
            status_code=400,
            detail="Please enter a task."
        )

    return {
        "task": request.task,
        "website": str(request.url),
        "plan": [
            "Understand user instruction",
            "Open requested website",
            "Inspect website",
            "Identify links and buttons",
            "Identify input fields",
            "Check login requirement",
            "Verify website loading"
        ]
    }


@app.post("/api/run")
async def run_task(
    request: TaskRequest,
    db: Session = Depends(get_db)
):

    if not request.task.strip():
        raise HTTPException(
            status_code=400,
            detail="Please enter a task."
        )

    # Save task before execution
    new_task = TaskHistory(
        task=request.task,
        website_url=str(request.url),
        status="running"
    )

    db.add(new_task)
    db.commit()
    db.refresh(new_task)

    try:

        result = await run_in_threadpool(
            execute_browser_task,
            request.task,
            str(request.url)
        )

        new_task.status = "completed"
        new_task.page_title = result["page_title"]
        new_task.result = json.dumps(result)

        db.commit()

        result["task_id"] = new_task.id

        return result

    except Exception as error:

        new_task.status = "failed"
        new_task.error = str(error)

        db.commit()

        traceback.print_exc()

        raise HTTPException(
            status_code=500,
            detail=f"{type(error).__name__}: {str(error)}"
        )


@app.get("/api/tasks")
def get_task_history(
    db: Session = Depends(get_db)
):

    tasks = (
        db.query(TaskHistory)
        .order_by(TaskHistory.id.desc())
        .all()
    )

    return [
        {
            "id": task.id,
            "task": task.task,
            "website_url": task.website_url,
            "status": task.status,
            "page_title": task.page_title,
            "error": task.error,
            "created_at": (
                task.created_at.isoformat()
                if task.created_at else None
            )
        }
        for task in tasks
    ]


@app.get("/api/tasks/{task_id}")
def get_task(
    task_id: int,
    db: Session = Depends(get_db)
):

    task = db.query(TaskHistory).filter(
        TaskHistory.id == task_id
    ).first()

    if not task:
        raise HTTPException(
            status_code=404,
            detail="Task not found"
        )

    return {
        "id": task.id,
        "task": task.task,
        "website_url": task.website_url,
        "status": task.status,
        "page_title": task.page_title,
        "result": task.result,
        "error": task.error
    }