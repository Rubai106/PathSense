"""
Response parser for AI vision analysis.

Parses and validates structured JSON responses from Fireworks AI vision model.
"""
import json
import re
from typing import Optional, Dict, Any
from pydantic import ValidationError
from app.services.ai.schemas import AccessibilityAnalysisResult
from app.core.logging import get_logger

logger = get_logger(__name__)


class ResponseParser:
    """
    Parser for AI vision model responses.
    """

    def __init__(self) -> None:
        """Initialize the response parser."""
        pass

    def parse_response(self, raw_response: str) -> AccessibilityAnalysisResult:
        """
        Parse raw AI response into structured accessibility analysis result.

        Args:
            raw_response: Raw text response from AI model

        Returns:
            Parsed AccessibilityAnalysisResult

        Raises:
            ValueError: If response cannot be parsed or validated
        """
        # Extract JSON from response
        json_str = self._extract_json(raw_response)

        if not json_str:
            raise ValueError("No valid JSON found in AI response")

        # Parse JSON
        try:
            response_dict = json.loads(json_str)
        except json.JSONDecodeError as e:
            logger.error(f"Failed to parse JSON: {e}")
            raise ValueError(f"Invalid JSON in AI response: {e}")

        # Validate and parse into schema
        try:
            result = AccessibilityAnalysisResult(**response_dict)
            logger.info(f"Successfully parsed accessibility analysis with score: {result.accessibility_score}")
            return result
        except ValidationError as e:
            logger.error(f"Validation error: {e}")
            raise ValueError(f"AI response does not match expected schema: {e}")

    def _extract_json(self, response: str) -> Optional[str]:
        """
        Extract JSON string from AI response.

        Handles cases where AI might include additional text around the JSON.

        Args:
            response: Raw AI response text

        Returns:
            Extracted JSON string or None if not found
        """
        # Try to find JSON object in the response
        json_pattern = r'\{[^{}]*(?:\{[^{}]*\}[^{}]*)*\}'
        matches = re.findall(json_pattern, response, re.DOTALL)

        # Return the largest match (most likely to be the complete JSON)
        if matches:
            return max(matches, key=len)

        # If no JSON object found, try array pattern
        array_pattern = r'\[[^\[\]]*(?:\[[^\[\]]*\][^\[\]]*)*\]'
        array_matches = re.findall(array_pattern, response, re.DOTALL)
        if array_matches:
            return max(array_matches, key=len)

        return None

    def sanitize_response(self, response: str) -> str:
        """
        Sanitize AI response by removing common issues.

        Args:
            response: Raw AI response

        Returns:
            Sanitized response
        """
        # Remove markdown code blocks if present
        response = re.sub(r'```json\s*', '', response)
        response = re.sub(r'```\s*', '', response)

        # Remove common AI prefixes/suffixes
        response = re.sub(r'^(Here is|The|This is).*?:\s*', '', response, flags=re.IGNORECASE)
        response = re.sub(r'\s*(I hope|Hope this|Let me know).*$', '', response, flags=re.IGNORECASE)

        return response.strip()

    def validate_response_structure(self, response_dict: Dict[str, Any]) -> bool:
        """
        Validate that response has required fields.

        Args:
            response_dict: Parsed response dictionary

        Returns:
            True if valid, False otherwise
        """
        required_fields = [
            "accessibility_score",
            "confidence",
            "scene_summary",
            "detected_objects",
            "hazards",
            "positive_features",
            "reasoning",
            "recommendation",
            "estimated_difficulty",
        ]

        for field in required_fields:
            if field not in response_dict:
                logger.warning(f"Missing required field in response: {field}")
                return False

        # Validate types
        if not isinstance(response_dict["accessibility_score"], (int, float)):
            logger.warning("accessibility_score must be numeric")
            return False

        if not isinstance(response_dict["confidence"], (int, float)):
            logger.warning("confidence must be numeric")
            return False

        if not isinstance(response_dict["scene_summary"], str):
            logger.warning("scene_summary must be string")
            return False

        if not isinstance(response_dict["detected_objects"], list):
            logger.warning("detected_objects must be list")
            return False

        if not isinstance(response_dict["hazards"], list):
            logger.warning("hazards must be list")
            return False

        if not isinstance(response_dict["positive_features"], list):
            logger.warning("positive_features must be list")
            return False

        if not isinstance(response_dict["reasoning"], list):
            logger.warning("reasoning must be list")
            return False

        if not isinstance(response_dict["recommendation"], str):
            logger.warning("recommendation must be string")
            return False

        if not isinstance(response_dict["estimated_difficulty"], str):
            logger.warning("estimated_difficulty must be string")
            return False

        return True

    def parse_with_fallback(self, raw_response: str) -> AccessibilityAnalysisResult:
        """
        Parse response with fallback handling for common issues.

        Args:
            raw_response: Raw AI response

        Returns:
            Parsed AccessibilityAnalysisResult

        Raises:
            ValueError: If response cannot be parsed even with fallbacks
        """
        # Try direct parsing first
        try:
            return self.parse_response(raw_response)
        except ValueError:
            pass

        # Try with sanitization
        try:
            sanitized = self.sanitize_response(raw_response)
            return self.parse_response(sanitized)
        except ValueError:
            pass

        # Try extracting JSON manually
        try:
            json_str = self._extract_json(raw_response)
            if json_str:
                return self.parse_response(json_str)
        except ValueError:
            pass

        # All attempts failed
        raise ValueError("Could not parse AI response with any fallback method")
