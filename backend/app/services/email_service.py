import logging
import resend
from app.config import settings

logger = logging.getLogger(__name__)


def send_verification_email(to_email: str, token: str) -> None:
    verify_url = f"{settings.frontend_url}/verify-email?token={token}"
    resend.api_key = settings.resend_api_key
    try:
        resend.Emails.send({
            "from": settings.email_from,
            "to": [to_email],
            "subject": "Verify your ghadiShop account",
            "html": f"""
            <div style="font-family:sans-serif;max-width:480px;margin:auto">
              <h2>Welcome to ghadiShop!</h2>
              <p>Click the button below to verify your email address. The link expires in 24 hours.</p>
              <a href="{verify_url}"
                 style="display:inline-block;padding:12px 24px;background:#111;color:#fff;
                        text-decoration:none;border-radius:6px;font-weight:bold">
                Verify my email
              </a>
              <p style="color:#666;font-size:12px;margin-top:24px">
                Or copy this link: {verify_url}
              </p>
            </div>
            """,
        })
    except Exception:
        logger.exception("Failed to send verification email to %s", to_email)
        # Don't re-raise — email failure must not block signup
