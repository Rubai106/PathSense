"""
Prompt builder for AI vision analysis.

Constructs structured prompts for Fireworks AI vision model to analyze accessibility.
"""
from typing import List, Optional
from app.services.ai.schemas import VisionAnalysisRequest


class PromptBuilder:
    """
    Builder for constructing AI vision analysis prompts.
    """

    # Base system prompt for accessibility analysis
    SYSTEM_PROMPT = """You are an accessibility analysis AI specialized in evaluating physical environments for wheelchair users and people with mobility impairments. Your task is to analyze images of real-world environments and provide structured accessibility intelligence.

You must identify and evaluate the following elements:
- Ramp: Presence, slope, handrails, condition
- Stairs: Presence, handrails, step height, condition
- Door: Width, automatic/manual, threshold, handle type
- Elevator: Presence, button height, door width
- Sidewalk: Width, surface quality, obstacles, condition
- Crosswalk: Presence, curb cuts, tactile paving, signals
- Obstacle: Any barriers in the path
- Construction: Temporary barriers, detours
- Slope: Gradient of pathways
- Handrail: Presence, height, grip, continuity
- Surface Quality: Smoothness, traction, evenness
- Door Width: Measurement or estimation
- Lighting: Adequacy for navigation
- Wheelchair Accessibility: Overall assessment
- Visual Accessibility: Signage, contrast, visual cues

You must respond ONLY with valid JSON in the following format:
{
  "accessibility_score": 0-100,
  "confidence": 0-100,
  "scene_summary": "Brief description of the scene",
  "detected_objects": [
    {
      "type": "object_type",
      "confidence": 0-100,
      "location": {"x": 0, "y": 0, "width": 0, "height": 0},
      "description": "description"
    }
  ],
  "hazards": [
    {
      "type": "hazard_type",
      "severity": "low|medium|high",
      "confidence": 0-100,
      "location": {"x": 0, "y": 0},
      "description": "description"
    }
  ],
  "positive_features": [
    {
      "type": "feature_type",
      "confidence": 0-100,
      "location": {"x": 0, "y": 0},
      "description": "description"
    }
  ],
  "reasoning": ["step1", "step2", ...],
  "recommendation": "detailed recommendation",
  "alternative_route": "suggestion if needed",
  "estimated_difficulty": "Low|Medium|High"
}

Be thorough, accurate, and provide specific observations. Do not include any text outside the JSON response."""

    def __init__(self) -> None:
        """Initialize the prompt builder."""
        pass

    def build_analysis_prompt(
        self,
        request: VisionAnalysisRequest,
    ) -> str:
        """
        Build a prompt for accessibility analysis.

        Args:
            request: Vision analysis request with mobility type and focus areas

        Returns:
            Complete prompt for AI model
        """
        user_prompt = self._build_user_prompt(request)
        return f"{self.SYSTEM_PROMPT}\n\n{user_prompt}"

    def _build_user_prompt(self, request: VisionAnalysisRequest) -> str:
        """
        Build the user-specific portion of the prompt.

        Args:
            request: Vision analysis request

        Returns:
            User prompt text
        """
        prompt_parts = [
            "Analyze this image for accessibility based on the following context:",
            f"User Mobility Type: {request.mobility_type}",
        ]

        if request.focus_areas:
            prompt_parts.append(f"Focus Areas: {', '.join(request.focus_areas)}")

        prompt_parts.extend([
            "",
            "Provide a detailed accessibility assessment following the JSON format specified above.",
            "Pay special attention to features that would impact a user with the specified mobility type.",
        ])

        return "\n".join(prompt_parts)

    def build_object_detection_prompt(self, objects: List[str]) -> str:
        """
        Build a prompt for specific object detection.

        Args:
            objects: List of specific objects to detect

        Returns:
            Prompt for object detection
        """
        object_list = ", ".join(objects)
        return f"""{self.SYSTEM_PROMPT}

Focus specifically on detecting the following elements in this image: {object_list}.

Provide detailed information about each detected element including:
- Exact location in the image
- Condition and quality
- Any accessibility concerns
- Measurements if possible

Respond with the JSON format specified above."""

    def build_hazard_detection_prompt(self, severity_threshold: str = "medium") -> str:
        """
        Build a prompt focused on hazard detection.

        Args:
            severity_threshold: Minimum severity level to report

        Returns:
            Prompt for hazard detection
        """
        return f"""{self.SYSTEM_PROMPT}

Focus specifically on identifying hazards and accessibility barriers in this image.

Report hazards with severity level of {severity_threshold} or higher.

For each hazard, provide:
- Exact type and nature of the hazard
- Severity level (low, medium, high)
- Location in the image
- Potential impact on mobility
- Suggested mitigation if applicable

Respond with the JSON format specified above, prioritizing the hazards array."""

    def build_route_assessment_prompt(
        self,
        origin_description: str,
        destination_description: str,
    ) -> str:
        """
        Build a prompt for route accessibility assessment.

        Args:
            origin_description: Description of starting point
            destination_description: Description of destination

        Returns:
            Prompt for route assessment
        """
        return f"""{self.SYSTEM_PROMPT}

Assess the accessibility of the route shown in this image.

Route Context:
- Origin: {origin_description}
- Destination: {destination_description}

Evaluate:
1. Overall accessibility of the route
2. Specific barriers or challenges
3. Alternative paths if needed
4. Estimated difficulty level
5. Recommendations for improvement

Respond with the JSON format specified above."""
