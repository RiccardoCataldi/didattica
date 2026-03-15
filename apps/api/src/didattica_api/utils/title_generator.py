from pydantic import BaseModel, SecretStr
from langchain_openai import ChatOpenAI
from didattica_api.conf import OPENAI_API_KEY


class TitleResponse(BaseModel):
    title: str


class TitleGenerator:
    def __init__(self):
        self.llm = ChatOpenAI(
            api_key=SecretStr(OPENAI_API_KEY),
            model="gpt-3.5-turbo-0125"
        )

    def generate_title_from_content(
        self,
        content: str,
        content_type: str = "flashcards"
    ) -> str:
        """
        Generate a title for flashcards or quiz based on content analysis

        Args:
            content: The text content to analyze
            content_type: Either "flashcards" or "quiz"

        Returns:
            A generated title
        """
        try:
            # Truncate content if too long to avoid token limits
            max_content_length = 2000
            if len(content) > max_content_length:
                content = content[:max_content_length] + "..."

            system_message = f"""
            You are an expert in creating educational content titles. Your task is to analyze the provided text content and generate an appropriate, engaging title for a {content_type} set.

            Guidelines for title generation:
            1. The title should be concise (3-8 words)
            2. It should accurately reflect the main topic or theme of the content
            3. It should be educational and professional
            4. Use clear, descriptive language
            5. Avoid generic terms like "General" or "Basic" unless appropriate
            6. The title should be in Italian
            7. Make it engaging and memorable for students

            Examples of good titles:
            - "Fondamenti di Chimica Organica"
            - "Storia della Rivoluzione Francese"
            - "Principi di Programmazione Python"
            - "Anatomia del Sistema Cardiovascolare"
            - "Filosofia Greca Antica"

            Return only the title as a JSON object with a 'title' field.
            """

            prompt = f"""
            {system_message}

            Content to analyze:
            {content}

            Generate an appropriate title for this {content_type} set.
            """

            # Use structured output
            response = self.llm.with_structured_output(TitleResponse).invoke(prompt)

            return response.title

        except Exception:
            # Fallback to a generic title if LLM generation fails
            fallback_titles = {
                "flashcards": "Flashcards Educative",
                "quiz": "Quiz di Valutazione"
            }
            return fallback_titles.get(content_type, "Contenuto Educativo")
