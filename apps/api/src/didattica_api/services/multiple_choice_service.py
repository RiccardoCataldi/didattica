from datetime import datetime
import uuid
from typing import Optional
from fastapi import HTTPException, UploadFile
from pydantic import SecretStr

from didattica_api.models.multiple_choice import (
    MultipleChoiceQuestions, MultipleChoiceQuestionsWithId, RegenerateQuestionRequest, RegenerateQuestionResponse
)
from didattica_api.services.firebase import initialize_firebase
from didattica_api.templates.multiple_choice import (
    multiple_choice_format_instructions,
    multiple_choice_template,
    system_message_multiple_choice,
)
from didattica_api.conf import OPENAI_API_KEY
from didattica_api.utils.test import extract_text_from_pdf
from didattica_api.utils.title_generator import TitleGenerator
from didattica_api.auth.access import validate_user_access
from langchain_openai import ChatOpenAI


class MultipleChoiceService:
    def __init__(self):
        self.db = initialize_firebase()
        self.llm = ChatOpenAI(
            api_key=SecretStr(OPENAI_API_KEY), model="gpt-3.5-turbo-0125"
        )
        self.title_generator = TitleGenerator()

    def generate_multiple_choice_from_pdf(
        self,
        file: UploadFile,
        quiz_id: Optional[str],
        current_user: str
    ) -> MultipleChoiceQuestions:
        """Generate multiple choice questions from a PDF file"""
        try:
            # Create an instance of the LLM with structured output
            llm = self.llm.with_structured_output(MultipleChoiceQuestions)

            # Extract text from the PDF
            pdf_text = extract_text_from_pdf(file)

            # Generate title from content
            generated_title = self.title_generator.generate_title_from_content(
                pdf_text, "quiz"
            )

            # Format the prompt
            prompt = multiple_choice_template.format(
                system_message=system_message_multiple_choice,
                input_text=pdf_text,
                format_instructions=multiple_choice_format_instructions,
            )

            # Invoke the model with the formatted prompt
            response = llm.invoke(prompt)

            # Validate the response
            if not isinstance(response, MultipleChoiceQuestions):
                raise ValueError("Invalid response format from LLM")

            # Use the ID provided by the frontend or generate a new ID if not provided
            doc_id = quiz_id if quiz_id else str(uuid.uuid4())

            # Create timestamp for the document
            timestamp = datetime.now()

            # Save the result in Firestore
            doc_ref = self.db.collection("multiple_choice_sets").document(doc_id)
            doc_ref.set(
                {
                    "id": doc_id,
                    "userId": current_user,
                    "createdAt": timestamp,
                    "questions": [
                        {
                            "question": question.question,
                            "options": [
                                {"text": option.text, "is_correct": option.is_correct}
                                for option in question.options
                            ],
                        }
                        for question in response.questions
                    ],
                    "title": generated_title,
                }
            )

            # Add ID and timestamp to the response
            response_dict = response.dict()
            response_dict["id"] = doc_id
            response_dict["timestamp"] = timestamp.isoformat()

            return MultipleChoiceQuestions(**response_dict)
        except Exception as e:
            raise HTTPException(status_code=500, detail=str(e))

    def generate_multiple_choice_from_text(
        self,
        text: str,
        current_user: str
    ) -> MultipleChoiceQuestionsWithId:
        """Generate multiple choice questions from text input"""
        try:
            # Always generate title from content - ignore user-provided title
            generated_title = self.title_generator.generate_title_from_content(
                text, "quiz"
            )

            # Create an instance of the LLM with structured output
            llm = self.llm.with_structured_output(MultipleChoiceQuestions)

            # Format the prompt
            prompt = multiple_choice_template.format(
                system_message=system_message_multiple_choice,
                input_text=text,
                format_instructions=multiple_choice_format_instructions,
            )

            # Invoke the model with the formatted prompt
            response = llm.invoke(prompt)

            # Validate the response
            if not isinstance(response, MultipleChoiceQuestions):
                raise ValueError("Invalid response format from LLM")

            # Generate a new ID for the document
            doc_id = str(uuid.uuid4())

            # Create timestamp for the document
            timestamp = datetime.now()

            # Save the result in Firestore
            doc_ref = self.db.collection("multiple_choice_sets").document(doc_id)
            doc_ref.set(
                {
                    "id": doc_id,
                    "userId": current_user,
                    "createdAt": timestamp,
                    "questions": [
                        {
                            "question": question.question,
                            "options": [
                                {"text": option.text, "is_correct": option.is_correct}
                                for option in question.options
                            ],
                        }
                        for question in response.questions
                    ],
                    "title": generated_title,
                }
            )

            # Return response with ID
            return MultipleChoiceQuestionsWithId(
                questions=response.questions,
                id=doc_id
            )
        except Exception as e:
            raise HTTPException(status_code=500, detail=str(e))

    def edit_question(
        self,
        quiz_id: str,
        question_index: int,
        edit_request: str,
        current_user: str
    ) -> RegenerateQuestionResponse:
        """Edit a specific question using a simple string prompt"""
        try:
            # Get the quiz document
            doc_ref = self.db.collection("multiple_choice_sets").document(quiz_id)
            data = validate_user_access(doc_ref, current_user, resource_name="Quiz")

            questions = data["questions"]
            if question_index >= len(questions):
                raise HTTPException(status_code=400, detail="Invalid question index")

            current_question = questions[question_index]

            # Create a prompt for conversational editing
            prompt = f"""
            You are an expert in creating educational multiple-choice questions.

            Current question: {current_question['question']}
            Current options: {[opt['text'] for opt in current_question['options']]}

            User request: {edit_request}

            Based on the user's request, improve this multiple-choice question.
            The question should be in Italian and maintain educational value.
            Generate exactly 4 options, where only one is correct.

            Return the response as a JSON object with 'question' and 'options' fields.
            Each option should have 'text' and 'is_correct' fields.
            """

            # Use structured output
            response = self.llm.with_structured_output(RegenerateQuestionResponse).invoke(prompt)

            # Update the question in the database
            questions[question_index] = {
                "question": response.question,
                "options": [
                    {"text": option.text, "is_correct": option.is_correct}
                    for option in response.options
                ],
            }

            # Update the document
            doc_ref.update({"questions": questions})

            return response

        except Exception as e:
            raise HTTPException(status_code=500, detail=str(e))

    def regenerate_question(
        self,
        quiz_id: str,
        question_index: int,
        regenerate_request: RegenerateQuestionRequest,
        current_user: str
    ) -> RegenerateQuestionResponse:
        """Regenerate a specific question"""
        try:
            # Get the quiz document
            doc_ref = self.db.collection("multiple_choice_sets").document(quiz_id)
            data = validate_user_access(doc_ref, current_user, resource_name="Quiz")

            questions = data["questions"]
            if question_index >= len(questions):
                raise HTTPException(status_code=400, detail="Invalid question index")

            current_question = questions[question_index]

            # Create a prompt for regenerating the question
            difficulty_instruction = ""
            if regenerate_request.difficulty == "easier":
                difficulty_instruction = "Make this question easier to understand and answer. Use simpler language and more straightforward concepts."
            elif regenerate_request.difficulty == "harder":
                difficulty_instruction = "Make this question more challenging. Use more complex concepts and require deeper understanding."
            else:
                difficulty_instruction = "Keep the same difficulty level but improve the question quality and clarity."

            context_info = f"Context: {regenerate_request.context}" if regenerate_request.context else ""

            prompt = f"""
            You are an expert in creating educational multiple-choice questions.

            Current question: {current_question['question']}
            Current options: {[opt['text'] for opt in current_question['options']]}

            {difficulty_instruction}

            {context_info}

            Generate a new multiple-choice question with exactly 4 options, where only one is correct.
            The question should be in Italian and maintain the educational value.

            Return the response as a JSON object with 'question' and 'options' fields.
            Each option should have 'text' and 'is_correct' fields.
            """

            # Use structured output
            response = self.llm.with_structured_output(RegenerateQuestionResponse).invoke(prompt)

            return response

        except Exception as e:
            raise HTTPException(status_code=500, detail=str(e))

    def add_question(
        self,
        quiz_id: str,
        regenerate_request: str,
        current_user: str
    ) -> RegenerateQuestionResponse:
        """Add a new question to an existing quiz using a simple string prompt"""
        try:
            # Get the quiz document
            doc_ref = self.db.collection("multiple_choice_sets").document(quiz_id)
            data = validate_user_access(doc_ref, current_user, resource_name="Quiz")

            questions = data["questions"]

            # Use existing questions as context
            existing_context = ""
            if questions:
                sample_questions = questions[:3]  # Use first 3 questions as context
                existing_context = "Existing questions context:\n" + "\n".join([
                    f"Question: {q['question']}\nOptions: {[opt['text'] for opt in q['options']]}" for q in sample_questions
                ])

            prompt = f"""
            You are an expert in creating educational multiple-choice questions.

            {existing_context}

            User request: {regenerate_request}

            Generate a new multiple-choice question that fits well with the existing quiz.
            The question should be in Italian and maintain educational value.
            The question should cover a different aspect or concept than the existing ones.
            Include exactly 4 options, where only one is correct.

            Return the response as a JSON object with 'question' and 'options' fields.
            Each option should have 'text' and 'is_correct' fields.
            """

            # Use structured output
            response = self.llm.with_structured_output(RegenerateQuestionResponse).invoke(prompt)

            # Add the new question to the set
            questions.append({
                "question": response.question,
                "options": [
                    {"text": option.text, "is_correct": option.is_correct}
                    for option in response.options
                ],
            })

            # Update the document
            doc_ref.update({"questions": questions})

            return response

        except Exception as e:
            raise HTTPException(status_code=500, detail=str(e))

    def update_question(
        self,
        quiz_id: str,
        question_index: int,
        update_request: str,
        current_user: str
    ) -> RegenerateQuestionResponse:
        """Update a question with manual input - expects a JSON string with question and options fields"""
        try:
            # Get the quiz document
            doc_ref = self.db.collection("multiple_choice_sets").document(quiz_id)
            data = validate_user_access(doc_ref, current_user, resource_name="Quiz")

            questions = data["questions"]
            if question_index >= len(questions):
                raise HTTPException(status_code=400, detail="Invalid question index")

            # Parse the JSON string to get question and options
            import json
            try:
                update_data = json.loads(update_request)
                question_text = update_data.get('question', '').strip()
                options_data = update_data.get('options', [])
            except json.JSONDecodeError:
                raise HTTPException(status_code=400, detail="Invalid JSON format. Expected: {'question': '...', 'options': [{'text': '...', 'is_correct': true/false}, ...]}")

            # Validate input
            if not question_text:
                raise HTTPException(status_code=400, detail="Question cannot be empty")
            if not options_data or any(not opt.get('text', '').strip() for opt in options_data):
                raise HTTPException(status_code=400, detail="All options must have text")
            if not any(opt.get('is_correct', False) for opt in options_data):
                raise HTTPException(status_code=400, detail="At least one option must be correct")

            # Update the question in the array
            questions[question_index] = {
                "question": question_text,
                "options": [
                    {"text": opt.get('text', '').strip(), "is_correct": opt.get('is_correct', False)}
                    for opt in options_data
                ],
            }

            # Update the document
            doc_ref.update({"questions": questions})

            return RegenerateQuestionResponse(
                question=question_text,
                options=[
                    {"text": opt.get('text', '').strip(), "is_correct": opt.get('is_correct', False)}
                    for opt in options_data
                ]
            )

        except Exception as e:
            raise HTTPException(status_code=500, detail=str(e))

    def delete_quiz_set(
        self,
        quiz_id: str,
        current_user: str
    ) -> dict:
        """Delete an entire quiz set"""
        try:
            # Get the quiz document and validate access
            doc_ref = self.db.collection("multiple_choice_sets").document(quiz_id)
            data = validate_user_access(doc_ref, current_user, resource_name="Quiz")

            # Delete the document
            doc_ref.delete()

            return {"message": "Quiz set deleted successfully", "id": quiz_id}

        except Exception as e:
            raise HTTPException(status_code=500, detail=str(e))
