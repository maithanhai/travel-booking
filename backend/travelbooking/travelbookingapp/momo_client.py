import hashlib
import hmac

import requests
from django.conf import settings

class MoMoGatewayError(Exception):
    pass

def create_checkout(*, order_id, request_id, amount, redirect_url, ipn_url):
    partner_code = settings.MOMO_PARTNER_CODE
    access_key = settings.MOMO_ACCESS_KEY
    secret_key = settings.MOMO_SECRET_KEY

    if not all((partner_code, access_key, secret_key)):
        raise RuntimeError("Thiếu cấu hình MoMo Sandbox.")

    payload = {
        "partnerCode": partner_code,
        "requestId": request_id,
        "amount": amount,
        "orderId": order_id,
        "orderInfo": f"Thanh toán đơn {order_id}",
        "redirectUrl": redirect_url,
        "ipnUrl": ipn_url,
        "requestType": "captureWallet",
        "extraData": "",
        "lang": "vi",
    }

    # Giữ đúng thứ tự các trường theo mẫu chính thức của MoMo.
    fields = (
        "accessKey", "amount", "extraData", "ipnUrl", "orderId",
        "orderInfo", "partnerCode", "redirectUrl", "requestId", "requestType",
    )
    values = {"accessKey": access_key, **payload}
    raw_signature = "&".join(f"{field}={values[field]}" for field in fields)
    payload["signature"] = hmac.new(
        secret_key.encode("utf-8"),
        raw_signature.encode("utf-8"),
        hashlib.sha256,
    ).hexdigest()

    response = requests.post(settings.MOMO_CREATE_URL, json=payload, timeout=10)
    response.raise_for_status()
    result = response.json()

    pay_url = result.get("payUrl")
    if result.get("resultCode") != 0 or not pay_url:
        raise MoMoGatewayError(f"MoMo không trả link. resultCode={result.get('resultCode')}")

    return pay_url

def verify_ipn_signature(payload):
    access_key = settings.MOMO_ACCESS_KEY
    secret_key = settings.MOMO_SECRET_KEY
    if not access_key or not secret_key:
        raise RuntimeError("Thiếu cấu hình MoMo Sandbox.")

    signature = payload.get("signature")
    if not isinstance(signature, str):
        return False

    fields = (
        "amount", "extraData", "message", "orderId", "orderInfo",
        "orderType", "partnerCode", "payType", "requestId",
        "responseTime", "resultCode", "transId",
    )

    try:
        raw_signature = "&".join(
            [f"accessKey={access_key}"]
            + [f"{field}={payload[field]}" for field in fields]
        )
    except KeyError:
        return False

    expected = hmac.new(
        secret_key.encode("utf-8"),
        raw_signature.encode("utf-8"),
        hashlib.sha256,
    ).hexdigest()

    return hmac.compare_digest(expected.encode("ascii"), signature.encode("utf-8"))