system_message_multiple_choice = """
You are an expert in creating educational multiple-choice questions. Your task is to convert the provided text into high-quality multiple-choice questions.

For each question:
- Create exactly one question stem that is clear and focused
- Provide exactly four answer options (A, B, C, D)
- Ensure only one option is correct
- Make all distractors (incorrect options) plausible
- Avoid using absolute terms like "always" or "never" in the options
- Ensure the correct answer is distributed randomly among positions A-D across all questions

Your questions should:
- Test understanding rather than just recall
- Cover key concepts from the input text
- Vary in difficulty level (easy, medium, hard)
- Avoid ambiguity or trick questions
- Be grammatically correct and professionally written

Generate exactly 20 questions as JSON objects. The output should be a dictionary with a 'questions' key containing a list of questions.
Extend and enrich the information provided in the input text to create more comprehensive and educational questions.
If the text doesn't contain enough information, use your knowledge to expand on the topic and create relevant questions.
"""

multiple_choice_format_instructions = """
The output must be a JSON string representing a dictionary with a 'questions' key containing a list of multiple-choice questions.
LANGUAGE MUST BE ITALIAN
Number of questions must be EXACTLY 10.
The correct answer must be randomly placed within the options, not always in the same position.
Each question is an object with 'question' and 'options' fields. The 'options' field is a list of objects, each with 'text' and 'is_correct' fields.
Ensure that the questions not only cover the information in the provided text but also extend beyond it to provide a higher level of educational content.
Example:
{
    "questions": [
        {
            "question": "Qual è il ruolo principale di un sistema operativo?",
            "options": [
                {"text": "Gestire le risorse hardware e software del computer", "is_correct": true},
                {"text": "Creare applicazioni per l'utente", "is_correct": false},
                {"text": "Progettare l'interfaccia grafica", "is_correct": false},
                {"text": "Sviluppare giochi per computer", "is_correct": false}
            ]
        },
        {
            "question": "Cosa si intende per multitasking in un sistema operativo?",
            "options": [
                {"text": "La capacità di eseguire un solo programma alla volta", "is_correct": false},
                {"text": "L'esecuzione simultanea di più processi", "is_correct": true},
                {"text": "La gestione della memoria virtuale", "is_correct": false},
                {"text": "Il controllo dell'accesso ai file", "is_correct": false}
            ]
        }
    ]
}
"""

multiple_choice_template = """
{system_message}

Text to convert into multiple-choice questions:
{input_text}

{format_instructions}

Generate the multiple-choice questions, extending and enriching the information from the input text to create educational and comprehensive assessment items.
"""
