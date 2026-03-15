from fastapi import HTTPException
from typing import Dict, Any


def validate_user_access(doc_ref, current_user: str, resource_name: str = "Resource") -> Dict[str, Any]:
    """
    Validate that the user has access to the document

    Args:
        doc_ref: Firestore document reference
        current_user: Current user ID
        resource_name: Name of the resource for error messages (e.g., "Flashcard set", "Quiz")

    Returns:
        Document data as dictionary

    Raises:
        HTTPException: 404 if resource not found, 403 if user not authorized
    """
    doc_snap = doc_ref.get()
    if not doc_snap.exists:
        raise HTTPException(status_code=404, detail=f"{resource_name} not found")

    data = doc_snap.to_dict()
    if data["userId"] != current_user:
        raise HTTPException(status_code=403, detail="Not authorized")

    return data
