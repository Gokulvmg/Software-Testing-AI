"""
End-to-end tests for file upload and folder (ZIP) upload.
Run: python -m pytest tests/test_uploads_e2e.py -v
Or:  python tests/test_uploads_e2e.py  (standalone)
"""
import io
import zipfile
import requests
import tempfile
import os
import sys

BASE_URL = os.environ.get("STA_API_URL", "http://127.0.0.1:8000")
TEST_USER = "sta_test_user"
TEST_PASS = "sta_test_pass_123"
TEST_EMAIL = "sta_test@example.com"

# Sample code files for testing
SIMPLE_PY = 'print("hello")'
FUNC_PY = '''
def add(a, b):
    """Add two numbers."""
    return a + b

def greet(name):
    return f"Hello, {name}!"
'''
JS_SAMPLE = '''
function multiply(x, y) {
    return x * y;
}
console.log(multiply(2, 3));
'''


def get_token():
    """Register or login and return Bearer token."""
    # Try login first
    r = requests.post(f"{BASE_URL}/api/auth/login", data={"username": TEST_USER, "password": TEST_PASS}, timeout=10)
    if r.status_code == 200:
        return r.json().get("access_token")
    # Register
    r = requests.post(f"{BASE_URL}/api/auth/register", json={
        "username": TEST_USER,
        "email": TEST_EMAIL,
        "password": TEST_PASS
    }, timeout=10)
    if r.status_code in (200, 201):
        r2 = requests.post(f"{BASE_URL}/api/auth/login", data={"username": TEST_USER, "password": TEST_PASS}, timeout=10)
        if r2.status_code == 200:
            return r2.json().get("access_token")
    raise RuntimeError(f"Cannot get token. Login: {r.status_code}, Register: {r.status_code if r.status_code else 'N/A'}")


def test_single_file_upload_simple_py(token):
    """Upload simple print('hello') Python file."""
    headers = {"Authorization": f"Bearer {token}"}
    files = {"file": ("simple.py", SIMPLE_PY.encode("utf-8"), "text/plain")}
    r = requests.post(f"{BASE_URL}/api/analysis/upload", files=files, headers=headers, timeout=60)
    assert r.status_code in (200, 201), f"Expected 200/201, got {r.status_code}: {r.text[:300]}"
    data = r.json()
    assert data.get("status") == "completed", f"Expected completed, got {data.get('status')}"
    assert "id" in data and data.get("file_name") == "simple.py"
    return data


def test_single_file_upload_func_py(token):
    """Upload Python file with functions."""
    headers = {"Authorization": f"Bearer {token}"}
    files = {"file": ("utils.py", FUNC_PY.encode("utf-8"), "text/plain")}
    r = requests.post(f"{BASE_URL}/api/analysis/upload", files=files, headers=headers, timeout=60)
    assert r.status_code in (200, 201), f"Expected 200/201, got {r.status_code}: {r.text[:300]}"
    data = r.json()
    assert data.get("status") == "completed", f"Expected completed, got {data.get('status')}"
    assert data.get("file_name") == "utils.py"
    return data


def test_paste_analyze(token):
    """Paste code and analyze via analyze-v2."""
    headers = {"Authorization": f"Bearer {token}", "Content-Type": "application/json"}
    payload = {
        "file_name": "pasted.py",
        "code_content": "x = 1\ny = 2\nprint(x + y)",
        "language": "python",
        "analysis_type": "full"
    }
    r = requests.post(f"{BASE_URL}/api/analysis/analyze-v2", json=payload, headers=headers, timeout=60)
    assert r.status_code in (200, 201), f"Expected 200/201, got {r.status_code}: {r.text[:300]}"
    data = r.json()
    assert data.get("status") == "completed"
    return data


def test_folder_zip_upload(token):
    """Upload ZIP containing multiple code files."""
    buf = io.BytesIO()
    with zipfile.ZipFile(buf, "w", zipfile.ZIP_DEFLATED) as zf:
        zf.writestr("main.py", SIMPLE_PY)
        zf.writestr("lib.py", FUNC_PY)
        zf.writestr("app.js", JS_SAMPLE)
    buf.seek(0)
    headers = {"Authorization": f"Bearer {token}"}
    files = {"file": ("test_project.zip", buf.getvalue(), "application/zip")}
    r = requests.post(f"{BASE_URL}/api/analysis/upload-folder", files=files, headers=headers, timeout=120)
    assert r.status_code in (200, 201), f"Expected 200/201, got {r.status_code}: {r.text[:300]}"
    data = r.json()
    assert "results" in data or "completed" in str(data).lower(), f"Unexpected response: {data}"
    results = data.get("results", data.get("files", []))
    assert len(results) >= 1, f"Expected at least 1 result, got {results}"
    return data


def test_list_analyses(token):
    """List analyses to confirm data persists."""
    headers = {"Authorization": f"Bearer {token}"}
    r = requests.get(f"{BASE_URL}/api/analysis/list", headers=headers, params={"limit": 5}, timeout=10)
    assert r.status_code == 200
    data = r.json()
    assert isinstance(data, list)
    return data


def run_all():
    """Run all tests and report."""
    print("=" * 50)
    print("STA Upload & Folder Tests")
    print(f"API: {BASE_URL}")
    print("=" * 50)
    try:
        token = get_token()
        print("[OK] Auth")
    except Exception as e:
        print(f"[FAIL] Auth: {e}")
        print("Make sure backend is running: cd STA/backend && python main.py")
        return 1
    results = []
    tests = [
        ("Single file (simple.py)", lambda: test_single_file_upload_simple_py(token)),
        ("Single file (utils.py)", lambda: test_single_file_upload_func_py(token)),
        ("Paste & analyze", lambda: test_paste_analyze(token)),
        ("Folder ZIP upload", lambda: test_folder_zip_upload(token)),
        ("List analyses", lambda: test_list_analyses(token)),
    ]
    for name, fn in tests:
        try:
            fn()
            print(f"[OK] {name}")
            results.append((name, True, None))
        except AssertionError as e:
            print(f"[FAIL] {name}: {e}")
            results.append((name, False, str(e)))
        except Exception as e:
            print(f"[FAIL] {name}: {e}")
            results.append((name, False, str(e)))
    passed = sum(1 for _, ok, _ in results if ok)
    print("=" * 50)
    print(f"Result: {passed}/{len(results)} passed")
    return 0 if passed == len(results) else 1


if __name__ == "__main__":
    sys.exit(run_all())
