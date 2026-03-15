'use client';

import React, { useState } from 'react';
import {
  Box,
  IconButton,
  Tooltip} from '@mui/material';
import { Edit } from '@mui/icons-material';
import { useDirectFlashcardEdit } from '@/hooks/useDirectFlashcardEdit';
import { DirectFlashcardEditor } from './DirectFlashcardEditor';

interface Flashcard {
  front: string;
  back: string;
}

interface EditableFlashcardProps {
  flashcard: Flashcard;
  flashcardId: string;
  cardIndex: number;
  isFlipped: boolean;
  onFlip: () => void;
  onUpdate: (updatedFlashcard: Flashcard) => void;
}

export const EditableFlashcard: React.FC<EditableFlashcardProps> = ({
  flashcard,
  flashcardId,
  cardIndex,
  isFlipped,
  onFlip,
  onUpdate
}) => {
  const { updateFlashcard, loading: directLoading } = useDirectFlashcardEdit();
  const [editDialogOpen, setEditDialogOpen] = useState(false);

  const handleEdit = () => {
    setEditDialogOpen(true);
  };

  const handleSave = async (updatedFlashcard: Flashcard, isAIEdit?: boolean) => {
    if (isAIEdit) {
      // AI edit already updates the database, just update the UI
      onUpdate(updatedFlashcard);
      setEditDialogOpen(false);
    } else {
      // Manual edit needs to update the database
      const success = await updateFlashcard(flashcardId, cardIndex, updatedFlashcard);
      if (success) {
        onUpdate(updatedFlashcard);
        setEditDialogOpen(false);
      }
    }
  };

  return (
    <>
      <div className="flashcard-slide">
        <div
          className={`flashcard ${isFlipped ? 'flipped' : ''}`}
          onClick={onFlip}
        >
          <div className="flashcard-inner">
            <div className="flashcard-front">
              <Box sx={{ position: 'relative', height: '100%' }}>
                <div className="flashcard-text">
                  {flashcard.front}
                </div>
                <Box sx={{ position: 'absolute', top: 8, right: 8 }}>
                  <Tooltip title="Edit Flashcard">
                    <IconButton
                      size="small"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleEdit();
                      }}
                      sx={{ color: 'primary.main' }}
                    >
                      <Edit />
                    </IconButton>
                  </Tooltip>
                </Box>
              </Box>
            </div>
            <div className="flashcard-back">
              <div className="flashcard-text">
                {flashcard.back}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Combined Edit Dialog */}
      <DirectFlashcardEditor
        flashcard={flashcard}
        flashcardId={flashcardId}
        cardIndex={cardIndex}
        open={editDialogOpen}
        onClose={() => setEditDialogOpen(false)}
        onSave={handleSave}
        loading={directLoading}
      />
    </>
  );
};
