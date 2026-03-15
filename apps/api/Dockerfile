# Stage 1: Builder - per installare dipendenze e preparare l'applicazione
FROM python:3.12-slim AS builder
WORKDIR /app
# Installa Poetry e configura in un unico layer
RUN pip install poetry==1.8.2 && \
    poetry config virtualenvs.create false
# Copia solo i file di configurazione per sfruttare la cache
COPY pyproject.toml poetry.lock* ./
# Installazione delle dipendenze (senza il codice sorgente)
RUN poetry install --no-interaction --no-ansi --no-dev
# Copia il codice sorgente dopo l'installazione delle dipendenze
COPY src/ ./src/
COPY README.md ./

# Stage 2: Finale - immagine più leggera per l'esecuzione
FROM python:3.12-slim AS final
WORKDIR /app
# Crea un utente non-root e la struttura delle directory in un unico passaggio
RUN groupadd -r apiuser && \
    useradd -r -g apiuser apiuser && \
    mkdir -p /app && \
    chown -R apiuser:apiuser /app

# Copia i pacchetti necessari dal builder
COPY --from=builder /usr/local/lib/python3.12/site-packages /usr/local/lib/python3.12/site-packages
# Copia anche i binari (incluso uvicorn) dal builder
COPY --from=builder /usr/local/bin /usr/local/bin
COPY --from=builder /app/src /app/src

# Imposta PYTHONPATH e altre variabili d'ambiente
ENV PYTHONPATH=/app/src:$PYTHONPATH
ARG OPENAI_API_KEY
ENV OPENAI_API_KEY=${OPENAI_API_KEY}
# Aggiungi una variabile d'ambiente che conterrà le credenziali Firebase
ARG FIREBASE_CREDENTIALS
ENV FIREBASE_CREDENTIALS=${FIREBASE_CREDENTIALS}

# Crea lo script di entrypoint direttamente nel Dockerfile
RUN echo '#!/bin/bash\n\
set -e\n\
\n\
# Se le credenziali Firebase sono fornite come variabile d'\''ambiente, creiamo il file didattica.json\n\
if [ ! -z "$FIREBASE_CREDENTIALS" ]; then\n\
    echo "$FIREBASE_CREDENTIALS" > didattica.json\n\
    echo "File di credenziali Firebase creato."\n\
else\n\
    echo "ATTENZIONE: La variabile FIREBASE_CREDENTIALS non è impostata."\n\
fi\n\
\n\
# Avvia l'\''API\n\
exec uvicorn didattica_api.main_api:app --host 0.0.0.0 --port 8000' > /app/entrypoint.sh && \
    chmod +x /app/entrypoint.sh && \
    chown apiuser:apiuser /app/entrypoint.sh

# Passa all'utente non-root
USER apiuser
# Esponi la porta
EXPOSE 8000
# Usa lo script di entrypoint
ENTRYPOINT ["/app/entrypoint.sh"]
