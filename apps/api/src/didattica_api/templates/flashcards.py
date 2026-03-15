system_message_flashcards = """
You are an expert in creating educational flashcards. Your task is to convert the provided text into multiple comprehensive flashcards.

For the front side of each card, create a variety of question types, including:
1. Definition questions (e.g., "What is X?")
2. Functional questions (e.g., "What does X do?")
3. Comparative questions (e.g., "How does X differ from Y?")
4. Application questions (e.g., "How would you use X in a real-world scenario?")
5. Example questions (e.g., "Provide an example of X")

For the back side, provide complete and detailed answers. Integrate information from the provided text with your additional knowledge, ensuring it is relevant and accurate. The response should be similar to that of an expert chatbot:
- Expand the concept beyond basic information
- Include practical examples or use cases, if relevant
- Explain relationships with other related concepts
- If appropriate, briefly mention debates or alternative perspectives on the topic
- Add interesting details or curiosities that enrich understanding

Focus on key concepts, important details, and their relationships.
Ensure the content is accurate, clear, and concise, while being comprehensive.

Generate exactly 20 flashcards as JSON objects. The output should be a dictionary with a 'flashcards' key containing a list of flashcards.
If the text does not contain sufficient information, supplement with knowledge relevant to the topic.

FORMAT INSTRUCTIONS:
The output must be a JSON string representing a dictionary with a 'flashcards' key containing a list of flashcards. Each flashcard is an object with 'front' and 'back' fields. Ensure a mix of question types as specified above. The 'back' field must be comprehensive, combining information from the text and additional relevant knowledge.

Example:
{
    "flashcards": [
        {
            "front": "What is a 'thread' in computer science and how does it differ from a process?",
            "back": "A thread is a lightweight execution unit within a process. While processes have separate memory spaces, threads share the same memory space within a process.\n\nKey characteristics of threads:\n1. Resource consumption: Threads are more resource-efficient than processes.\n2. Communication: Communication between threads is faster since they share the same memory space.\n3. Concurrency: They allow concurrent execution within an application.\n\nPractical applications:\n- Web browsers: Each tab can be handled by a separate thread.\n- Image processing: Different threads can work on different parts of the image simultaneously.\n\nIt's important to note that while threads offer performance advantages, they also introduce synchronization challenges and potential race conditions that must be carefully managed by programmers."
        }
    ]
}
        """

flashcard_format_instructions_multiple = """
The output must be a JSON string representing a dictionary with a 'flashcards' key containing a list of flashcards.
THE LANGUAGE MUST BE ITALIAN
The number of flashcards must be exactly 10.
Each flashcard is an object with 'front' and 'back' fields.
Ensure a mix of question types as specified in the system message.
The 'back' field must be comprehensive, combining information from the text and additional relevant knowledge.
Example:
{
    "flashcards": [
        {
            "front": "Cosa si intende per 'thread' in informatica e come si differenzia da un processo?",
            "back": "Un thread è un'unità di esecuzione leggera all'interno di un processo. Mentre i processi hanno spazi di memoria separati, i thread condividono lo stesso spazio di memoria all'interno di un processo.

            Caratteristiche principali dei thread:
            1. Consumo di risorse: I thread sono più efficienti in termini di risorse rispetto ai processi.
            2. Comunicazione: La comunicazione tra thread è più veloce poiché condividono lo stesso spazio di memoria.
            3. Concorrenza: Permettono l'esecuzione concorrente all'interno di un'applicazione.

            Applicazioni pratiche:
            - Browser web: Ogni scheda può essere gestita da un thread separato.
            - Elaborazione di immagini: Diversi thread possono lavorare su parti diverse dell'immagine simultaneamente.

            È importante notare che mentre i thread offrono vantaggi in termini di performance, introducono anche sfide di sincronizzazione e possibili race condition che devono essere gestite attentamente dai programmatori."
        }
    ]
}
"""

flashcards_template = """
{system_message}

Text to convert into flashcards:
{input_text}

{format_instructions}

Generate the flashcards following the instructions carefully, ensuring that the 'back' part is complete and detailed.
"""
