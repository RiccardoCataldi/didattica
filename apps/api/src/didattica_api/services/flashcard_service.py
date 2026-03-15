from datetime import datetime
import uuid
from typing import Optional
from fastapi import HTTPException, UploadFile
from pydantic import SecretStr
import json

from didattica_api.models.flashcards import (
    FlashCards, FlashCardsWithId, FlashCard
)
from didattica_api.services.firebase import initialize_firebase
from didattica_api.templates.flashcards import (
    flashcards_template,
    flashcard_format_instructions_multiple,
)
from didattica_api.templates.flashcards import system_message_flashcards
from didattica_api.conf import OPENAI_API_KEY
from didattica_api.utils.test import extract_text_from_pdf
from didattica_api.utils.title_generator import TitleGenerator
from didattica_api.auth.access import validate_user_access
from langchain_openai import ChatOpenAI


class FlashcardService:
    def __init__(self):
        self.db = initialize_firebase()
        self.llm = ChatOpenAI(
            api_key=SecretStr(OPENAI_API_KEY), model="gpt-3.5-turbo-0125"
        )
        self.title_generator = TitleGenerator()

    def generate_flashcards_from_pdf(
        self,
        file: UploadFile,
        flashcard_id: Optional[str],
        current_user: str
    ) -> FlashCards:
        """Generate flashcards from a PDF file"""
        try:
            # Extract text from the PDF
            pdf_text = extract_text_from_pdf(file)

            # Generate title from content
            generated_title = self.title_generator.generate_title_from_content(
                pdf_text, "flashcards"
            )

            # Format the prompt
            prompt = flashcards_template.format(
                system_message=system_message_flashcards,
                input_text=pdf_text,
                format_instructions=flashcard_format_instructions_multiple,
            )

            # Use structured output
            response = self.llm.with_structured_output(FlashCards).invoke(prompt)

            # Validate the response
            if not isinstance(response, FlashCards):
                raise ValueError("Formato di risposta non valido dal LLM")

            # Use the ID provided by the frontend or generate a new ID if not provided
            doc_id = flashcard_id if flashcard_id else str(uuid.uuid4())

            # Create timestamp for the document
            timestamp = datetime.now()

            # Save the result in Firestore
            doc_ref = self.db.collection("flashcard_sets").document(doc_id)
            doc_ref.set(
                {
                    "id": doc_id,
                    "userId": current_user,
                    "createdAt": timestamp,
                    "flashcards": [
                        {"front": card.front, "back": card.back}
                        for card in response.flashcards
                    ],
                    "title": generated_title,
                }
            )

            return response
        except Exception as e:
            raise HTTPException(status_code=500, detail=str(e))

    def generate_flashcards_from_text(
        self,
        text: str,
        current_user: str
    ) -> FlashCardsWithId:
        """Generate flashcards from text input"""
        try:
            # Always generate title from content - ignore user-provided title
            generated_title = self.title_generator.generate_title_from_content(
                text, "flashcards"
            )

            # Format the prompt
            prompt = flashcards_template.format(
                system_message=system_message_flashcards,
                input_text=text,
                format_instructions=flashcard_format_instructions_multiple,
            )

            # Use structured output
            response = self.llm.with_structured_output(FlashCards).invoke(prompt)

            # Validate the response
            if not isinstance(response, FlashCards):
                raise ValueError("Formato di risposta non valido dal LLM")

            # Generate a new ID for the document
            doc_id = str(uuid.uuid4())

            # Create timestamp for the document
            timestamp = datetime.now()

            # Save the result in Firestore
            doc_ref = self.db.collection("flashcard_sets").document(doc_id)
            doc_ref.set(
                {
                    "id": doc_id,
                    "userId": current_user,
                    "createdAt": timestamp,
                    "flashcards": [
                        {"front": card.front, "back": card.back}
                        for card in response.flashcards
                    ],
                    "title": generated_title,
                }
            )

            # Return response with ID
            return FlashCardsWithId(
                flashcards=response.flashcards,
                id=doc_id
            )
        except Exception as e:
            raise HTTPException(status_code=500, detail=str(e))

    def edit_flashcard(
        self,
        flashcard_id: str,
        card_index: int,
        edit_request: str,
        current_user: str
    ) -> FlashCard:
        """Edit a specific flashcard using a simple string prompt"""
        try:
            # Get the flashcard document
            doc_ref = self.db.collection("flashcard_sets").document(flashcard_id)
            data = validate_user_access(doc_ref, current_user)

            flashcards = data["flashcards"]
            if card_index >= len(flashcards):
                raise HTTPException(status_code=400, detail="Invalid card index")

            current_card = flashcards[card_index]

            # Create a prompt for conversational editing
            prompt = f"""
            You are an expert in creating educational flashcards.

            Current front: {current_card['front']}
            Current back: {current_card['back']}

            User request: {edit_request}

            Based on the user's request, improve this flashcard.
            The content should be in Italian and maintain educational value.
            Generate a new flashcard with a question on the front and a comprehensive answer on the back.

            Return the response as a JSON object with 'front' and 'back' fields.
            """

            # Use structured output
            response = self.llm.with_structured_output(FlashCard).invoke(prompt)

            # Update the flashcard in the database
            flashcards[card_index] = {
                "front": response.front,
                "back": response.back,
            }

            # Update the document
            doc_ref.update({"flashcards": flashcards})

            return response

        except Exception as e:
            raise HTTPException(status_code=500, detail=str(e))

    def add_flashcard(
        self,
        flashcard_id: str,
        regenerate_request: str,
        current_user: str
    ) -> FlashCard:
        """Add a new flashcard to an existing set using a simple string prompt"""
        try:
            # Get the flashcard document
            doc_ref = self.db.collection("flashcard_sets").document(flashcard_id)
            data = validate_user_access(doc_ref, current_user)

            flashcards = data["flashcards"]

            # Use existing flashcards as context
            existing_context = ""
            if flashcards:
                sample_cards = flashcards[:3]  # Use first 3 cards as context
                existing_context = "Existing flashcards context:\n" + "\n".join([
                    f"Front: {card['front']}\nBack: {card['back']}" for card in sample_cards
                ])

            prompt = f"""
            You are an expert in creating educational flashcards.

            {existing_context}

            User request: {regenerate_request}

            Generate a new flashcard that fits well with the existing set.
            The content should be in Italian and maintain educational value.
            The flashcard should cover a different aspect or concept than the existing ones.

            Return the response as a JSON object with 'front' and 'back' fields.
            """

            # Use structured output
            response = self.llm.with_structured_output(FlashCard).invoke(prompt)

            # Add the new flashcard to the set
            flashcards.append({
                "front": response.front,
                "back": response.back,
            })

            # Update the document
            doc_ref.update({"flashcards": flashcards})

            return response

        except Exception as e:
            raise HTTPException(status_code=500, detail=str(e))

    def update_flashcard(
        self,
        flashcard_id: str,
        card_index: int,
        update_request: str,
        current_user: str
    ) -> FlashCard:
        """Update a flashcard with manual input - expects a JSON string with front and back fields"""
        try:
            # Get the flashcard document
            doc_ref = self.db.collection("flashcard_sets").document(flashcard_id)
            data = validate_user_access(doc_ref, current_user)

            flashcards = data["flashcards"]
            if card_index >= len(flashcards):
                raise HTTPException(status_code=400, detail="Invalid card index")
            #TODO this is awful, fix it
            # Parse the JSON string to get front and back
            try:
                update_data = json.loads(update_request)
                front = update_data.get('front', '').strip()
                back = update_data.get('back', '').strip()
            except json.JSONDecodeError:
                raise HTTPException(status_code=400, detail="Invalid JSON format. Expected: {'front': '...', 'back': '...'}")

            # Validate input
            if not front or not back:
                raise HTTPException(status_code=400, detail="Front and back cannot be empty")

            # Update the flashcard in the array
            flashcards[card_index] = {
                "front": front,
                "back": back,
            }

            # Update the document
            doc_ref.update({"flashcards": flashcards})

            return FlashCard(
                front=front,
                back=back
            )

        except Exception as e:
            raise HTTPException(status_code=500, detail=str(e))

    def delete_flashcard_set(
        self,
        flashcard_id: str,
        current_user: str
    ) -> dict:
        """Delete an entire flashcard set"""
        try:
            # Get the flashcard document and validate access
            doc_ref = self.db.collection("flashcard_sets").document(flashcard_id)
            data = validate_user_access(doc_ref, current_user, resource_name="Flashcard Set")

            # Delete the document
            doc_ref.delete()

            return {"message": "Flashcard set deleted successfully", "id": flashcard_id}

        except Exception as e:
            raise HTTPException(status_code=500, detail=str(e))
