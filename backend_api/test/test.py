import requests

BASE_URL = "http://127.0.0.1:5000/api"

def test_upload_moe():
    files = {"file": open("sample.pdf", "rb")}
    data = {"orgName": "TestOrg", "versionLabel": "v1.0"}
    resp = requests.post(f"{BASE_URL}/moe/upload", files=files, data=data)
    result = resp.json()
    print("=== MOE Upload Result ===")
    print(result)
    return result.get("moeId")

def test_start_audit(moe_id):
    payload = {
        "moeId": moe_id,
        "regulationId": "PART-145",
        "selectedRequirementIds": ["145.A.30(d)", "145.A.65"]
    }
    resp = requests.post(f"{BASE_URL}/audits", json=payload)
    result = resp.json()
    print("\n=== Audit Result ===")
    print(result)

if __name__ == "__main__":
    moe_id = test_upload_moe()
    if moe_id:
        test_start_audit(moe_id)
