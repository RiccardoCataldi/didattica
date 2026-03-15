import os
import json
import firebase_admin
from firebase_admin import credentials, firestore


def initialize_firebase():
    if not len(firebase_admin._apps):
        try:
            # Prima controlla se il file didattica.json esiste
            if os.path.exists("didattica.json"):
                cred = credentials.Certificate("didattica.json")
            else:
                # Se il file non esiste, verifica se c'è una variabile d'ambiente
                firebase_creds_json = os.environ.get("FIREBASE_CREDENTIALS")
                if firebase_creds_json:
                    cred_dict = json.loads(firebase_creds_json)
                    cred = credentials.Certificate(cred_dict)
                else:
                    raise FileNotFoundError("Credenziali Firebase non trovate")

            firebase_admin.initialize_app(cred)
        except Exception as e:
            raise RuntimeError(f"Firebase initialization error: {e}")

    return firestore.client()
