from playwright.sync_api import sync_playwright
import json

URLS = [
    ("home", "http://127.0.0.1:3000/"),
    ("about", "http://127.0.0.1:3000/about"),
    ("category", "http://127.0.0.1:3000/category/mysql"),
    ("archive", "http://127.0.0.1:3000/archive/2026"),
]

results = []

with sync_playwright() as p:
    browser = p.chromium.launch(headless=True)
    for name, url in URLS:
        page = browser.new_page()
        console_messages = []
        page.on("console", lambda msg: console_messages.append({"type": msg.type, "text": msg.text}))
        page.goto(url, wait_until="networkidle", timeout=120000)

        title = page.locator("h1").first.text_content() if page.locator("h1").count() else ""
        hero_description = page.locator(".hero-description").first.text_content() if page.locator(".hero-description").count() else ""
        body_text = page.locator("main").inner_text() if page.locator("main").count() else ""
        text_preview = " ".join(body_text.split())[:240]

        results.append({
            "page": name,
            "url": url,
            "title": title,
            "heroDescription": hero_description,
            "textPreview": text_preview,
            "consoleErrors": [m for m in console_messages if m["type"] == "error"],
        })
        page.close()
    browser.close()

print(json.dumps(results, ensure_ascii=False, indent=2))
