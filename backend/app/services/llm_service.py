"""Lightweight LLM chatbot service. Calls a locally-running Ollama instance
(e.g. phi3:mini or gemma2:2b) -- the point of using Ollama specifically is
that inference stays entirely on-device, which is what "real-time advisory
in data-scarce regions" actually requires: no dependency on a live internet
connection to a hosted LLM API.

Falls back to a small rule-based responder if Ollama isn't reachable (not
installed, model not pulled yet, etc.) so the chatbot endpoint still returns
something useful instead of a 502 during development/demoing before Ollama
is set up.
"""

import logging

import httpx

from app.config import settings

logger = logging.getLogger("cloud.llm")

SYSTEM_PROMPT = (
    "You are AgriTwin's farming assistant. You help smallholder farmers with practical, "
    "concise advice about crop diseases, fertilizers, pesticides, irrigation scheduling, and "
    "weather-driven farming decisions. Keep answers short (3-5 sentences), in simple language, "
    "and actionable. If the user asks in a specific language, reply in that same language."
)

_FALLBACK_KEYWORDS = {
    "irrigat": "Irrigation tip: water early morning or evening to reduce evaporation loss. As a rough guide, irrigate when soil moisture drops below ~25-30%, and check your farm's Digital Twin card for a live reading.",
    "disease": "For a specific diagnosis, upload a photo of the affected leaf under Disease Detection -- it'll name the disease, confidence, severity, and a treatment plan. In general: remove visibly infected leaves promptly and avoid overhead watering to slow spread.",
    "fertiliz": "Fertilizer tip: base application on your soil test (N-P-K) and crop growth stage -- nitrogen-heavy early/vegetative stage, more potassium/phosphorus during flowering/fruiting. Avoid over-application; it can hurt yield and soil health.",
    "pest": "Pest tip: inspect the undersides of leaves regularly, especially in warm/humid weather (check your farm's pest risk indicator). Targeted treatment beats routine blanket spraying -- identify the pest first where possible.",
    "weather": "Check the Weather card on your farm dashboard for the latest forecast. As a rule of thumb: delay fertilizer/pesticide application before heavy rain, and watch for frost risk alerts if temperatures are dropping sharply.",
    "yield": "Yield depends heavily on soil pH, rainfall adequacy, and fertilizer use for your specific crop -- try the Yield Prediction tool on your farm dashboard for a data-driven estimate.",
}
_FALLBACK_DEFAULT = (
    "I can help with crop diseases, fertilizers, pesticides, irrigation, weather, and yield questions. "
    "Could you rephrase your question with one of those topics? (Note: this is a canned fallback reply -- "
    "the full AI assistant needs Ollama running locally.)"
)


def _fallback_reply(message: str) -> str:
    lowered = message.lower()
    for keyword, reply in _FALLBACK_KEYWORDS.items():
        if keyword in lowered:
            return reply
    return _FALLBACK_DEFAULT


def get_chat_reply(message: str, language: str = "en", farm_context: str | None = None) -> tuple[str, str]:
    """Returns (reply, source) where source is 'ollama' or 'fallback'."""
    user_prompt = message
    if farm_context:
        user_prompt = f"Farm context: {farm_context}\n\nFarmer's question: {message}"
    if language != "en":
        user_prompt += f"\n\n(Please reply in language code: {language})"

    try:
        response = httpx.post(
            f"{settings.ollama_base_url}/api/chat",
            json={
                "model": settings.ollama_model,
                "messages": [
                    {"role": "system", "content": SYSTEM_PROMPT},
                    {"role": "user", "content": user_prompt},
                ],
                "stream": False,
            },
            timeout=30,
        )
        response.raise_for_status()
        reply = response.json()["message"]["content"].strip()
        return reply, "ollama"
    except (httpx.HTTPError, KeyError) as exc:
        logger.warning("Ollama unavailable (%s) -- using fallback responder", exc)
        return _fallback_reply(message), "fallback"
