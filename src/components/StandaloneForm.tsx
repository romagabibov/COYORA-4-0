import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useSiteStore } from '../store';
import { VolunteerForm } from './VolunteerForm';
import { motion } from 'motion/react';

export function StandaloneForm() {
  const { type, schemaId } = useParams<{ type: 'volunteer' | 'vacancy' | 'internship', schemaId: string }>();
  const store = useSiteStore();
  const navigate = useNavigate();
  
  const schema = store.formSchemas.find(s => s.id === schemaId && s.category === type);
  
  if (!schema) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[var(--color-bg)] text-[var(--color-text)]">
        <div className="text-center font-mono">
          <h1 className="text-2xl mb-4">Form Not Found</h1>
          <button onClick={() => navigate('/')} className="text-[#fe0000] hover:underline">Return Home</button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[var(--color-bg)] text-[var(--color-text)] flex flex-col items-center justify-center p-4 md:p-8">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-3xl bg-[var(--color-surface)] border border-[var(--color-border)] rounded-xl overflow-hidden shadow-2xl"
      >
        <div className="p-8 border-b border-[var(--color-border)] bg-[var(--color-bg)]">
          <h1 className="text-3xl font-head uppercase mb-2">{schema.name}</h1>
          {schema.description && (
            <p className="font-mono text-sm text-[var(--color-muted)]">{schema.description}</p>
          )}
        </div>
        <div className="p-8">
          <VolunteerForm 
            eventId={schema.id}
            eventName={schema.name}
            type={type}
            fields={schema.fields || []}
            onSuccess={() => {
              // Optional: show a success state or redirect
            }}
            lang="en"
            translate={(key) => key || ''}
          />
        </div>
      </motion.div>
    </div>
  );
}
