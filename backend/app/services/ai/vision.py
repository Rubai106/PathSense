"""
Vision service for AI-powered accessibility analysis.

Integrates with Fireworks AI vision model to analyze images for accessibility features.
"""
import asyncio
import base64
import time
from typing import Optional
import httpx
from app.config.settings import settings
from app.services.ai.prompt_builder import PromptBuilder
from app.services.ai.response_parser import ResponseParser
from app.services.ai.schemas import (
    VisionAnalysisRequest,
    VisionAnalysisResponse,
    AccessibilityAnalysisResult,
)
from app.core.logging import get_logger
from app.core.exceptions import InternalServerException, ServiceUnavailableException

logger = get_logger(__name__)


def vision_configured() -> bool:
    """True only when a real Fireworks API key is configured."""
    key = (settings.fireworks_api_key or "").strip()
    return bool(key) and not key.lower().startswith(("your-", "your_", "placeholder", "changeme"))


class VisionService:
    """
    Service for AI vision analysis using Fireworks AI.
    """

    FIREWORKS_API_URL = "https://api.fireworks.ai/inference/v1/chat/completions"

    def __init__(self) -> None:
        """Initialize the vision service."""
        self.prompt_builder = PromptBuilder()
        self.response_parser = ResponseParser()
        self.client = httpx.AsyncClient(timeout=settings.fireworks_timeout)

    async def analyze_image(
        self,
        image_data: bytes,
        request: VisionAnalysisRequest,
        mime_type: str = "image/jpeg",
    ) -> VisionAnalysisResponse:
        """
        Analyze an image for accessibility features.

        Args:
            image_data: Raw image bytes
            request: Vision analysis request parameters

        Returns:
            Vision analysis response with structured results

        Raises:
            InternalServerException: If analysis fails
            ServiceUnavailableException: If Fireworks AI is unavailable
        """
        start_time = time.time()

        try:
            # Build prompt
            prompt = self.prompt_builder.build_analysis_prompt(request)

            # Encode image to base64
            base64_image = self._encode_image(image_data)

            # Call Fireworks AI with retry logic
            raw_response = await self._call_fireworks_with_retry(prompt, base64_image, mime_type)

            # Parse response
            result = self.response_parser.parse_with_fallback(raw_response)

            processing_time = int((time.time() - start_time) * 1000)

            logger.info(f"Image analysis completed in {processing_time}ms with score: {result.accessibility_score}")

            return VisionAnalysisResponse(
                success=True,
                result=result,
                processing_time_ms=processing_time,
            )

        except Exception as e:
            processing_time = int((time.time() - start_time) * 1000)
            logger.error(f"Image analysis failed after {processing_time}ms: {e}")

            return VisionAnalysisResponse(
                success=False,
                result=None,
                error=str(e),
                processing_time_ms=processing_time,
            )

    def _encode_image(self, image_data: bytes) -> str:
        """
        Encode image data to base64 string.

        Args:
            image_data: Raw image bytes

        Returns:
            Base64 encoded string
        """
        return base64.b64encode(image_data).decode("utf-8")

    async def _call_fireworks_with_retry(
        self,
        prompt: str,
        base64_image: str,
        mime_type: str = "image/jpeg",
    ) -> str:
        """
        Call Fireworks AI API with retry logic.

        Args:
            prompt: Analysis prompt
            base64_image: Base64 encoded image

        Returns:
            Raw AI response text

        Raises:
            ServiceUnavailableException: If all retry attempts fail
            InternalServerException: If API call fails for other reasons
        """
        last_error = None

        for attempt in range(settings.fireworks_max_retries):
            try:
                return await self._call_fireworks(prompt, base64_image, mime_type)
            except httpx.TimeoutException as e:
                last_error = e
                logger.warning(f"Fireworks AI timeout on attempt {attempt + 1}/{settings.fireworks_max_retries}")
                if attempt < settings.fireworks_max_retries - 1:
                    await self._exponential_backoff(attempt)
            except httpx.HTTPStatusError as e:
                last_error = e
                if e.response.status_code >= 500:
                    logger.warning(f"Fireworks AI server error on attempt {attempt + 1}: {e.response.status_code}")
                    if attempt < settings.fireworks_max_retries - 1:
                        await self._exponential_backoff(attempt)
                else:
                    # Client errors (4xx) should not be retried
                    raise InternalServerException(f"Fireworks AI client error: {e.response.status_code}")
            except httpx.RequestError as e:
                last_error = e
                logger.warning(f"Fireworks AI request error on attempt {attempt + 1}: {e}")
                if attempt < settings.fireworks_max_retries - 1:
                    await self._exponential_backoff(attempt)
            except Exception as e:
                last_error = e
                logger.error(f"Unexpected error calling Fireworks AI: {e}")
                raise InternalServerException(f"Unexpected error during AI analysis: {e}")

        # All retries exhausted
        raise ServiceUnavailableException(f"Fireworks AI unavailable after {settings.fireworks_max_retries} attempts: {last_error}")

    async def _call_fireworks(
        self,
        prompt: str,
        base64_image: str,
        mime_type: str = "image/jpeg",
    ) -> str:
        """
        Make a single call to Fireworks AI API.

        Args:
            prompt: Analysis prompt
            base64_image: Base64 encoded image

        Returns:
            Raw AI response text

        Raises:
            httpx.TimeoutException: If request times out
            httpx.HTTPStatusError: If HTTP error occurs
            httpx.RequestError: If request fails
        """
        if not settings.fireworks_api_key:
            raise InternalServerException("Fireworks AI API key not configured")

        payload = {
            "model": settings.fireworks_model,
            "messages": [
                {
                    "role": "user",
                    "content": [
                        {
                            "type": "text",
                            "text": prompt,
                        },
                        {
                            "type": "image_url",
                            "image_url": {
                                "url": f"data:{mime_type};base64,{base64_image}",
                            },
                        },
                    ],
                }
            ],
            "max_tokens": 2048,
            "temperature": 0.3,
        }

        headers = {
            "Authorization": f"Bearer {settings.fireworks_api_key}",
            "Content-Type": "application/json",
        }

        logger.debug(f"Calling Fireworks AI with model: {settings.fireworks_model}")

        response = await self.client.post(
            self.FIREWORKS_API_URL,
            json=payload,
            headers=headers,
        )

        response.raise_for_status()

        response_data = response.json()

        # Extract the AI response
        if "choices" not in response_data or not response_data["choices"]:
            raise InternalServerException("Invalid response from Fireworks AI: no choices")

        ai_response = response_data["choices"][0].get("message", {}).get("content", "")

        if not ai_response:
            raise InternalServerException("Invalid response from Fireworks AI: empty content")

        logger.debug(f"Fireworks AI response received: {len(ai_response)} characters")

        return ai_response

    async def _exponential_backoff(self, attempt: int) -> None:
        """
        Wait with exponential backoff.

        Args:
            attempt: Current attempt number (0-indexed)
        """
        wait_time = min(2 ** attempt, 10)  # Cap at 10 seconds
        logger.debug(f"Waiting {wait_time}s before retry...")
        await asyncio.sleep(wait_time)

    async def close(self) -> None:
        """Close the HTTP client."""
        await self.client.aclose()

