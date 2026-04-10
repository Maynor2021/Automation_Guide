import { useState } from "react";

const sections = [
  {
    id: "mindset",
    emoji: "🧠",
    title: "Mindset del QA Automation Engineer",
    color: "#6366f1",
    content: [
      {
        subtitle: "¿Qué es la automatización de tests?",
        text: "Es el proceso de escribir código que verifica que tu aplicación funciona correctamente, sin intervención humana. No reemplaza al tester manual — lo potencia.",
      },
      {
        subtitle: "La Pirámide de Testing",
        code: `
┌─────────────────────┐
│      E2E Tests      │  ← Pocos, lentos, caros (Playwright)
├─────────────────────┤
│  Integration Tests  │  ← Medianos (API + DB)
├─────────────────────┤
│     Unit Tests      │  ← Muchos, rápidos, baratos (pytest)
└─────────────────────┘

Regla: 70% Unit | 20% Integration | 10% E2E`,
      },
      {
        subtitle: "Qué SÍ automatizar",
        list: [
          "✅ Flujos críticos del negocio (login, checkout, registro)",
          "✅ Tests que se repiten en cada release",
          "✅ Regresión (verificar que nada se rompió)",
          "✅ Tests con muchos datos (data-driven)",
          "✅ APIs y contratos de servicios",
          "✅ Formularios y validaciones",
          "✅ Flujos de usuario predecibles",
        ],
      },
      {
        subtitle: "Qué NO automatizar",
        list: [
          "❌ Tests exploratorios (requieren intuición humana)",
          "❌ UX/UI subjetiva (¿se ve bonito?)",
          "❌ Features que cambian constantemente",
          "❌ Tests que solo correrás 1 vez",
          "❌ CAPTCHAs (intencionalmente anti-bot)",
          "❌ Autenticación 2FA real con SMS",
          "❌ Contenido generado aleatoriamente sin seed",
        ],
      },
    ],
  },
  {
    id: "architecture",
    emoji: "🏗️",
    title: "Arquitectura: Page Object Model (POM)",
    color: "#0ea5e9",
    content: [
      {
        subtitle: "¿Por qué POM?",
        text: "Separa la lógica de los tests de la interacción con la UI. Si cambia un selector, solo lo cambias en UN lugar, no en 50 tests.",
      },
      {
        subtitle: "Estructura del Proyecto",
        code: `proyecto/
├── config/
│   ├── __init__.py
│   └── settings.py          # Variables globales, env vars
├── pages/
│   ├── __init__.py
│   ├── base_page.py         # Métodos comunes a todas las páginas
│   ├── login_page.py        # Selectores y acciones del login
│   ├── inventory_page.py
│   └── checkout_page.py
├── tests/
│   ├── __init__.py
│   ├── conftest.py          # Fixtures compartidos
│   ├── test_login.py
│   ├── test_checkout.py
│   └── test_inventory.py
├── utils/
│   ├── helpers.py           # Funciones reutilizables
│   └── logger.py            # Logging personalizado
├── test_data/
│   └── users.json           # Datos de prueba
├── screenshots/             # Evidencias automáticas
├── reports/                 # Reportes HTML
├── .env                     # Variables de entorno (no subir a git)
├── pytest.ini               # Configuración de pytest
└── requirements.txt`,
      },
      {
        subtitle: "settings.py",
        code: `import os
from dotenv import load_dotenv

load_dotenv()

class Config:
    BASE_URL     = os.getenv("BASE_URL", "https://www.saucedemo.com")
    HEADLESS     = os.getenv("HEADLESS", "False").lower() == "true"
    TEST_USER    = os.getenv("TEST_USER", "standard_user")
    TEST_PASSWORD= os.getenv("TEST_PASSWORD", "secret_sauce")
    TIMEOUT      = int(os.getenv("TIMEOUT", "10000"))
    SLOW_MO      = int(os.getenv("SLOW_MO", "0"))  # ms entre acciones
    BROWSER      = os.getenv("BROWSER", "chromium") # chromium|firefox|webkit`,
      },
      {
        subtitle: "base_page.py",
        code: `from playwright.sync_api import Page, expect
from config.settings import Config

class BasePage:
    def __init__(self, page: Page):
        self.page = page
        self.timeout = Config.TIMEOUT

    def navigate(self, url: str):
        self.page.goto(url)

    def click(self, selector: str):
        self.page.locator(selector).click(timeout=self.timeout)

    def fill(self, selector: str, text: str):
        self.page.locator(selector).fill(text)

    def get_text(self, selector: str) -> str:
        return self.page.locator(selector).inner_text()

    def is_visible(self, selector: str) -> bool:
        return self.page.locator(selector).is_visible()

    def wait_for(self, selector: str):
        self.page.locator(selector).wait_for(timeout=self.timeout)

    def take_screenshot(self, name: str):
        self.page.screenshot(path=f"screenshots/{name}.png")

    def expect_url(self, url: str):
        expect(self.page).to_have_url(url, timeout=self.timeout)`,
      },
      {
        subtitle: "login_page.py",
        code: `from pages.base_page import BasePage

class LoginPage(BasePage):
    # Selectores — un solo lugar para mantenerlos
    USERNAME_INPUT  = "#user-name"
    PASSWORD_INPUT  = "#password"
    LOGIN_BUTTON    = "#login-button"
    ERROR_MESSAGE   = "[data-test='error']"

    def login(self, username: str, password: str):
        self.fill(self.USERNAME_INPUT, username)
        self.fill(self.PASSWORD_INPUT, password)
        self.click(self.LOGIN_BUTTON)

    def get_error_message(self) -> str:
        return self.get_text(self.ERROR_MESSAGE)

    def is_error_visible(self) -> bool:
        return self.is_visible(self.ERROR_MESSAGE)`,
      },
    ],
  },
  {
    id: "fixtures",
    emoji: "🔧",
    title: "Fixtures y conftest.py",
    color: "#10b981",
    content: [
      {
        subtitle: "¿Qué es un fixture?",
        text: "Es una función que prepara el entorno antes del test y lo limpia después. pytest los maneja automáticamente.",
      },
      {
        subtitle: "conftest.py completo",
        code: `import pytest
from playwright.sync_api import sync_playwright
from config.settings import Config
from pages.login_page import LoginPage
from pages.inventory_page import InventoryPage

# ─── BROWSER ───────────────────────────────────────────
@pytest.fixture(scope="session")  # Una sola vez por sesión
def browser_instance():
    with sync_playwright() as p:
        browsers = {
            "chromium": p.chromium,
            "firefox": p.firefox,
            "webkit": p.webkit,
        }
        browser = browsers[Config.BROWSER].launch(
            headless=Config.HEADLESS,
            slow_mo=Config.SLOW_MO,
        )
        yield browser
        browser.close()

# ─── PAGE ──────────────────────────────────────────────
@pytest.fixture(scope="function")  # Nueva página por cada test
def page(browser_instance):
    context = browser_instance.new_context(
        viewport={"width": 1280, "height": 720},
        record_video_dir="videos/",  # Graba video del test
    )
    page = context.new_page()
    yield page
    # Teardown automático
    page.close()
    context.close()

# ─── LOGIN RÁPIDO ──────────────────────────────────────
@pytest.fixture
def authenticated_page(page):
    """Ya llega logueado a inventory"""
    page.goto(Config.BASE_URL)
    login = LoginPage(page)
    login.login(Config.TEST_USER, Config.TEST_PASSWORD)
    return page

# ─── SCREENSHOT EN FALLOS ──────────────────────────────
@pytest.hookimpl(tryfirst=True, hookwrapper=True)
def pytest_runtest_makereport(item, call):
    outcome = yield
    rep = outcome.get_result()
    if rep.when == "call" and rep.failed:
        if "page" in item.funcargs:
            page = item.funcargs["page"]
            name = item.nodeid.replace("/", "_").replace("::", "_")
            page.screenshot(path=f"screenshots/FAIL_{name}.png")`,
      },
      {
        subtitle: "Scopes de fixtures",
        code: `# scope="function"  → se crea y destruye por cada test (default)
# scope="class"     → se comparte entre tests de una clase
# scope="module"    → se comparte entre tests de un archivo
# scope="session"   → se crea una vez por toda la ejecución

# Ejemplo: browser una vez, page nueva por cada test
@pytest.fixture(scope="session")
def browser(): ...

@pytest.fixture(scope="function")
def page(browser): ...`,
      },
    ],
  },
  {
    id: "locators",
    emoji: "🎯",
    title: "Locators: Cómo encontrar elementos",
    color: "#f59e0b",
    content: [
      {
        subtitle: "Jerarquía de locators (de mejor a peor)",
        list: [
          "1️⃣ getByRole() — semántico, robusto, accesible",
          "2️⃣ getByTestId() — data-testid en el HTML",
          "3️⃣ getByLabel() — inputs con label asociado",
          "4️⃣ getByPlaceholder() — por placeholder",
          "5️⃣ getByText() — por texto visible",
          "6️⃣ CSS Selector (#id, .class) — aceptable",
          "7️⃣ XPath — último recurso, frágil",
        ],
      },
      {
        subtitle: "Ejemplos prácticos",
        code: `# ✅ PREFERIDOS
page.get_by_role("button", name="Login")
page.get_by_role("textbox", name="Username")
page.get_by_test_id("login-button")       # data-testid="login-button"
page.get_by_label("Email address")
page.get_by_placeholder("Enter email")
page.get_by_text("Add to cart")

# ✅ CSS — aceptable con data-test
page.locator("[data-test='error']")
page.locator("#user-name")

# ⚠️ EVITAR — frágiles
page.locator("div > form > div:nth-child(2) > input")
page.locator("//input[@class='input_error form_input']")

# Combinar locators
page.locator(".product").filter(has_text="Backpack")
page.get_by_role("listitem").nth(0)  # primer elemento`,
      },
      {
        subtitle: "Assertions (expect)",
        code: `from playwright.sync_api import expect

# Visibilidad
expect(page.locator("#elemento")).to_be_visible()
expect(page.locator("#elemento")).to_be_hidden()

# Texto
expect(page.locator("h1")).to_have_text("Products")
expect(page.locator("h1")).to_contain_text("Prod")

# URL
expect(page).to_have_url("https://ejemplo.com/inventory")
expect(page).to_have_url(re.compile(r"/inventory"))

# Input
expect(page.locator("input")).to_have_value("standard_user")
expect(page.locator("input")).to_be_enabled()
expect(page.locator("input")).to_be_disabled()

# Count
expect(page.locator(".product")).to_have_count(6)

# Atributo
expect(page.locator("img")).to_have_attribute("alt", "Backpack")`,
      },
    ],
  },
  {
    id: "types",
    emoji: "📋",
    title: "Tipos de Tests que puedes hacer",
    color: "#ec4899",
    content: [
      {
        subtitle: "1. Tests funcionales E2E",
        code: `def test_complete_purchase(authenticated_page):
    """Flujo completo: login → agregar → checkout → confirmar"""
    inv = InventoryPage(authenticated_page)
    inv.add_product_to_cart("Sauce Labs Backpack")
    
    cart = inv.go_to_cart()
    cart.proceed_to_checkout()
    
    checkout = CheckoutPage(authenticated_page)
    checkout.fill_info("John", "Doe", "12345")
    checkout.finish_order()
    
    assert checkout.get_confirmation() == "Thank you for your order!"`,
      },
      {
        subtitle: "2. Tests negativos",
        code: `@pytest.mark.parametrize("user,pwd,error", [
    ("locked_out_user", "secret_sauce", "Sorry, this user has been locked out"),
    ("invalid_user",    "secret_sauce", "Username and password do not match"),
    ("standard_user",   "wrong_pass",  "Username and password do not match"),
    ("",                "",            "Username is required"),
])
def test_login_errors(page, user, pwd, error):
    page.goto(Config.BASE_URL)
    login = LoginPage(page)
    login.login(user, pwd)
    assert error in login.get_error_message()`,
      },
      {
        subtitle: "3. Tests de API",
        code: `import requests

def test_api_get_products():
    response = requests.get("https://api.ejemplo.com/products")
    assert response.status_code == 200
    data = response.json()
    assert len(data) > 0
    assert "id" in data[0]
    assert "name" in data[0]

def test_api_create_user():
    payload = {"name": "John", "email": "john@test.com"}
    response = requests.post("/api/users", json=payload)
    assert response.status_code == 201
    assert response.json()["email"] == "john@test.com"

# Interceptar API desde el navegador con Playwright
def test_intercept_api(page):
    responses = []
    page.on("response", lambda r: responses.append(r) if "api" in r.url else None)
    page.goto(Config.BASE_URL)
    api_calls = [r for r in responses if r.status == 200]
    assert len(api_calls) > 0`,
      },
      {
        subtitle: "4. Tests visuales (screenshot comparison)",
        code: `def test_homepage_visual(page):
    page.goto(Config.BASE_URL)
    # Compara con screenshot guardado previamente
    expect(page).to_have_screenshot("homepage.png", threshold=0.1)
    
    # O snapshot manual
    page.screenshot(path="screenshots/current.png", full_page=True)`,
      },
      {
        subtitle: "5. Tests de performance",
        code: `def test_page_load_time(page):
    import time
    start = time.time()
    page.goto(Config.BASE_URL)
    page.wait_for_load_state("networkidle")
    elapsed = time.time() - start
    assert elapsed < 3.0, f"Tardó {elapsed:.2f}s, máximo permitido 3s"

def test_web_vitals(page):
    page.goto(Config.BASE_URL)
    # Obtener métricas de performance del navegador
    metrics = page.evaluate("""() => {
        const nav = performance.getEntriesByType('navigation')[0]
        return {
            ttfb: nav.responseStart - nav.requestStart,
            fcp: performance.getEntriesByName('first-contentful-paint')[0]?.startTime
        }
    }""")
    assert metrics["ttfb"] < 500  # Time to First Byte < 500ms`,
      },
      {
        subtitle: "6. Tests de accesibilidad",
        code: `# pip install axe-playwright-python
from axe_playwright_python.sync_playwright import Axe

def test_accessibility(page):
    page.goto(Config.BASE_URL)
    axe = Axe()
    results = axe.run(page)
    violations = results.violations
    assert len(violations) == 0, f"Violations: {violations}"`,
      },
    ],
  },
  {
    id: "bestpractices",
    emoji: "⭐",
    title: "Mejores Prácticas",
    color: "#8b5cf6",
    content: [
      {
        subtitle: "DRY — No te repitas",
        code: `# ❌ MAL — repites el login en cada test
def test_add_to_cart(page):
    page.goto(Config.BASE_URL)
    page.fill("#user-name", "standard_user")
    page.fill("#password", "secret_sauce")
    page.click("#login-button")
    # ... test

# ✅ BIEN — fixture que ya logueó
def test_add_to_cart(authenticated_page):
    inv = InventoryPage(authenticated_page)
    inv.add_product("Backpack")
    assert inv.cart_count() == "1"`,
      },
      {
        subtitle: "Tests independientes",
        code: `# ❌ MAL — test 2 depende de que test 1 haya corrido antes
def test_1_add_to_cart(): ...
def test_2_checkout(): ...  # falla si test_1 no corrió

# ✅ BIEN — cada test prepara su propio estado
def test_checkout(authenticated_page):
    inv = InventoryPage(authenticated_page)
    inv.add_product("Backpack")  # prepara el estado aquí mismo
    inv.go_to_cart().checkout()`,
      },
      {
        subtitle: "Esperas correctas",
        code: `# ❌ NUNCA usar time.sleep() — hace tests lentos y frágiles
import time
time.sleep(3)  # ← PROHIBIDO

# ✅ Esperas inteligentes de Playwright (auto-waiting)
page.locator("#elemento").click()           # espera que sea clickeable
page.locator("#elemento").wait_for()        # espera que aparezca
page.wait_for_load_state("networkidle")     # espera que la red esté quieta
page.wait_for_url("**/inventory**")         # espera URL específica
expect(page.locator("#el")).to_be_visible() # assertion con timeout`,
      },
      {
        subtitle: "Nombres descriptivos",
        code: `# ❌ MAL
def test_1(): ...
def test_login_fail(): ...

# ✅ BIEN — nombre describe: qué, bajo qué condición, resultado esperado
def test_login_with_valid_credentials_redirects_to_inventory(): ...
def test_login_with_locked_user_shows_error_message(): ...
def test_add_product_to_cart_increases_cart_counter(): ...`,
      },
      {
        subtitle: "pytest.ini — configuración global",
        code: `[pytest]
testpaths = tests
python_files = test_*.py
python_classes = Test*
python_functions = test_*

# Markers personalizados
markers =
    smoke: Tests críticos que corren en cada commit
    regression: Suite completa de regresión
    api: Tests de API únicamente
    slow: Tests que demoran más de 30 segundos

# Opciones por defecto
addopts = 
    -v
    --html=reports/report.html
    --self-contained-html
    --tb=short`,
      },
      {
        subtitle: "Correr tests por categoría",
        code: `# Marcar tests
@pytest.mark.smoke
def test_login_works(): ...

@pytest.mark.regression
def test_full_checkout_flow(): ...

# Correr solo smoke tests
pytest -m smoke

# Correr todo menos los lentos
pytest -m "not slow"

# Correr en paralelo (pip install pytest-xdist)
pytest -n 4  # 4 procesos en paralelo

# Con reporte HTML
pytest --html=reports/report.html

# Ver output en tiempo real
pytest -s -v`,
      },
    ],
  },
  {
    id: "advanced",
    emoji: "🚀",
    title: "Técnicas Avanzadas",
    color: "#ef4444",
    content: [
      {
        subtitle: "Mock de red — interceptar requests",
        code: `def test_with_mocked_api(page):
    # Interceptar y modificar respuesta de API
    def handle_route(route):
        route.fulfill(
            status=200,
            content_type="application/json",
            body='[{"id":1,"name":"Fake Product","price":9.99}]'
        )
    
    page.route("**/api/products", handle_route)
    page.goto(Config.BASE_URL)
    # Ahora la página usa los datos falsos
    assert page.locator(".product-name").count() == 1`,
      },
      {
        subtitle: "Storage State — guardar sesión",
        code: `# Guardar el estado de autenticación
def test_save_session(browser):
    context = browser.new_context()
    page = context.new_page()
    page.goto(Config.BASE_URL)
    LoginPage(page).login("standard_user", "secret_sauce")
    # Guardar cookies y localStorage
    context.storage_state(path="auth_state.json")

# Usar la sesión guardada (no necesita hacer login)
@pytest.fixture
def auth_context(browser):
    context = browser.new_context(storage_state="auth_state.json")
    yield context
    context.close()`,
      },
      {
        subtitle: "Data-Driven con JSON",
        code: `# test_data/users.json
# [
#   {"user": "standard_user", "role": "normal", "can_buy": true},
#   {"user": "problem_user",  "role": "buggy",  "can_buy": false}
# ]

import json

def load_users():
    with open("test_data/users.json") as f:
        return json.load(f)

@pytest.mark.parametrize("user_data", load_users())
def test_user_can_access(page, user_data):
    page.goto(Config.BASE_URL)
    LoginPage(page).login(user_data["user"], "secret_sauce")
    if user_data["can_buy"]:
        assert InventoryPage(page).is_loaded()
    else:
        assert "error" in page.url`,
      },
      {
        subtitle: "Playwright con múltiples tabs",
        code: `def test_multiple_tabs(context):
    page1 = context.new_page()
    page2 = context.new_page()
    
    page1.goto("https://app.ejemplo.com/dashboard")
    page2.goto("https://app.ejemplo.com/reports")
    
    # Trabajar en page1
    page1.bring_to_front()
    page1.locator("#btn").click()
    
    # Cambiar a page2
    page2.bring_to_front()
    expect(page2.locator("#status")).to_have_text("Updated")`,
      },
      {
        subtitle: "CI/CD — GitHub Actions",
        code: `# .github/workflows/tests.yml
name: Playwright Tests

on: [push, pull_request]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      
      - name: Setup Python
        uses: actions/setup-python@v4
        with:
          python-version: '3.11'
      
      - name: Install dependencies
        run: |
          pip install -r requirements.txt
          playwright install chromium
      
      - name: Run smoke tests
        env:
          HEADLESS: "true"
          BASE_URL: $\{{ secrets.BASE_URL \}}
        run: pytest -m smoke --html=reports/report.html
      
      - name: Upload report
        uses: actions/upload-artifact@v3
        if: always()
        with:
          name: test-report
          path: reports/`,
      },
    ],
  },
  {
    id: "exercises",
    emoji: "💪",
    title: "Ejercicios Prácticos",
    color: "#14b8a6",
    content: [
      {
        subtitle: "🥉 Nivel 1 — Básico (SauceDemo)",
        list: [
          "1. Login exitoso con standard_user",
          "2. Login fallido — verificar mensaje de error",
          "3. Agregar 1 producto al carrito",
          "4. Verificar que el contador del carrito aumenta",
          "5. Logout exitoso",
        ],
      },
      {
        subtitle: "🥈 Nivel 2 — Intermedio (SauceDemo)",
        list: [
          "1. Flujo completo: login → agregar 3 productos → checkout → confirmar",
          "2. Ordenar productos por precio (bajo a alto) — verificar orden",
          "3. Remover producto del carrito — verificar que desaparece",
          "4. Parametrizar: probar con 3 tipos de usuario diferentes",
          "5. Agregar screenshot automático en cada paso",
        ],
      },
      {
        subtitle: "🥇 Nivel 3 — Avanzado",
        list: [
          "1. Implementar POM completo para una web real (tu eliges)",
          "2. Tests de API con requests + validar en UI",
          "3. Mock de API — simular servidor caído (status 500)",
          "4. Tests en paralelo con pytest-xdist",
          "5. Reporte HTML automático con evidencias de screenshots",
          "6. Integrar con GitHub Actions (CI pipeline completo)",
        ],
      },
      {
        subtitle: "Sites para practicar",
        code: `# Gratuitos y hechos para testing:
https://www.saucedemo.com          # E-commerce demo (tu proyecto actual)
https://demo.opencart.com          # Tienda completa
https://jsonplaceholder.typicode.com # API REST gratuita
https://reqres.in                  # API con auth
https://the-internet.herokuapp.com # Retos de automatización
https://automationexercise.com     # E-commerce con API
https://practicetestautomation.com # Ejercicios variados`,
      },
    ],
  },
  {
    id: "commands",
    emoji: "⚡",
    title: "Comandos Esenciales",
    color: "#64748b",
    content: [
      {
        subtitle: "Setup inicial",
        code: `# Crear proyecto
mkdir mi_proyecto && cd mi_proyecto
python -m venv .venv
.venv\\Scripts\\activate          # Windows
source .venv/bin/activate         # Mac/Linux

# Instalar todo
pip install playwright pytest pytest-html pytest-xdist python-dotenv requests
playwright install                # Instala los browsers`,
      },
      {
        subtitle: "Correr tests",
        code: `# Todos los tests
pytest

# Con output detallado
pytest -v

# Un archivo específico
pytest tests/test_login.py

# Un test específico
pytest tests/test_login.py::test_login_success

# Por marker
pytest -m smoke
pytest -m "smoke or regression"
pytest -m "not slow"

# En paralelo
pytest -n 4

# Con reporte HTML
pytest --html=reports/report.html --self-contained-html

# Ver el browser (no headless)
HEADLESS=False pytest -v

# Modo debug — pausa en cada acción
SLOW_MO=1000 pytest -v`,
      },
      {
        subtitle: "Playwright CodeGen — genera código automáticamente",
        code: `# Abre el browser y graba tus acciones → genera código Python
playwright codegen https://www.saucedemo.com

# Con opciones
playwright codegen --browser=firefox https://www.saucedemo.com
playwright codegen --device="iPhone 12" https://www.saucedemo.com`,
      },
    ],
  },
];

export default function App() {
  const [active, setActive] = useState("mindset");
  const [expandedItems, setExpandedItems] = useState<Record<number, boolean>>({});

  const currentSection = sections.find((s) => s.id === active) ?? sections[0];

  const toggleItem = (idx: number) => {
    setExpandedItems((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  return (
    <div style={{ fontFamily: "'Segoe UI', sans-serif", minHeight: "100vh", background: "#0f172a", color: "#e2e8f0" }}>
      {/* Header */}
      <div style={{ background: "linear-gradient(135deg, #1e293b, #0f172a)", borderBottom: "1px solid #334155", padding: "20px 24px" }}>
        <h1 style={{ margin: 0, fontSize: 20, fontWeight: 700, color: "#f8fafc" }}>
          🎭 Playwright + Python + Pytest
        </h1>
        <p style={{ margin: "4px 0 0", fontSize: 13, color: "#94a3b8" }}>Guía completa para dominar Test Automation</p>
      </div>

      {/* Nav */}
      <div style={{ display: "flex", gap: 6, padding: "12px 16px", overflowX: "auto", background: "#1e293b", borderBottom: "1px solid #334155", flexWrap: "wrap" }}>
        {sections.map((s) => (
          <button
            key={s.id}
            onClick={() => { setActive(s.id); setExpandedItems({}); }}
            style={{
              padding: "6px 12px", borderRadius: 8, border: "none", cursor: "pointer", fontSize: 12, fontWeight: 600, whiteSpace: "nowrap",
              background: active === s.id ? s.color : "#334155",
              color: active === s.id ? "#fff" : "#94a3b8",
              transition: "all 0.2s",
            }}
          >
            {s.emoji} {s.title.split(":")[0].split("—")[0].trim()}
          </button>
        ))}
      </div>

      {/* Content */}
      <div style={{ padding: "20px 16px", maxWidth: 860, margin: "0 auto" }}>
        <h2 style={{ fontSize: 18, fontWeight: 700, color: currentSection.color, marginTop: 0 }}>
          {currentSection.emoji} {currentSection.title}
        </h2>

        {currentSection.content.map((item, idx) => (
          <div key={idx} style={{ marginBottom: 16, background: "#1e293b", borderRadius: 12, border: "1px solid #334155", overflow: "hidden" }}>
            <button
              onClick={() => toggleItem(idx)}
              style={{ width: "100%", textAlign: "left", padding: "14px 16px", background: "none", border: "none", cursor: "pointer", color: "#f1f5f9", fontWeight: 600, fontSize: 14, display: "flex", justifyContent: "space-between", alignItems: "center" }}
            >
              {item.subtitle}
              <span style={{ color: "#64748b", fontSize: 18 }}>{expandedItems[idx] ? "−" : "+"}</span>
            </button>

            {expandedItems[idx] && (
              <div style={{ padding: "0 16px 16px" }}>
                {item.text && <p style={{ margin: "0 0 12px", color: "#94a3b8", fontSize: 14, lineHeight: 1.6 }}>{item.text}</p>}
                {item.list && (
                  <ul style={{ margin: 0, padding: "0 0 0 4px", listStyle: "none" }}>
                    {item.list.map((li, i) => (
                      <li key={i} style={{ padding: "4px 0", fontSize: 13, color: "#94a3b8", lineHeight: 1.5 }}>{li}</li>
                    ))}
                  </ul>
                )}
                {item.code && (
                  <pre style={{
                    background: "#0f172a", border: "1px solid #334155", borderRadius: 8,
                    padding: 14, overflowX: "auto", fontSize: 12, lineHeight: 1.6,
                    color: "#7dd3fc", margin: item.text || item.list ? "12px 0 0" : "8px 0 0",
                    whiteSpace: "pre-wrap", wordBreak: "break-word"
                  }}>
                    {item.code.trim()}
                  </pre>
                )}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
